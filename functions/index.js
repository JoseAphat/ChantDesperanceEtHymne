const { onRequest } = require("firebase-functions/v2/https");
const { defineSecret } = require("firebase-functions/params");
const admin = require("firebase-admin");

admin.initializeApp();

// Secrets à configurer avec :
//   firebase functions:secrets:set MONCASH_CLIENT_ID
//   firebase functions:secrets:set MONCASH_CLIENT_SECRET
const CLIENT_ID = defineSecret("MONCASH_CLIENT_ID");
const CLIENT_SECRET = defineSecret("MONCASH_CLIENT_SECRET");

// Passez à true quand votre compte MonCash Business est validé (mode réel)
const LIVE = false;

const HOST = LIVE
  ? "moncashbutton.digicelgroup.com"
  : "sandbox.moncashbutton.digicelgroup.com";
const API = `https://${HOST}/Api`;
const GATEWAY = `https://${HOST}/Moncash-middleware`;

// Obtient un jeton d'accès auprès de MonCash
async function getToken() {
  const basic = Buffer.from(
    `${CLIENT_ID.value()}:${CLIENT_SECRET.value()}`
  ).toString("base64");

  const r = await fetch(`${API}/oauth/token`, {
    method: "POST",
    headers: {
      Authorization: `Basic ${basic}`,
      Accept: "application/json",
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: "scope=read,write&grant_type=client_credentials",
  });

  if (!r.ok) throw new Error("Authentification MonCash refusée");
  return (await r.json()).access_token;
}

// L'application appelle cette fonction pour obtenir le lien de paiement
exports.createMoncashPayment = onRequest(
  { secrets: [CLIENT_ID, CLIENT_SECRET], cors: true },
  async (req, res) => {
    if (req.method !== "POST") {
      return res.status(405).json({ error: "POST requis" });
    }

    const amount = Math.round(Number(req.body?.amount));
    if (!Number.isFinite(amount) || amount < 250 || amount > 50000) {
      return res.status(400).json({ error: "Montant invalide" });
    }

    try {
      const token = await getToken();
      const orderId = `don_${Date.now()}`;

      const r = await fetch(`${API}/v1/CreatePayment`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ amount, orderId }),
      });

      const data = await r.json();
      const paymentToken = data?.payment_token?.token;
      if (!r.ok || !paymentToken) throw new Error("Création du paiement échouée");

      await admin.firestore().collection("donations").doc(orderId).set({
        orderId,
        amount,
        method: "moncash",
        status: "pending",
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
      });

      res.json({ url: `${GATEWAY}/Payment/Redirect?token=${paymentToken}` });
    } catch (e) {
      console.error(e);
      res.status(500).json({ error: "Paiement indisponible" });
    }
  }
);

// MonCash renvoie le donateur ici après le paiement.
// Cette URL doit être enregistrée dans le tableau de bord MonCash Business.
exports.moncashReturn = onRequest(
  { secrets: [CLIENT_ID, CLIENT_SECRET] },
  async (req, res) => {
    const transactionId = String(req.query.transactionId ?? "");
    const page = (text) =>
      `<h2 style="font-family:sans-serif;text-align:center;margin-top:20vh">${text}</h2>`;

    if (!transactionId) return res.status(400).send(page("Transaction inconnue."));

    try {
      const token = await getToken();

      const r = await fetch(`${API}/v1/RetrieveTransactionPayment`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ transactionId }),
      });

      const p = (await r.json())?.payment;

      // Le don n'est marqué "payé" qu'après vérification auprès de MonCash
      if (p?.message === "successful" && p?.reference) {
        await admin.firestore().collection("donations").doc(p.reference).update({
          status: "paid",
          transactionId,
          paidAt: admin.firestore.FieldValue.serverTimestamp(),
        });
        return res.send(page("Merci pour votre don 🙏<br/>Vous pouvez fermer cette page."));
      }

      res.send(page("Paiement non confirmé."));
    } catch (e) {
      console.error(e);
      res.status(500).send(page("Erreur de vérification."));
    }
  }
);

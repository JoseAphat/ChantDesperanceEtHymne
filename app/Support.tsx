import AdBanner from "@/components/AdBanner";
import { Ionicons } from "@expo/vector-icons";
import { router, useNavigation } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  Keyboard,
  Linking,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { moderateScale, scale, verticalScale } from "react-native-size-matters";

// ⚠️ À remplacer par l'URL de vos Cloud Functions (remplacez VOTRE_PROJET).
// Tant que ce n'est pas fait, tout paiement échouera avec "Paiement indisponible".
const FUNCTIONS_URL = "https://us-central1-VOTRE_PROJET.cloudfunctions.net";

// Montants proposés, en gourdes
const AMOUNTS = [500, 1000, 2500, 5000];
const MIN_AMOUNT = 500;
const MAX_AMOUNT = 100000;

const Support: React.FC = () => {
  const contactEmail = "gedelienjosaphat@gmail.com";
  const contactPhone = "+509 4472 6231";
  const contactPhone1 = "+509 4080 6715";
  const whatsappNumber = "+50940806715";
  const whatsappMessage = "Bonjour, je voudrais vous supporter pour l'application";
  const navigation = useNavigation();

  // ✅ Le montant par défaut part d'une valeur de la liste (et donc >= MIN_AMOUNT)
  const [amount, setAmount] = useState<number>(AMOUNTS[0]);
  const [customAmount, setCustomAmount] = useState("");
  const [paying, setPaying] = useState(false);

  // Le montant saisi a priorité sur les boutons prédéfinis
  const finalAmount = customAmount ? parseInt(customAmount, 10) : amount;
  const isValidAmount =
    Number.isFinite(finalAmount) && finalAmount >= MIN_AMOUNT && finalAmount <= MAX_AMOUNT;

  useEffect(() => {
    navigation.setOptions({ headerShown: false, headerTitle: "" });
  }, [navigation]);

  const handleEmailPress = () => {
    Linking.openURL(`mailto:${contactEmail}?subject=Support`).catch(() => {
      Alert.alert(
        "Erreur",
        "Impossible d'ouvrir le client mail. Veuillez vérifier votre application de messagerie."
      );
    });
  };

  const handleWhatsAppPress = () => {
    const url = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(whatsappMessage)}`;
    Linking.openURL(url).catch(() => {
      Alert.alert("Erreur", "WhatsApp n'est pas installé sur votre appareil");
    });
  };

  const handleFAQPress = () => {
    router.push("/Foire");
  };

  const handleMonCashPress = () => {
    Alert.alert("Mon Cash", `Numéro Mon Cash : ${contactPhone}`);
  };

  const handleNatCashPress = () => {
    Alert.alert("Nat Cash", `Numéro Nat Cash : ${contactPhone1}`);
  };

  // Vérifie auprès du serveur si le paiement a bien été confirmé par MonCash
  const checkPaymentStatus = async (orderId: string) => {
    // Le serveur peut mettre quelques secondes à recevoir la confirmation
    for (let i = 0; i < 5; i++) {
      try {
        const res = await fetch(
          `${FUNCTIONS_URL}/moncashStatus?orderId=${encodeURIComponent(orderId)}`
        );
        const data = await res.json();
        if (data.status === "paid") return "paid";
        if (data.status === "failed") return "failed";
      } catch {
        // on réessaie
      }
      await new Promise((r) => setTimeout(r, 2000));
    }
    return "pending";
  };

  // Don automatique via MonCash : le serveur crée le paiement, l'application ouvre le lien
  const handleMonCashDonation = async () => {
    if (paying) return;

    if (!isValidAmount) {
      Alert.alert(
        "Montant invalide",
        `Entrez un montant entre ${MIN_AMOUNT} G et ${MAX_AMOUNT} G.`
      );
      return;
    }

    Keyboard.dismiss();
    setPaying(true);
    try {
      const res = await fetch(`${FUNCTIONS_URL}/createMoncashPayment`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount: finalAmount }),
      });
      const data = await res.json();
      if (!res.ok || !data.url || !data.orderId) throw new Error(data.error ?? "Erreur");

      // L'utilisateur paie dans le navigateur, puis le ferme (ou y est redirigé)
      await WebBrowser.openBrowserAsync(data.url);

      const status = await checkPaymentStatus(data.orderId);
      if (status === "paid") {
        setCustomAmount("");
        Alert.alert("Merci !", `Votre don de ${finalAmount} G a bien été reçu. 🙏`);
      } else if (status === "failed") {
        Alert.alert("Paiement échoué", "Le paiement n'a pas abouti. Vous pouvez réessayer.");
      } else {
        Alert.alert(
          "Paiement en attente",
          "Nous n'avons pas encore reçu la confirmation. Si vous avez été débité, votre don sera pris en compte sous peu."
        );
      }
    } catch {
      Alert.alert(
        "Paiement indisponible",
        "Réessayez plus tard ou utilisez un don manuel avec les numéros ci-dessous."
      );
    } finally {
      setPaying(false);
    }
  };

  const donateLabel = isValidAmount
    ? `Donner ${finalAmount} HTG`
    : finalAmount > MAX_AMOUNT
    ? `Maximum ${MAX_AMOUNT} HTG`
    : `Minimum ${MIN_AMOUNT} HTG`;

  return (
    <View style={styles.container}>
      <AdBanner />
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.backButton}
          accessibilityRole="button"
          accessibilityLabel="Retour"
        >
          <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Support</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView
        style={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Section Don */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Faire un don via MonCash</Text>
          <View style={styles.amountRow}>
            {AMOUNTS.map((a) => {
              const active = !customAmount && amount === a;
              return (
                <TouchableOpacity
                  key={a}
                  style={[styles.amountChip, active && styles.amountChipActive]}
                  onPress={() => {
                    setAmount(a);
                    setCustomAmount("");
                    Keyboard.dismiss();
                  }}
                  accessibilityRole="button"
                  accessibilityState={{ selected: active }}
                  accessibilityLabel={`${a} gourdes`}
                >
                  <Text style={[styles.amountText, active && styles.amountTextActive]}>
                    {a} 
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <View style={[styles.inputWrapper, !!customAmount && styles.inputWrapperActive]}>
            <TextInput
              style={styles.amountInput}
              placeholder="Saisissez le montant à envoyer"
              placeholderTextColor="#94A3B8"
              keyboardType="number-pad"
              value={customAmount}
              onChangeText={(t) => setCustomAmount(t.replace(/[^0-9]/g, "").slice(0, 6))}
              maxLength={6}
            />
            <Text style={styles.inputSuffix}>HTG</Text>
          </View>

          <TouchableOpacity
            style={[styles.donateButton, (!isValidAmount || paying) && styles.donateButtonDisabled]}
            onPress={handleMonCashDonation}
            disabled={paying || !isValidAmount}
            accessibilityRole="button"
            accessibilityState={{ disabled: paying || !isValidAmount, busy: paying }}
          >
            {paying ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.donateText}>{donateLabel}</Text>
            )}
          </TouchableOpacity>
        </View>

        {/* Section Contact */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Contactez-nous</Text>
          <Text style={styles.sectionDescription}>
          L'équipe de support est là pour vous aider. Choisissez le moyen de contact qui vous convient le mieux.
          </Text>

          <TouchableOpacity style={styles.contactCard} onPress={handleEmailPress}>
            <View style={styles.contactIcon}>
              <Ionicons name="mail-outline" size={24} color="#0A1E42" />
            </View>
            <View style={styles.contactInfo}>
              <Text style={styles.contactTitle}>Email</Text>
              <Text style={styles.contactDetail}>{contactEmail}</Text>
              <Text style={styles.contactDescription}>Réponse sous 24 heures</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#64748B" />
          </TouchableOpacity>

          <TouchableOpacity style={styles.contactCard} onPress={handleMonCashPress}>
            <View style={styles.contactIcon}>
              <Image
                source={require("../assets/images/moncash.jpg")}
                style={styles.monCashIcon}
                resizeMode="contain"
              />
            </View>
            <View style={styles.contactInfo}>
              <Text style={styles.contactTitle}>Mon Cash</Text>
              <Text style={styles.contactDetail}>{contactPhone}</Text>
              <Text style={styles.contactDescription}>Josaphat Gedelien</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#64748B" />
          </TouchableOpacity>

          <TouchableOpacity style={styles.contactCard} onPress={handleNatCashPress}>
            <View style={styles.contactIcon}>
              <Image
                source={require("../assets/images/natcom.png")}
                style={styles.monCashIcon}
                resizeMode="contain"
              />
            </View>
            <View style={styles.contactInfo}>
              <Text style={styles.contactTitle}>Nat Cash</Text>
              <Text style={styles.contactDetail}>{contactPhone1}</Text>
              <Text style={styles.contactDescription}>Josaphat Gedelien</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#64748B" />
          </TouchableOpacity>

          <TouchableOpacity style={styles.contactCard} onPress={handleWhatsAppPress}>
            <View style={styles.contactIcon}>
              <Ionicons name="logo-whatsapp" size={24} color="#25D366" />
            </View>
            <View style={styles.contactInfo}>
              <Text style={styles.contactTitle}>WhatsApp</Text>
              <Text style={styles.contactDetail}>Chat en direct</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#64748B" />
          </TouchableOpacity>
        </View>

        {/* Section Ressources */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Ressources</Text>

          <TouchableOpacity style={styles.resourceCard} onPress={handleFAQPress}>
            <View style={styles.resourceIcon}>
              <Ionicons name="help-circle-outline" size={24} color="#0A1E42" />
            </View>
            <View style={styles.resourceInfo}>
              <Text style={styles.resourceTitle}>FAQ</Text>
              <Text style={styles.resourceDescription}>Questions fréquemment posées</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#64748B" />
          </TouchableOpacity>
        </View>

        {/* Section Informations */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Informations</Text>
          <View style={styles.infoCard}>
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>Version de l'application</Text>
              <Text style={styles.infoValue}>2.0</Text>
            </View>
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>Dernière mise à jour</Text>
              <Text style={styles.infoValue}>17 Août 2026</Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },

  header: {
    backgroundColor: "#0A1E42",
    paddingTop: verticalScale(60),
    paddingBottom: verticalScale(20),
    paddingHorizontal: scale(16),
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  backButton: {
    padding: scale(8),
  },

  headerTitle: {
    fontSize: moderateScale(18),
    fontWeight: "700",
    color: "#FFFFFF",
    flex: 1,
    textAlign: "center",
  },

  placeholder: {
    width: scale(40),
  },

  content: {
    flex: 1,
    padding: scale(16),
  },

  section: {
    marginBottom: verticalScale(32),
  },

  sectionTitle: {
    fontSize: moderateScale(20),
    fontWeight: "700",
    color: "#0A1E42",
    marginBottom: verticalScale(12),
  },

  sectionDescription: {
    fontSize: moderateScale(14),
    color: "#64748B",
    lineHeight: moderateScale(20),
    marginBottom: verticalScale(16),
  },

  amountRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: verticalScale(16),
  },

  amountChip: {
    flex: 1,
    marginHorizontal: scale(4),
    paddingVertical: verticalScale(10),
    borderRadius: scale(10),
    borderWidth: 1,
    borderColor: "#E2E8F0",
    backgroundColor: "#FFFFFF",
    alignItems: "center",
  },

  amountChipActive: {
    backgroundColor: "#0A1E42",
    borderColor: "#0A1E42",
  },

  amountText: {
    fontSize: moderateScale(14),
    fontWeight: "600",
    color: "#0A1E42",
  },

  amountTextActive: {
    color: "#FFFFFF",
  },

  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: scale(10),
    paddingHorizontal: scale(14),
    marginBottom: verticalScale(16),
  },

  inputWrapperActive: {
    borderColor: "#0A1E42",
    borderWidth: 2,
  },

  amountInput: {
    flex: 1,
    paddingVertical: verticalScale(12),
    fontSize: moderateScale(13),
    fontWeight: "600",
    color: "#0A1E42",
  },

  inputSuffix: {
    fontSize: moderateScale(13),
    fontWeight: "700",
    color: "#64748B",
  },

  donateButton: {
    backgroundColor: "#0A1E42",
    paddingVertical: verticalScale(14),
    borderRadius: scale(12),
    alignItems: "center",
  },

  donateButtonDisabled: {
    opacity: 0.5,
  },

  donateText: {
    color: "#FFFFFF",
    fontSize: moderateScale(15),
    fontWeight: "700",
  },

  contactCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: scale(12),
    padding: scale(16),
    marginBottom: verticalScale(12),
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },

  contactIcon: {
    width: scale(48),
    height: scale(48),
    borderRadius: scale(24),
    backgroundColor: "#F1F5F9",
    alignItems: "center",
    justifyContent: "center",
    marginRight: scale(12),
  },

  contactInfo: {
    flex: 1,
  },

  contactTitle: {
    fontSize: moderateScale(16),
    fontWeight: "600",
    color: "#0A1E42",
    marginBottom: verticalScale(4),
  },

  contactDetail: {
    fontSize: moderateScale(14),
    color: "#0A1E42",
    marginBottom: verticalScale(2),
  },

  contactDescription: {
    fontSize: moderateScale(12),
    color: "#64748B",
  },

  resourceCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: scale(12),
    padding: scale(16),
    marginBottom: verticalScale(12),
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },

  resourceIcon: {
    width: scale(48),
    height: scale(48),
    borderRadius: scale(24),
    backgroundColor: "#F1F5F9",
    alignItems: "center",
    justifyContent: "center",
    marginRight: scale(12),
  },

  resourceInfo: {
    flex: 1,
  },

  resourceTitle: {
    fontSize: moderateScale(16),
    fontWeight: "600",
    color: "#0A1E42",
    marginBottom: verticalScale(4),
  },

  resourceDescription: {
    fontSize: moderateScale(14),
    color: "#64748B",
  },

  infoCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: scale(12),
    padding: scale(16),
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },

  infoItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: verticalScale(8),
    borderBottomWidth: 1,
    borderBottomColor: "#F1F5F9",
  },

  infoLabel: {
    fontSize: moderateScale(14),
    color: "#64748B",
  },

  infoValue: {
    fontSize: moderateScale(14),
    fontWeight: "500",
    color: "#0A1E42",
  },

  monCashIcon: {
    width: scale(50),
    height: scale(50),
  },
});

export default Support;
const { withAndroidManifest } = require("@expo/config-plugins");

/**
 * Google Play infère automatiquement des "required features" (comme
 * android.hardware.screen.portrait) à partir de la config de l'app
 * (ex: "orientation": "portrait" dans app.json). Ça exclut des tablettes
 * qui n'ont pas de capteur d'orientation fixe, alors que l'app fonctionne
 * très bien dessus (l'orientation portrait n'est pas indispensable au
 * fonctionnement, juste au design de l'UI).
 *
 * Ce plugin force ces fonctionnalités à "non requises" (required="false")
 * dans le AndroidManifest.xml généré, pour ne pas perdre inutilement de
 * compatibilité tablette lors du prebuild.
 */
const OPTIONAL_FEATURES = ["android.hardware.screen.portrait"];

function withOptionalFeatures(config) {
  return withAndroidManifest(config, (config) => {
    const manifest = config.modResults.manifest;

    if (!manifest["uses-feature"]) {
      manifest["uses-feature"] = [];
    }

    OPTIONAL_FEATURES.forEach((featureName) => {
      const existing = manifest["uses-feature"].find(
        (f) => f["$"] && f["$"]["android:name"] === featureName
      );

      if (existing) {
        existing["$"]["android:required"] = "false";
      } else {
        manifest["uses-feature"].push({
          $: {
            "android:name": featureName,
            "android:required": "false",
          },
        });
      }
    });

    return config;
  });
}

module.exports = withOptionalFeatures;

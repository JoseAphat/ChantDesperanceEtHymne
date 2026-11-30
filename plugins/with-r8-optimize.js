const { withAppBuildGradle } = require("@expo/config-plugins");

/**
 * Google Play recommande « l'optimisation R8 ».
 *
 * Par défaut, le build Android généré par Expo utilise le fichier
 * "proguard-android.txt", qui contient la règle -dontoptimize : R8 réduit
 * le code mais ne l'optimise pas. Ce plugin le remplace par
 * "proguard-android-optimize.txt" pour activer l'optimisation complète
 * (code plus petit, moins de mémoire, démarrage plus rapide).
 *
 * Le build d'EAS régénère le dossier android/ (il est exclu par .easignore),
 * c'est pourquoi ce réglage doit passer par un plugin et non par
 * android/app/build.gradle directement.
 */
function withR8Optimize(config) {
  return withAppBuildGradle(config, (config) => {
    config.modResults.contents = config.modResults.contents.replace(
      /getDefaultProguardFile\(\s*["']proguard-android\.txt["']\s*\)/g,
      'getDefaultProguardFile("proguard-android-optimize.txt")'
    );
    return config;
  });
}

module.exports = withR8Optimize;

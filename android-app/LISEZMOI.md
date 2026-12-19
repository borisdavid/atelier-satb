# Atelier SATB pour Android (APK)

Ce dossier transforme le site de l'atelier en appli Android, sans toucher au code TypeScript.

## Comment ça marche

- **Capacitor** (outil open source) crée une petite appli Android qui contient une
  *WebView* : un navigateur intégré, plein écran, sans barre d'adresse.
- On y met les fichiers déjà compilés du site (`index.html` + `dist/`, pris sur la branche `gh-pages`).
  L'appli fonctionne donc **hors ligne** ; seule la police Google ne se charge pas sans réseau
  (le texte s'affiche alors avec une police système).
- **Gradle** (l'outil de compilation d'Android, un peu l'équivalent de `go build`) fabrique l'APK.

Tout cela tourne sur les serveurs de GitHub : voir `.github/workflows/apk-android.yml`.
Pas besoin d'installer Android Studio sur ton PC.

## Les fichiers

- `package.json` : les trois paquets Capacitor (`core`, `cli`, `android`).
- `capacitor.config.json` : nom de l'appli, identifiant (`io.github.borisdavid.ateliersatb`)
  et dossier où se trouve le site (`www`, rempli automatiquement, jamais commité).
- Le dossier `android/` est régénéré à chaque construction : il n'est pas dans le dépôt.

## Mettre à jour l'APK

1. Mets à jour `gh-pages` comme d'habitude.
2. Sur GitHub : onglet **Actions** > **APK Android** > **Run workflow**
   (ou pousse un commit sur `main`).
3. Le nouvel APK remplace l'ancien dans la release **apk** :
   https://github.com/borisdavid/atelier-satb/releases/tag/apk

## Installer sur le téléphone

Ouvre le lien de la release sur le téléphone, télécharge `atelier-satb.apk`, puis ouvre-le.
Android demande d'autoriser « l'installation d'applis inconnues » pour le navigateur : accepte
pour cette fois. L'APK est signé avec une clé de *debug* (suffisant pour un usage personnel,
pas pour le Play Store).

Construction en local (facultatif) : Node 24, Java 21 et le SDK Android, puis
`npm ci && mkdir -p www && cp -r ../index.html ../dist www/ && npx cap add android && cd android && ./gradlew assembleDebug`.

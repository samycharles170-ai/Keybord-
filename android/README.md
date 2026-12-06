# Keybord — Module Android Natif (IME)

Ce dossier contient le code Kotlin et XML pour compiler Keybord en véritable clavier système Android (APK) :

- `app/src/main/AndroidManifest.xml` : déclare le service clavier `BIND_INPUT_METHOD`
- `app/src/main/res/xml/method.xml` : configure le clavier en Français (`fr_FR`)
- `app/src/main/java/com/example/keybord/MainActivity.kt` : écran avec les boutons **Activer le clavier** (`ACTION_INPUT_METHOD_SETTINGS`) et **Sélectionner le clavier** (`showInputMethodPicker()`)
- `app/src/main/java/com/example/keybord/KeybordInputMethodService.kt` : clavier tactile AZERTY (FR) avec accents français

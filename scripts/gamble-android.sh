#!/usr/bin/env bash
# Turn the Android project into the Gambling Math Lab app (run after `npx cap sync android`, CI only):
# own application ID (installs next to Mnemonic Quant Lab), own name, launcher icons and splash.
set -euo pipefail
cd "$(dirname "$0")/.."
ID=com.kumcap.gamblingmathlab
NAME="Gambling Math Lab"
sed -i "s/applicationId \"com.kumcap.mnemonicquantlab\"/applicationId \"$ID\"/" android/app/build.gradle
grep -q "applicationId \"$ID\"" android/app/build.gradle
S=android/app/src/main/res/values/strings.xml
sed -i "s|<string name=\"app_name\">.*</string>|<string name=\"app_name\">$NAME</string>|; s|<string name=\"title_activity_main\">.*</string>|<string name=\"title_activity_main\">$NAME</string>|; s|<string name=\"package_name\">.*</string>|<string name=\"package_name\">$ID</string>|; s|<string name=\"custom_url_scheme\">.*</string>|<string name=\"custom_url_scheme\">$ID</string>|" "$S"
sed -i "s|<color name=\"ic_launcher_background\">.*</color>|<color name=\"ic_launcher_background\">#011432</color>|" android/app/src/main/res/values/ic_launcher_background.xml
for f in android/app/src/main/assets/capacitor.config.json; do
  [ -f "$f" ] && sed -i "s/\"appId\": *\"[^\"]*\"/\"appId\": \"$ID\"/; s/\"appName\": *\"[^\"]*\"/\"appName\": \"$NAME\"/; s/#080A0D/#131722/" "$f"
done
cp -r brand-gamble/android-res/. android/app/src/main/res/
echo "gamble android: $ID"

#!/usr/bin/env bash
# Replaces the default icons and splash screens with SideKick's, and asks for the mic.
set -euo pipefail
RES=android/app/src/main/res
ICON=resources/icon.png
BG='#89A86B'

find "$RES" -name 'ic_launcher.png' -o -name 'ic_launcher_round.png' | while read -r f; do
  size=$(identify -format '%wx%h' "$f")
  convert "$ICON" -resize "$size" "$f"
done
find "$RES" -name 'ic_launcher_foreground.png' | while read -r f; do
  size=$(identify -format '%wx%h' "$f")
  inner=$(( ${size%x*} * 60 / 100 ))
  convert "$ICON" -resize "${inner}x${inner}" -background none -gravity center -extent "$size" "$f"
done
find "$RES" -name 'splash.png' | while read -r f; do
  size=$(identify -format '%wx%h' "$f")
  w=${size%x*}; h=${size#*x}
  inner=$(( (w < h ? w : h) / 4 ))
  convert -size "$size" "xc:$BG" \( "$ICON" -resize "${inner}x${inner}" \) -gravity center -composite "$f"
done
sed -i "s/#FFFFFF/$BG/I" "$RES/values/ic_launcher_background.xml"

sed -i 's#</manifest>#    <queries><intent><action android:name="android.intent.action.TTS_SERVICE" /></intent></queries>\n    <uses-permission android:name="android.permission.RECORD_AUDIO" />\n    <uses-permission android:name="android.permission.MODIFY_AUDIO_SETTINGS" />\n</manifest>#' android/app/src/main/AndroidManifest.xml

# Native background microphone service.
cp native/android/*.java android/app/src/main/java/com/mrmikesho/sidekick/
MANIFEST=android/app/src/main/AndroidManifest.xml
sed -i 's#</application>#    <service android:name=".MicService" android:exported="false" android:foregroundServiceType="microphone" />\n    </application>#' "$MANIFEST"
for p in BLUETOOTH_CONNECT FOREGROUND_SERVICE FOREGROUND_SERVICE_MICROPHONE POST_NOTIFICATIONS WAKE_LOCK; do
  sed -i "s#</manifest>#    <uses-permission android:name=\"android.permission.$p\" />\n</manifest>#" "$MANIFEST"
done
grep -q 'MicService' "$MANIFEST"

# Sign every build with the same key, so updates install over the old app and keep its settings.
cat >> android/app/build.gradle <<'GRADLE'

android {
    signingConfigs {
        debug {
            storeFile file("${System.getenv('HOME')}/.sidekick/debug.keystore")
            storePassword 'android'
            keyAlias 'androiddebugkey'
            keyPassword 'android'
        }
    }
}
GRADLE

# Test builds install beside the stable app, so trying one never touches it.
if [ "${SIDEKICK_TEST:-}" = "1" ]; then
  printf '\nandroid { defaultConfig { applicationIdSuffix ".test" } }\n' >> android/app/build.gradle
  sed -i 's#>SideKick<#>SideKick Test<#g' "$RES/values/strings.xml"
  # The automated check talks to a pretend AI server over plain http.
  sed -i 's#<application#<application android:usesCleartextTraffic="true"#' android/app/src/main/AndroidManifest.xml
fi

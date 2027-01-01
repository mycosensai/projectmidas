#!/usr/bin/env bash
set -euo pipefail
export JAVA_HOME="${JAVA_HOME:-/workspace/jdk}"
export PATH="$JAVA_HOME/bin:$PATH"
SDK="/workspace/sdk"
BT="$SDK/build-tools/34.0.0"
PLATFORM="$SDK/platforms/android-34/android.jar"
ROOT="$(cd "$(dirname "$0")" && pwd)"
WORK="$ROOT/build-work"
OUT="$ROOT/../artifacts"

rm -rf "$WORK"
mkdir -p "$WORK/compiled" "$WORK/classes" "$WORK/dex" "$OUT"

"$BT/aapt2" compile --dir "$ROOT/res" -o "$WORK/compiled/res.zip"
"$BT/aapt2" link \
  -I "$PLATFORM" \
  --manifest "$ROOT/AndroidManifest.xml" \
  -A "$ROOT/assets" \
  -o "$WORK/unsigned.apk" \
  "$WORK/compiled/res.zip" \
  --java "$WORK/gen"

javac -source 11 -target 11 -cp "$PLATFORM" -d "$WORK/classes" \
  "$ROOT"/src/com/ratchetkrewelabs/midasmesh/*.java

"$BT/d8" --lib "$PLATFORM" --output "$WORK/dex" $(find "$WORK/classes" -name '*.class')

python3 -c "import zipfile; z=zipfile.ZipFile('$WORK/unsigned.apk','a',zipfile.ZIP_DEFLATED); z.write('$WORK/dex/classes.dex','classes.dex'); z.close()"

"$BT/zipalign" -f -p 4 "$WORK/unsigned.apk" "$WORK/aligned.apk"

"$BT/apksigner" sign \
  --ks "$HOME/.android/debug.keystore" \
  --ks-key-alias androiddebugkey \
  --ks-pass pass:android \
  --key-pass pass:android \
  --out "$OUT/MidasMesh-v1.0.0.apk" \
  "$WORK/aligned.apk"

"$BT/apksigner" verify --verbose "$OUT/MidasMesh-v1.0.0.apk"
python3 -c "import zipfile; z=zipfile.ZipFile('$OUT/MidasMesh-v1.0.0-apk.zip','w',zipfile.ZIP_DEFLATED); z.write('$OUT/MidasMesh-v1.0.0.apk','MidasMesh-v1.0.0.apk'); z.close()"
python3 -c "import zipfile; z=zipfile.ZipFile('$OUT/MidasMesh-v1.0.0-apk.zip'); assert z.testzip() is None, 'corrupt zip'; print('ZIP_OK:', z.namelist())"
rm -rf "$WORK"

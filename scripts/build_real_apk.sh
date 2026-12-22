#!/usr/bin/env bash
set -e

echo "=== Building Real Android APK for AlNoor Quran ==="

if ! command -v aapt >/dev/null 2>&1 || ! command -v javac >/dev/null 2>&1 || ! command -v apksigner >/dev/null 2>&1; then
    echo "Android SDK build tools (aapt/javac/apksigner) not found in PATH."
    if command -v python3 >/dev/null 2>&1 && command -v openssl >/dev/null 2>&1 && [ -f "scripts/repack_and_sign_apk.py" ] && [ -f "public/AlNoor-Quran.apk" ] && [ -f "scripts/alnoor-release.keystore" ]; then
        echo "Repacking and re-signing AlNoor-Quran.apk with the latest dist/ build..."
        python3 scripts/repack_and_sign_apk.py
        exit 0
    fi
    if [ -f "public/AlNoor-Quran.apk" ]; then
        echo "Syncing pre-built signed APK from public/AlNoor-Quran.apk..."
        mkdir -p dist public
        cp "public/AlNoor-Quran.apk" "dist/AlNoor-Quran.apk"
        cp "public/AlNoor-Quran.apk" "dist/AlNoor-Quran-v2.6.0.apk"
        cp "public/AlNoor-Quran.apk" "public/AlNoor-Quran-v2.6.0.apk"
        cp "public/AlNoor-Quran.apk" "dist/AlNoor-Quran-v2.5.0.apk"
        cp "public/AlNoor-Quran.apk" "public/AlNoor-Quran-v2.5.0.apk"
        cp "public/AlNoor-Quran.apk" "dist/alnoor-quran.apk"
        cp "public/AlNoor-Quran.apk" "public/alnoor-quran.apk"
        echo "=== Pre-built signed APK synced to dist/ ==="
        exit 0
    fi
    echo "ERROR: Android build tools missing and no pre-built public/AlNoor-Quran.apk found." >&2
    exit 1
fi

BUILD_DIR="/tmp/android_apk_build"
rm -rf "$BUILD_DIR"
mkdir -p "$BUILD_DIR/src/com/alnoor/quran"
mkdir -p "$BUILD_DIR/res/values"
mkdir -p "$BUILD_DIR/res/mipmap-mdpi"
mkdir -p "$BUILD_DIR/res/mipmap-hdpi"
mkdir -p "$BUILD_DIR/res/mipmap-xhdpi"
mkdir -p "$BUILD_DIR/res/mipmap-xxhdpi"
mkdir -p "$BUILD_DIR/res/mipmap-xxxhdpi"
mkdir -p "$BUILD_DIR/assets/www"
mkdir -p "$BUILD_DIR/bin"
mkdir -p "$BUILD_DIR/gen"

ANDROID_JAR="/usr/lib/android-sdk/platforms/android-23/android.jar"
FRAMEWORK_RES="/usr/share/android-framework-res/framework-res.apk"

# 1. Create AndroidManifest.xml
cat << 'EOF' > "$BUILD_DIR/AndroidManifest.xml"
<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android"
    package="com.alnoor.quran"
    android:versionCode="26"
    android:versionName="2.6.0">

    <uses-sdk
        android:minSdkVersion="21"
        android:targetSdkVersion="33" />

    <uses-permission android:name="android.permission.INTERNET" />
    <uses-permission android:name="android.permission.ACCESS_NETWORK_STATE" />
    <uses-permission android:name="android.permission.WAKE_LOCK" />

    <application
        android:allowBackup="true"
        android:icon="@mipmap/ic_launcher"
        android:label="@string/app_name"
        android:supportsRtl="true"
        android:hardwareAccelerated="true"
        android:theme="@android:style/Theme.NoTitleBar">

        <activity
            android:name=".MainActivity"
            android:label="@string/app_name"
            android:exported="true"
            android:configChanges="orientation|screenSize|keyboardHidden"
            android:windowSoftInputMode="adjustResize">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>
    </application>
</manifest>
EOF

# 2. Create strings.xml
cat << 'EOF' > "$BUILD_DIR/res/values/strings.xml"
<?xml version="1.0" encoding="utf-8"?>
<resources>
    <string name="app_name">مصحف النور</string>
</resources>
EOF

# 3. Copy app icons
for size in mdpi hdpi xhdpi xxhdpi xxxhdpi; do
    if [ -f "public/pwa-192x192.png" ]; then
        cp "public/pwa-192x192.png" "$BUILD_DIR/res/mipmap-$size/ic_launcher.png"
    fi
done

# 4. Generate R.java with aapt
echo "Generating R.java with aapt..."
aapt package -f -m \
    -J "$BUILD_DIR/gen" \
    -M "$BUILD_DIR/AndroidManifest.xml" \
    -S "$BUILD_DIR/res" \
    -I "$ANDROID_JAR"

# 5. Create MainActivity.java
cat << 'EOF' > "$BUILD_DIR/src/com/alnoor/quran/MainActivity.java"
package com.alnoor.quran;

import android.app.Activity;
import android.os.Bundle;
import android.webkit.WebChromeClient;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.view.Window;
import android.view.WindowManager;

public class MainActivity extends Activity {
    private WebView mWebView;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        requestWindowFeature(Window.FEATURE_NO_TITLE);

        mWebView = new WebView(this);
        WebSettings s = mWebView.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setAllowFileAccess(true);
        s.setAllowContentAccess(true);
        s.setAllowFileAccessFromFileURLs(true);
        s.setAllowUniversalAccessFromFileURLs(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setCacheMode(WebSettings.LOAD_DEFAULT);

        mWebView.setWebChromeClient(new WebChromeClient());
        mWebView.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, String url) {
                view.loadUrl(url);
                return true;
            }
        });

        setContentView(mWebView);
        // Load the local offline assets bundled inside the APK
        mWebView.loadUrl("file:///android_asset/www/index.html");
    }

    @Override
    public void onBackPressed() {
        if (mWebView != null && mWebView.canGoBack()) {
            mWebView.goBack();
        } else {
            super.onBackPressed();
        }
    }
}
EOF

# 6. Compile Java sources
echo "Compiling Java sources..."
javac -source 8 -target 8 \
    -bootclasspath "$ANDROID_JAR" \
    -d "$BUILD_DIR/bin" \
    "$BUILD_DIR/gen/com/alnoor/quran/R.java" \
    "$BUILD_DIR/src/com/alnoor/quran/MainActivity.java"

# 7. Convert bytecode to Dalvik DEX
echo "Generating classes.dex..."
dalvik-exchange --dex --output="$BUILD_DIR/classes.dex" "$BUILD_DIR/bin"

# 8. Copy web assets to assets/www/
echo "Bundling web application into assets/www..."
if [ -d "dist" ]; then
    cp -r dist/* "$BUILD_DIR/assets/www/"
elif [ -d "public" ]; then
    cp -r public/* "$BUILD_DIR/assets/www/"
fi
rm -f "$BUILD_DIR/assets/www/AlNoor-Quran.apk"

# 9. Package base APK with aapt (generates binary AndroidManifest.xml and resources.arsc)
echo "Packaging APK with aapt..."
aapt package -f \
    -M "$BUILD_DIR/AndroidManifest.xml" \
    -S "$BUILD_DIR/res" \
    -A "$BUILD_DIR/assets" \
    -I "$ANDROID_JAR" \
    -F "$BUILD_DIR/app-unsigned-unaligned.apk"

# 10. Add classes.dex into APK
echo "Adding classes.dex..."
cd "$BUILD_DIR"
aapt add "app-unsigned-unaligned.apk" "classes.dex"
cd - > /dev/null

# 11. 4-byte Align APK with zipalign
echo "Aligning APK with zipalign..."
zipalign -v -p 4 "$BUILD_DIR/app-unsigned-unaligned.apk" "$BUILD_DIR/app-unaligned.apk"

# 12. Create permanent release keystore if needed
KEYSTORE="scripts/alnoor-release.keystore"
if [ ! -f "$KEYSTORE" ]; then
    echo "Creating signing keystore at $KEYSTORE..."
    mkdir -p scripts
    keytool -genkeypair -v \
        -keystore "$KEYSTORE" \
        -alias alnoor \
        -keyalg RSA \
        -keysize 2048 \
        -validity 10000 \
        -storepass alnoor123 \
        -keypass alnoor123 \
        -dname "CN=AlNoor Quran, OU=Web Development Team, O=Web Development Team, L=Cairo, ST=Cairo, C=EG"
fi

# 13. Sign APK with apksigner (v1 + v2 + v3 schemes)
echo "Signing APK with apksigner..."
apksigner sign \
    --ks "$KEYSTORE" \
    --ks-key-alias alnoor \
    --ks-pass pass:alnoor123 \
    --key-pass pass:alnoor123 \
    --v1-signing-enabled true \
    --v2-signing-enabled true \
    --v3-signing-enabled true \
    --out "$BUILD_DIR/AlNoor-Quran.apk" \
    "$BUILD_DIR/app-unaligned.apk"

# 14. Verify APK signature
echo "Verifying APK..."
apksigner verify -v "$BUILD_DIR/AlNoor-Quran.apk"

# 15. Place APK into public and dist with all common aliases
echo "Deploying AlNoor-Quran.apk..."
mkdir -p public dist
cp "$BUILD_DIR/AlNoor-Quran.apk" public/AlNoor-Quran.apk
cp "$BUILD_DIR/AlNoor-Quran.apk" dist/AlNoor-Quran.apk
cp "$BUILD_DIR/AlNoor-Quran.apk" public/AlNoor-Quran-v2.5.0.apk
cp "$BUILD_DIR/AlNoor-Quran.apk" dist/AlNoor-Quran-v2.5.0.apk
cp "$BUILD_DIR/AlNoor-Quran.apk" public/alnoor-quran.apk
cp "$BUILD_DIR/AlNoor-Quran.apk" dist/alnoor-quran.apk

echo "=== SUCCESS! Real Android APK created at public/AlNoor-Quran.apk ==="
ls -lh public/AlNoor-Quran.apk public/AlNoor-Quran-v2.5.0.apk


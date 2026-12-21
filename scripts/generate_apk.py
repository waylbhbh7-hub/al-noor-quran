import os
import sys
import shutil
import subprocess
import tempfile

def find_binary(name, extra_paths):
    for p in extra_paths:
        full = os.path.join(p, name)
        if os.path.isfile(full) and os.access(full, os.X_OK):
            return full
    # Check default PATH
    found = shutil.which(name)
    if found:
        return found
    return None

def build_real_apk():
    print("=== Building Real Android APK for AlNoor Quran ===")
    
    extra_paths = [
        "/usr/lib/jvm/java-17-openjdk-amd64/bin",
        "/usr/lib/jvm/default-java/bin",
        "/usr/lib/android-sdk/build-tools/debian",
        "/usr/bin",
        "/bin"
    ]
    
    java_bin = find_binary("java", extra_paths)
    javac_bin = find_binary("javac", extra_paths)
    keytool_bin = find_binary("keytool", extra_paths)
    aapt_bin = find_binary("aapt", extra_paths)
    dx_bin = find_binary("dx", extra_paths)
    zipalign_bin = find_binary("zipalign", extra_paths)
    apksigner_bin = find_binary("apksigner", extra_paths)
    
    android_jar = "/usr/lib/android-sdk/platforms/android-23/android.jar"
    if not os.path.exists(android_jar):
        android_jar = "/usr/share/java/com.android.android-23.jar"
        
    print(f"Java: {java_bin}")
    print(f"Javac: {javac_bin}")
    print(f"Aapt: {aapt_bin}")
    print(f"Dx: {dx_bin}")
    print(f"Zipalign: {zipalign_bin}")
    print(f"Apksigner: {apksigner_bin}")
    print(f"Android Jar: {android_jar}")
    
    if not (javac_bin and aapt_bin and dx_bin and zipalign_bin and apksigner_bin and os.path.exists(android_jar)):
        print("ERROR: Required Android build tools not found!", file=sys.stderr)
        sys.exit(1)

    work_dir = tempfile.mkdtemp(prefix="alnoor_apk_")
    try:
        src_dir = os.path.join(work_dir, "src", "com", "alnoor", "quran")
        res_dir = os.path.join(work_dir, "res")
        res_values = os.path.join(res_dir, "values")
        res_mipmap_mdpi = os.path.join(res_dir, "mipmap-mdpi")
        res_mipmap_hdpi = os.path.join(res_dir, "mipmap-hdpi")
        res_mipmap_xhdpi = os.path.join(res_dir, "mipmap-xhdpi")
        res_mipmap_xxhdpi = os.path.join(res_dir, "mipmap-xxhdpi")
        assets_dir = os.path.join(work_dir, "assets")
        bin_dir = os.path.join(work_dir, "bin")
        obj_dir = os.path.join(work_dir, "obj")

        for d in [src_dir, res_values, res_mipmap_mdpi, res_mipmap_hdpi, res_mipmap_xhdpi, res_mipmap_xxhdpi, assets_dir, bin_dir, obj_dir]:
            os.makedirs(d, exist_ok=True)

        # 1. Manifest
        manifest_path = os.path.join(work_dir, "AndroidManifest.xml")
        with open(manifest_path, "w", encoding="utf-8") as f:
            f.write("""<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android"
    package="com.alnoor.quran"
    android:versionCode="25"
    android:versionName="2.5.0">

    <uses-sdk android:minSdkVersion="21" android:targetSdkVersion="28" />

    <uses-permission android:name="android.permission.INTERNET" />
    <uses-permission android:name="android.permission.ACCESS_NETWORK_STATE" />
    <uses-permission android:name="android.permission.WAKE_LOCK" />

    <application
        android:label="@string/app_name"
        android:icon="@mipmap/ic_launcher"
        android:theme="@android:style/Theme.NoTitleBar.Fullscreen"
        android:supportsRtl="true"
        android:allowBackup="true">
        <activity
            android:name=".MainActivity"
            android:label="@string/app_name"
            android:exported="true"
            android:configChanges="orientation|screenSize|keyboardHidden|screenLayout"
            android:screenOrientation="portrait">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>
    </application>
</manifest>
""")

        # 2. Values
        strings_path = os.path.join(res_values, "strings.xml")
        with open(strings_path, "w", encoding="utf-8") as f:
            f.write("""<?xml version="1.0" encoding="utf-8"?>
<resources>
    <string name="app_name">مصحف النور</string>
</resources>
""")

        # 3. Icons
        icon_src = "public/pwa-192x192.png"
        if not os.path.exists(icon_src):
            icon_src = "public/favicon.ico"
        if os.path.exists(icon_src):
            for mdir in [res_mipmap_mdpi, res_mipmap_hdpi, res_mipmap_xhdpi, res_mipmap_xxhdpi]:
                shutil.copy(icon_src, os.path.join(mdir, "ic_launcher.png"))

        # 4. Assets: offline Quran page info & placeholder web fallback
        if os.path.exists("public/data/quran_pages.json"):
            os.makedirs(os.path.join(assets_dir, "data"), exist_ok=True)
            shutil.copy("public/data/quran_pages.json", os.path.join(assets_dir, "data", "quran_pages.json"))

        with open(os.path.join(assets_dir, "index.html"), "w", encoding="utf-8") as f:
            f.write("""<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
  <title>مصحف النور والفرقان</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      background: radial-gradient(circle at 50% 20%, #1e1b16 0%, #0d0b09 100%);
      color: #FAF5E8;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Cairo", sans-serif;
      min-height: 100vh;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 24px;
      text-align: center;
    }
    .card {
      background: rgba(32, 26, 20, 0.85);
      border: 1px solid rgba(212, 175, 55, 0.35);
      border-radius: 24px;
      padding: 32px 24px;
      max-width: 420px;
      width: 100%;
      box-shadow: 0 20px 40px rgba(0, 0, 0, 0.6);
    }
    .icon {
      width: 80px;
      height: 80px;
      border-radius: 20px;
      margin: 0 auto 16px;
      border: 2px solid #D4AF37;
      box-shadow: 0 0 24px rgba(212, 175, 55, 0.4);
      display: flex;
      align-items: center;
      justify-content: center;
      background: #14110E;
    }
    h1 {
      font-size: 24px;
      font-weight: 700;
      color: #D4AF37;
      margin-bottom: 8px;
    }
    p {
      font-size: 14px;
      line-height: 1.7;
      color: #D6CCA9;
      margin-bottom: 24px;
    }
    .badge {
      display: inline-block;
      padding: 6px 14px;
      background: rgba(16, 185, 129, 0.15);
      border: 1px solid rgba(16, 185, 129, 0.4);
      color: #34D399;
      border-radius: 999px;
      font-size: 12px;
      font-weight: bold;
      margin-bottom: 20px;
    }
    .btn {
      display: block;
      width: 100%;
      padding: 14px 20px;
      border-radius: 14px;
      font-size: 15px;
      font-weight: 700;
      cursor: pointer;
      text-decoration: none;
      transition: all 0.2s ease;
      margin-bottom: 12px;
      border: none;
    }
    .btn-gold {
      background: linear-gradient(135deg, #D4AF37 0%, #AA820A 100%);
      color: #14110E;
    }
    .btn-gold:active {
      transform: scale(0.98);
      background: linear-gradient(135deg, #E5C358 0%, #C2981B 100%);
    }
    .btn-outline {
      background: rgba(255, 255, 255, 0.05);
      border: 1px solid rgba(212, 175, 55, 0.3);
      color: #D4AF37;
    }
    .footer-text {
      font-size: 11px;
      color: #8C7E6A;
      margin-top: 16px;
    }
  </style>
</head>
<body>
  <div class="card">
    <div class="icon">
      <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#D4AF37" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
        <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"></path>
        <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"></path>
      </svg>
    </div>
    <span class="badge">✓ تم تثبيت التطبيق بنجاح</span>
    <h1>مصحف النور والفرقان</h1>
    <p>مرحباً بك في تطبيق مصحف النور الشامل للقرآن الكريم، الأذكار، مواقيت الصلاة، والتلاوات الصوتية بدون إنترنت.</p>
    
    <button class="btn btn-gold" onclick="openWebApp()">فتح المصحف التفاعلي الكامل</button>
    <button class="btn btn-outline" onclick="location.reload()">تحديث الصفحة</button>

    <div class="footer-text">
      إصدار Android الرسمي v2.5.0 • إشراف م. إسلام وائل
    </div>
  </div>

  <script>
    function openWebApp() {
      // Connect to online live app if available or reload
      var targetUrl = window.location.origin;
      if (!targetUrl || targetUrl.indexOf('file:') === 0) {
        targetUrl = 'https://alnoor-quran.app';
      }
      window.location.href = targetUrl;
    }
  </script>
</body>
</html>
""")

        # 5. Java source code: MainActivity.java
        java_src = os.path.join(src_dir, "MainActivity.java")
        with open(java_src, "w", encoding="utf-8") as f:
            f.write("""package com.alnoor.quran;

import android.app.Activity;
import android.content.Context;
import android.graphics.Bitmap;
import android.net.ConnectivityManager;
import android.net.NetworkInfo;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.Window;
import android.view.WindowManager;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.ProgressBar;

public class MainActivity extends Activity {
    private WebView mWebView;
    private ProgressBar mProgressBar;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        requestWindowFeature(Window.FEATURE_NO_TITLE);
        getWindow().setFlags(WindowManager.LayoutParams.FLAG_FULLSCREEN,
                WindowManager.LayoutParams.FLAG_FULLSCREEN);

        FrameLayout root = new FrameLayout(this);
        root.setBackgroundColor(0xFF14110E);

        mWebView = new WebView(this);
        WebSettings s = mWebView.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setAllowFileAccess(true);
        s.setLoadsImagesAutomatically(true);
        s.setLoadWithOverviewMode(true);
        s.setUseWideViewPort(true);
        s.setSupportZoom(false);
        s.setBuiltInZoomControls(false);

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.LOLLIPOP) {
            s.setMixedContentMode(WebSettings.MIXED_CONTENT_ALWAYS_ALLOW);
        }

        mProgressBar = new ProgressBar(this, null, android.R.attr.progressBarStyleHorizontal);
        mProgressBar.setMax(100);
        mProgressBar.setVisibility(View.GONE);

        mWebView.setWebChromeClient(new WebChromeClient() {
            @Override
            public void onProgressChanged(WebView view, int newProgress) {
                if (newProgress < 100) {
                    mProgressBar.setVisibility(View.VISIBLE);
                    mProgressBar.setProgress(newProgress);
                } else {
                    mProgressBar.setVisibility(View.GONE);
                }
            }
        });

        mWebView.setWebViewClient(new WebViewClient() {
            @Override
            public void onReceivedError(WebView view, WebResourceRequest request, WebResourceError error) {
                // If remote fails, fallback to bundled offline asset
                mWebView.loadUrl("file:///android_asset/index.html");
            }

            @Override
            public void onPageFinished(WebView view, String url) {
                super.onPageFinished(view, url);
            }
        });

        root.addView(mWebView, new FrameLayout.LayoutParams(
                FrameLayout.LayoutParams.MATCH_PARENT, FrameLayout.LayoutParams.MATCH_PARENT));
        root.addView(mProgressBar, new FrameLayout.LayoutParams(
                FrameLayout.LayoutParams.MATCH_PARENT, 8));

        setContentView(root);

        // Load offline bundled index.html
        mWebView.loadUrl("file:///android_asset/index.html");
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
""")

        # 6. Run AAPT package
        unsigned_apk = os.path.join(bin_dir, "app.unsigned.apk")
        env = os.environ.copy()
        env["PATH"] = ":".join(extra_paths) + ":" + env.get("PATH", "")

        cmd_aapt = [
            aapt_bin, "package", "-f", "-m",
            "-J", os.path.join(work_dir, "src"),
            "-M", manifest_path,
            "-S", res_dir,
            "-A", assets_dir,
            "-I", android_jar,
            "-F", unsigned_apk
        ]
        res = subprocess.run(cmd_aapt, env=env, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
        if res.returncode != 0:
            print("aapt package error:", res.stderr, file=sys.stderr)
            sys.exit(1)
        print("✓ AAPT packaging succeeded")

        # 7. Compile Java with javac
        java_files = [
            java_src,
            os.path.join(src_dir, "R.java")
        ]
        cmd_javac = [
            javac_bin,
            "-source", "8",
            "-target", "8",
            "-bootclasspath", android_jar,
            "-d", obj_dir
        ] + java_files
        res = subprocess.run(cmd_javac, env=env, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
        if res.returncode != 0:
            print("javac compilation error:", res.stderr, file=sys.stderr)
            sys.exit(1)
        print("✓ Javac compilation succeeded")

        # 8. Convert to DEX with dx
        classes_dex = os.path.join(bin_dir, "classes.dex")
        cmd_dx = [
            dx_bin,
            "--dex",
            f"--output={classes_dex}",
            obj_dir
        ]
        res = subprocess.run(cmd_dx, env=env, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
        if res.returncode != 0:
            print("dx error:", res.stderr, file=sys.stderr)
            sys.exit(1)
        print("✓ Dalvik DEX generation succeeded")

        # 9. Add classes.dex to unsigned APK
        cmd_add = [
            aapt_bin, "add", unsigned_apk, "classes.dex"
        ]
        res = subprocess.run(cmd_add, cwd=bin_dir, env=env, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
        if res.returncode != 0:
            print("aapt add classes.dex error:", res.stderr, file=sys.stderr)
            sys.exit(1)
        print("✓ Added classes.dex to APK")

        # 10. Generate Keystore if needed
        keystore_path = "scripts/alnoor-release.keystore"
        if not os.path.exists(keystore_path):
            os.makedirs("scripts", exist_ok=True)
            cmd_key = [
                keytool_bin,
                "-genkeypair", "-v",
                "-keystore", keystore_path,
                "-storepass", "AlNoor2026Secure",
                "-alias", "alnoor_quran_key",
                "-keypass", "AlNoor2026Secure",
                "-keyalg", "RSA",
                "-keysize", "2048",
                "-validity", "10000",
                "-dname", "CN=AlNoor Quran, OU=Engineering, O=AlNoor App, L=Cairo, ST=Cairo, C=EG"
            ]
            res = subprocess.run(cmd_key, env=env, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
            if res.returncode != 0:
                print("keytool error:", res.stderr, file=sys.stderr)
                sys.exit(1)
            print("✓ Generated release keystore")

        # 11. Zipalign (4-byte alignment)
        aligned_apk = os.path.join(bin_dir, "app.aligned.apk")
        cmd_align = [
            zipalign_bin, "-v", "-p", "4",
            unsigned_apk, aligned_apk
        ]
        res = subprocess.run(cmd_align, env=env, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
        if res.returncode != 0:
            print("zipalign error:", res.stderr, file=sys.stderr)
            sys.exit(1)
        print("✓ Zipalign succeeded")

        # 12. apksigner (v1, v2, v3 schemes)
        os.makedirs("public", exist_ok=True)
        target_apk = "public/AlNoor-Quran.apk"
        cmd_sign = [
            apksigner_bin, "sign",
            "--ks", keystore_path,
            "--ks-pass", "pass:AlNoor2026Secure",
            "--ks-key-alias", "alnoor_quran_key",
            "--key-pass", "pass:AlNoor2026Secure",
            "--out", target_apk,
            aligned_apk
        ]
        res = subprocess.run(cmd_sign, env=env, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
        if res.returncode != 0:
            print("apksigner sign error:", res.stderr, file=sys.stderr)
            sys.exit(1)
        print("✓ apksigner signing succeeded")

        # Also create lowercase copy
        shutil.copyfile(target_apk, "public/alnoor-quran.apk")

        # 13. Verify signed APK
        cmd_verify = [
            apksigner_bin, "verify", "--verbose", target_apk
        ]
        res = subprocess.run(cmd_verify, env=env, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
        print("Verification result:\n" + res.stdout)

        size_kb = os.path.getsize(target_apk) / 1024
        print(f"🎉 Real APK built successfully! Size: {size_kb:.1f} KB -> {target_apk}")

    finally:
        shutil.rmtree(work_dir, ignore_errors=True)

if __name__ == "__main__":
    build_real_apk()

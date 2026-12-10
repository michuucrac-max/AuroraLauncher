package com.aurora.launcher

import androidx.fragment.app.FragmentActivity
import androidx.biometric.BiometricManager
import androidx.biometric.BiometricPrompt
import android.content.BroadcastReceiver
import android.content.Context
import android.content.IntentFilter
import android.util.Base64
import java.security.MessageDigest
import java.security.SecureRandom
import javax.crypto.SecretKeyFactory
import javax.crypto.spec.PBEKeySpec
import java.io.File
import java.io.FileOutputStream
import android.app.Activity
import android.content.Intent
import android.net.Uri
import android.os.Bundle
import android.webkit.JavascriptInterface
import android.webkit.ValueCallback
import android.webkit.WebChromeClient
import android.webkit.WebResourceRequest
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient

class MainActivity : FragmentActivity() {
    private lateinit var webView: WebView
    private var fileChooserCallback: ValueCallback<Array<Uri>>? = null
    private val fileChooserRequest = 4102
    private var screenOffReceiver: BroadcastReceiver? = null
    private var webPageReady = false
    private fun lockPreferences() = getSharedPreferences("aurora_launcher_lock", MODE_PRIVATE)
    private fun requireLauncherLock() { if (lockPreferences().getBoolean("enabled", false)) lockPreferences().edit().putBoolean("required", true).commit() }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        webView = WebView(this).apply {
            setBackgroundColor(android.graphics.Color.TRANSPARENT)
            settings.javaScriptEnabled = true
            settings.domStorageEnabled = true
            settings.allowFileAccess = true
            settings.allowContentAccess = false
            settings.javaScriptCanOpenWindowsAutomatically = false
            settings.setSupportMultipleWindows(false)
            settings.mixedContentMode = WebSettings.MIXED_CONTENT_NEVER_ALLOW
            addJavascriptInterface(AuroraBridge(), "AuroraAndroid")
            webViewClient = object : WebViewClient() {
                override fun onPageFinished(view: WebView?, url: String?) {
                    webPageReady = true
                    view?.evaluateJavascript("window.auroraCheckLock?.()", null)
                }
                override fun shouldOverrideUrlLoading(view: WebView?, request: WebResourceRequest?): Boolean = true
            }
            webChromeClient = object : WebChromeClient() {
                override fun onShowFileChooser(
                    webView: WebView?,
                    filePathCallback: ValueCallback<Array<Uri>>?,
                    fileChooserParams: WebChromeClient.FileChooserParams?
                ): Boolean {
                    this@MainActivity.fileChooserCallback?.onReceiveValue(null)
                    this@MainActivity.fileChooserCallback = filePathCallback
                    val intent = Intent(Intent.ACTION_GET_CONTENT).apply {
                        addCategory(Intent.CATEGORY_OPENABLE)
                        type = "*/*"
                        putExtra(Intent.EXTRA_MIME_TYPES, arrayOf("image/*", "video/*"))
                    }
                    return try {
                        startActivityForResult(Intent.createChooser(intent, "Choose wallpaper or video"), fileChooserRequest)
                        true
                    } catch (_: Exception) {
                        this@MainActivity.fileChooserCallback = null
                        false
                    }
                }
            }
        }
        WebView.setWebContentsDebuggingEnabled(BuildConfig.DEBUG)
        setContentView(webView)
        webView.loadUrl("file:///android_asset/index.html")
        screenOffReceiver = object : BroadcastReceiver() {
            override fun onReceive(context: Context?, intent: Intent?) {
                if (intent?.action == Intent.ACTION_SCREEN_OFF) requireLauncherLock()
            }
        }
        val filter = IntentFilter(Intent.ACTION_SCREEN_OFF)
        if (android.os.Build.VERSION.SDK_INT >= 33) registerReceiver(screenOffReceiver, filter, Context.RECEIVER_NOT_EXPORTED)
        else registerReceiver(screenOffReceiver, filter)
    }

    override fun onResume() {
        super.onResume()
        if (::webView.isInitialized) webView.postDelayed({
            if (webPageReady && !isFinishing && !isDestroyed) webView.evaluateJavascript("window.auroraCheckLock?.()", null)
        }, 120)
    }

    @Deprecated("Block back navigation while Aurora lock is active")
    override fun onBackPressed() {
        if (lockPreferences().getBoolean("required", false)) return
        super.onBackPressed()
    }

    @Deprecated("Deprecated in Android API; required for WebView file chooser compatibility")
    override fun onActivityResult(requestCode: Int, resultCode: Int, data: Intent?) {
        super.onActivityResult(requestCode, resultCode, data)
        if (requestCode == fileChooserRequest) {
            val result = if (resultCode == Activity.RESULT_OK && data?.data != null) arrayOf(data.data!!) else null
            fileChooserCallback?.onReceiveValue(result)
            fileChooserCallback = null
        }
    }

    override fun onDestroy() {
        screenOffReceiver?.let { try { unregisterReceiver(it) } catch (_: Exception) {} }
        screenOffReceiver = null
        fileChooserCallback?.onReceiveValue(null)
        fileChooserCallback = null
        if (::webView.isInitialized) {
            webView.removeJavascriptInterface("AuroraAndroid")
            webView.destroy()
        }
        super.onDestroy()
    }

    private fun encodeAppIcon(drawable: android.graphics.drawable.Drawable): String {
        return try {
            val size = 96
            val bitmap = android.graphics.Bitmap.createBitmap(size, size, android.graphics.Bitmap.Config.ARGB_8888)
            val canvas = android.graphics.Canvas(bitmap)
            drawable.setBounds(0, 0, size, size)
            drawable.draw(canvas)
            val output = java.io.ByteArrayOutputStream()
            bitmap.compress(android.graphics.Bitmap.CompressFormat.PNG, 100, output)
            bitmap.recycle()
            "data:image/png;base64," + android.util.Base64.encodeToString(output.toByteArray(), android.util.Base64.NO_WRAP)
        } catch (_: Exception) { "" }
    }

    private inner class AuroraBridge {
        @JavascriptInterface
        fun getApps(): String {
            val launcherIntent = Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_LAUNCHER)
            val apps = org.json.JSONArray()
            @Suppress("DEPRECATION")
            val activities = packageManager.queryIntentActivities(launcherIntent, 0)
            activities.filter { it.activityInfo.packageName != packageName }
                .distinctBy { it.activityInfo.packageName }
                .map { info ->
                    org.json.JSONObject().apply {
                        put("label", info.loadLabel(packageManager).toString())
                        put("packageName", info.activityInfo.packageName)
                    }
                }.sortedBy { it.optString("label").lowercase() }
                .forEach { apps.put(it) }
            return apps.toString()
        }

        @JavascriptInterface
        fun getAppIcon(packageName: String): String {
            if (packageName.isBlank() || packageName == this@MainActivity.packageName) return ""
            return try { encodeAppIcon(packageManager.getApplicationIcon(packageName)) } catch (_: Exception) { "" }
        }

        @JavascriptInterface
        fun saveLockWallpaper(dataUrl: String, mediaType: String): String {
            return try {
                if (dataUrl.length > 36_000_000) return ""
                val encoded = dataUrl.substringAfter(",", "")
                if (encoded.isBlank()) return ""
                val bytes = Base64.decode(encoded, Base64.DEFAULT)
                if (bytes.size > 25 * 1024 * 1024) return ""
                val mime = dataUrl.substringAfter("data:", "").substringBefore(";").lowercase()
                val extension = when (mime) {
                    "image/jpeg" -> "jpg"
                    "image/png" -> "png"
                    "image/webp" -> "webp"
                    "image/gif" -> "gif"
                    "image/avif" -> "avif"
                    "video/webm" -> "webm"
                    "video/quicktime" -> "mov"
                    "video/ogg" -> "ogv"
                    else -> if (mediaType == "video") "mp4" else "png"
                }
                val folder = File(filesDir, "lock-wallpapers")
                if (!folder.exists() && !folder.mkdirs()) return ""
                val file = File(folder, "lock_" + System.currentTimeMillis() + "." + extension)
                FileOutputStream(file).use { it.write(bytes) }
                Uri.fromFile(file).toString()
            } catch (_: Exception) { "" }
        }

        @JavascriptInterface
        fun launchApp(packageName: String): Boolean {
            if (packageName.isBlank() || packageName == this@MainActivity.packageName) return false
            return try {
                val launchIntent = packageManager.getLaunchIntentForPackage(packageName) ?: return false
                launchIntent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                startActivity(launchIntent)
                true
            } catch (_: Exception) { false }
        }

        @JavascriptInterface
        fun openExternal(rawUrl: String): Boolean {
            return try {
                val uri = Uri.parse(rawUrl)
                if (uri.scheme != "https" && uri.scheme != "http") return false
                startActivity(Intent(Intent.ACTION_VIEW, uri))
                true
            } catch (_: Exception) { false }
        }
        @JavascriptInterface
        fun startProtectedMode(): Boolean {
            return try {
                runOnUiThread { try { startLockTask() } catch (_: Exception) {} }
                true
            } catch (_: Exception) { false }
        }

        @JavascriptInterface
        fun stopProtectedMode(): Boolean {
            return try {
                runOnUiThread { try { stopLockTask() } catch (_: Exception) {} }
                true
            } catch (_: Exception) { false }
        }

        @JavascriptInterface
        fun isProtectedModeAvailable(): Boolean = android.os.Build.VERSION.SDK_INT >= android.os.Build.VERSION_CODES.LOLLIPOP

        private fun deriveLockHash(password: CharArray, salt: ByteArray): ByteArray {
            val spec = PBEKeySpec(password, salt, 180_000, 256)
            return try { SecretKeyFactory.getInstance("PBKDF2WithHmacSHA256").generateSecret(spec).encoded }
            finally { spec.clearPassword() }
        }

        @JavascriptInterface
        fun isLauncherLockEnabled(): Boolean = lockPreferences().getBoolean("enabled", false)

        @JavascriptInterface
        fun isLauncherLockRequired(): Boolean = lockPreferences().getBoolean("required", false)

        @JavascriptInterface
        fun configureLauncherLock(password: String): Boolean {
            if (password.length !in 4..64) return false
            return try {
                val salt = ByteArray(16).also { SecureRandom().nextBytes(it) }
                val hash = deriveLockHash(password.toCharArray(), salt)
                lockPreferences().edit().putString("salt", Base64.encodeToString(salt, Base64.NO_WRAP)).putString("hash", Base64.encodeToString(hash, Base64.NO_WRAP)).putBoolean("enabled", true).putBoolean("required", false).commit()
            } catch (_: Exception) { false }
        }

        @JavascriptInterface
        fun verifyLauncherLock(password: String): Boolean {
            if (password.length !in 1..64) return false
            return try {
                val prefs = lockPreferences()
                if (!prefs.getBoolean("enabled", false)) return false
                val salt = Base64.decode(prefs.getString("salt", "") ?: "", Base64.DEFAULT)
                val expected = Base64.decode(prefs.getString("hash", "") ?: "", Base64.DEFAULT)
                if (salt.size != 16 || expected.size != 32) return false
                val actual = deriveLockHash(password.toCharArray(), salt)
                val valid = MessageDigest.isEqual(expected, actual)
                if (valid) prefs.edit().putBoolean("required", false).commit()
                valid
            } catch (_: Exception) { false }
        }

        @JavascriptInterface
        fun disableLauncherLock(password: String): Boolean {
            if (!verifyLauncherLock(password)) return false
            return lockPreferences().edit().clear().commit()
        }

        @JavascriptInterface
        fun requireLauncherLockNow(): Boolean {
            if (!isLauncherLockEnabled()) return false
            return lockPreferences().edit().putBoolean("required", true).commit()
        }

        @JavascriptInterface
        fun isBiometricAvailable(): Boolean = try {
            BiometricManager.from(this@MainActivity).canAuthenticate(BiometricManager.Authenticators.BIOMETRIC_WEAK) == BiometricManager.BIOMETRIC_SUCCESS
        } catch (_: Exception) { false }

        @JavascriptInterface
        fun isBiometricUnlockEnabled(): Boolean = lockPreferences().getBoolean("biometric_enabled", false) && isBiometricAvailable()

        @JavascriptInterface
        fun setBiometricUnlock(enabled: Boolean): Boolean {
            if (enabled && (!isLauncherLockEnabled() || !isBiometricAvailable())) return false
            return lockPreferences().edit().putBoolean("biometric_enabled", enabled).commit()
        }

        @JavascriptInterface
        fun authenticateBiometric(language: String): Boolean {
            if (!isBiometricUnlockEnabled() || !isLauncherLockEnabled()) return false
            return try {
                runOnUiThread {
                    val callback = object : BiometricPrompt.AuthenticationCallback() {
                        override fun onAuthenticationSucceeded(result: BiometricPrompt.AuthenticationResult) {
                            lockPreferences().edit().putBoolean("required", false).commit()
                            runOnUiThread { webView.evaluateJavascript("window.auroraBiometricResult?.(true)", null) }
                        }
                        override fun onAuthenticationError(errorCode: Int, errString: CharSequence) {
                            runOnUiThread { webView.evaluateJavascript("window.auroraBiometricResult?.(false)", null) }
                        }
                        override fun onAuthenticationFailed() {
                            runOnUiThread { webView.evaluateJavascript("window.auroraBiometricResult?.(false)", null) }
                        }
                    }
                    val executor = java.util.concurrent.Executor { command -> runOnUiThread { command.run() } }
                    val prompt = BiometricPrompt(this@MainActivity, executor, callback)
                    val info = BiometricPrompt.PromptInfo.Builder().setTitle(if (language == "es") "Desbloquear Aurora" else "Unlock Aurora").setSubtitle(if (language == "es") "Confirma tu identidad con tu huella" else "Confirm your identity with your fingerprint").setNegativeButtonText(if (language == "es") "Usar contraseña" else "Use password").setAllowedAuthenticators(BiometricManager.Authenticators.BIOMETRIC_WEAK).build()
                    prompt.authenticate(info)
                }
                true
            } catch (_: Exception) { false }
        }

    }
}
package com.mongol.client

import android.annotation.SuppressLint
import android.app.Activity
import android.content.Intent
import android.os.Bundle
import android.view.ViewGroup
import android.webkit.CookieManager
import android.webkit.JavascriptInterface
import android.webkit.WebResourceRequest
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import org.json.JSONObject
import java.net.HttpURLConnection
import java.net.URL
import java.util.concurrent.Executors

class MainActivity : Activity() {

    private lateinit var web: WebView
    private val pool = Executors.newFixedThreadPool(4)
    private val bridgeJs: String by lazy { readAsset("bridge.js") }
    private val userJs: String by lazy { readAsset("mongol.user.js") }

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        web = WebView(this)
        setContentView(
            web,
            ViewGroup.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                ViewGroup.LayoutParams.MATCH_PARENT
            )
        )

        web.settings.apply {
            javaScriptEnabled = true
            domStorageEnabled = true
            databaseEnabled = true
            allowFileAccess = true
            allowContentAccess = true
            mediaPlaybackRequiresUserGesture = false
            mixedContentMode = WebSettings.MIXED_CONTENT_ALWAYS_ALLOW
            useWideViewPort = true
            textZoom = 100
            userAgentString = userAgentString.replace("; wv", "")
        }

        CookieManager.getInstance().apply {
            setAcceptCookie(true)
            setAcceptThirdPartyCookies(web, true)
        }

        web.addJavascriptInterface(Bridge(), "AndroidBridge")

        web.webViewClient = object : WebViewClient() {
            override fun shouldOverrideUrlLoading(view: WebView, request: WebResourceRequest): Boolean {
                val url = request.url
                val host = url.host ?: return false
                if (host.endsWith("chess.com")) return false
                try {
                    startActivity(Intent(Intent.ACTION_VIEW, url))
                } catch (_: Exception) {
                }
                return true
            }

            override fun onPageFinished(view: WebView, url: String) {
                inject(view)
            }
        }

        web.loadUrl(START_URL)
    }

    private fun inject(view: WebView) {
        view.evaluateJavascript(bridgeJs, null)
        val wrapped = "(function(){\n if (window.__mcInjected) return;\n window.__mcInjected = true;\n" +
            userJs + "\n})();"
        view.evaluateJavascript(wrapped, null)
    }

    private fun readAsset(name: String): String =
        assets.open(name).bufferedReader(Charsets.UTF_8).use { it.readText() }

    inner class Bridge {
        @JavascriptInterface
        fun httpRequest(id: String, method: String, url: String, headersJson: String, data: String?) {
            pool.execute {
                var status = -1
                var body = ""
                try {
                    val conn = URL(url).openConnection() as HttpURLConnection
                    conn.requestMethod = (method.ifBlank { "GET" }).uppercase()
                    conn.connectTimeout = 15000
                    conn.readTimeout = 30000
                    conn.instanceFollowRedirects = true
                    if (headersJson.isNotBlank() && headersJson != "{}") {
                        val h = JSONObject(headersJson)
                        for (k in h.keys()) conn.setRequestProperty(k, h.optString(k))
                    }
                    if (!data.isNullOrEmpty() && conn.requestMethod != "GET") {
                        conn.doOutput = true
                        conn.outputStream.use { it.write(data.toByteArray(Charsets.UTF_8)) }
                    }
                    status = conn.responseCode
                    val st = if (status in 200..399) conn.inputStream else conn.errorStream
                    body = st?.bufferedReader(Charsets.UTF_8)?.use { it.readText() } ?: ""
                    conn.disconnect()
                } catch (e: Exception) {
                    status = -1
                    body = e.toString()
                }
                deliver(id, status, body)
            }
        }

        @JavascriptInterface
        fun readAssetText(path: String): String {
            return try {
                assets.open(path).bufferedReader(Charsets.UTF_8).use { it.readText() }
            } catch (e: Exception) { "" }
        }

        @JavascriptInterface
        fun readAssetBase64(path: String): String {
            return try {
                val b = assets.open(path).readBytes()
                android.util.Base64.encodeToString(b, android.util.Base64.NO_WRAP)
            } catch (e: Exception) { "" }
        }

        private fun deliver(id: String, status: Int, body: String) {
            val js = "window.__mcBridgeResult(" + JSONObject.quote(id) + "," + status + "," +
                JSONObject.quote(body) + ");"
            web.post { web.evaluateJavascript(js, null) }
        }
    }

    override fun onBackPressed() {
        if (this::web.isInitialized && web.canGoBack()) web.goBack() else super.onBackPressed()
    }

    override fun onPause() {
        super.onPause()
        CookieManager.getInstance().flush()
    }

    override fun onDestroy() {
        pool.shutdown()
        super.onDestroy()
    }

    companion object {
        const val START_URL = "https://www.chess.com/play/online"
    }
}

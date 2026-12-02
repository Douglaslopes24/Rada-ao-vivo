package br.sintonia.atc.data

import okhttp3.OkHttpClient
import okhttp3.Request
import java.util.concurrent.TimeUnit

/**
 * Cliente único. O Radio Browser pede um User-Agent que identifique o app;
 * mandar um genérico é a forma mais rápida de levar bloqueio.
 */
object Net {
    const val USER_AGENT = "SintoniaATC/0.1 (+github.com/seu-usuario/sintonia-atc)"

    val client: OkHttpClient = OkHttpClient.Builder()
        .connectTimeout(10, TimeUnit.SECONDS)
        .readTimeout(15, TimeUnit.SECONDS)
        .retryOnConnectionFailure(true)
        .build()

    fun get(url: String): String? = try {
        val req = Request.Builder().url(url).header("User-Agent", USER_AGENT).build()
        client.newCall(req).execute().use { r ->
            if (r.isSuccessful) r.body?.string() else null
        }
    } catch (e: Exception) {
        null
    }
}

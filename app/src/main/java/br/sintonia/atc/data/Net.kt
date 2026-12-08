package br.sintonia.atc.data

import kotlinx.serialization.json.Json
import kotlinx.serialization.json.JsonElement
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.JsonPrimitive
import kotlinx.serialization.json.jsonPrimitive
import okhttp3.OkHttpClient
import okhttp3.Request
import java.util.concurrent.TimeUnit

/**
 * Cliente único. Radio Browser e Planespotters recusam User-Agent genérico:
 * é preciso identificar o app e dar um endereço de contato.
 */
object Net {
    const val USER_AGENT = "SintoniaATC/0.2.1 (+https://github.com/douglaslopes24/rada-ao-vivo)"

    val json = Json { ignoreUnknownKeys = true; isLenient = true }

    val client: OkHttpClient = OkHttpClient.Builder()
        .connectTimeout(10, TimeUnit.SECONDS)
        .readTimeout(20, TimeUnit.SECONDS)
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

    fun getJson(url: String): JsonElement? =
        get(url)?.let { runCatching { json.parseToJsonElement(it) }.getOrNull() }
}

internal fun JsonObject.str(k: String): String? =
    (this[k] as? JsonPrimitive)?.let { if (it.content == "null") null else it.content }

internal fun JsonObject.num(k: String): Double? = str(k)?.toDoubleOrNull()

internal fun JsonElement?.obj(): JsonObject? = this as? JsonObject

internal fun JsonPrimitive.safe(): String? = runCatching { jsonPrimitive.content }.getOrNull()

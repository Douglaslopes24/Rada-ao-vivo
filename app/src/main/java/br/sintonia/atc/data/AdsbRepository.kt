package br.sintonia.atc.data

import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.jsonArray
import kotlinx.serialization.json.jsonObject
import kotlinx.serialization.json.jsonPrimitive

/**
 * Posições ao vivo. Duas fontes públicas, nenhuma pede conta nem chave:
 * adsb.lol como principal e airplanes.live como reserva. Ambas limitam a
 * mais ou menos uma consulta por segundo, então não baixe o intervalo.
 */
class AdsbRepository {

    private val json = Json { ignoreUnknownKeys = true; isLenient = true }

    private val sources = listOf<(Double, Double, Int) -> String>(
        { lat, lon, nm -> "https://api.adsb.lol/v2/lat/$lat/lon/$lon/dist/$nm" },
        { lat, lon, nm -> "https://api.airplanes.live/v2/point/$lat/$lon/$nm" }
    )

    suspend fun nearby(lat: Double, lon: Double, radiusNm: Int = 40): List<Aircraft> =
        withContext(Dispatchers.IO) {
            for (src in sources) {
                val body = Net.get(src(lat, lon, radiusNm.coerceAtMost(250))) ?: continue
                val parsed = runCatching { parse(body) }.getOrNull()
                if (!parsed.isNullOrEmpty()) return@withContext parsed
            }
            emptyList()
        }

    private fun parse(body: String): List<Aircraft> {
        val root = json.parseToJsonElement(body).jsonObject
        val arr = (root["ac"] ?: root["aircraft"])?.jsonArray ?: return emptyList()
        return arr.mapNotNull { el ->
            val o = el as? JsonObject ?: return@mapNotNull null
            val lat = o.num("lat") ?: return@mapNotNull null
            val lon = o.num("lon") ?: return@mapNotNull null

            // alt_baro vem como número em pés OU como a string "ground".
            val altRaw = o["alt_baro"]?.jsonPrimitive?.content
            val onGround = altRaw == "ground"
            val altFt = if (onGround) null else altRaw?.toDoubleOrNull()?.toInt()

            Aircraft(
                hex = o.str("hex") ?: return@mapNotNull null,
                callsign = (o.str("flight") ?: "").trim().ifEmpty { o.str("r")?.trim().orEmpty() },
                type = o.str("t").orEmpty(),
                registration = o.str("r")?.trim().orEmpty(),
                lat = lat,
                lon = lon,
                altFt = altFt,
                onGround = onGround,
                groundSpeedKt = o.num("gs") ?: 0.0,
                trackDeg = o.num("track") ?: o.num("true_heading") ?: 0.0,
                verticalRateFpm = (o.num("baro_rate") ?: o.num("geom_rate") ?: 0.0).toInt()
            )
        }
    }

    private fun JsonObject.str(k: String): String? =
        this[k]?.jsonPrimitive?.contentOrNullSafe()

    private fun JsonObject.num(k: String): Double? =
        this[k]?.jsonPrimitive?.contentOrNullSafe()?.toDoubleOrNull()

    private fun kotlinx.serialization.json.JsonPrimitive.contentOrNullSafe(): String? =
        runCatching { if (this.content == "null") null else this.content }.getOrNull()
}

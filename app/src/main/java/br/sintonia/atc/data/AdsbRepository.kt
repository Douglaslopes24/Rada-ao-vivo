package br.sintonia.atc.data

import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.async
import kotlinx.coroutines.awaitAll
import kotlinx.coroutines.coroutineScope
import kotlinx.coroutines.withContext
import kotlinx.serialization.json.JsonArray
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.JsonPrimitive

/**
 * Posições ao vivo, do mundo todo. Duas fontes públicas sem conta nem chave:
 * adsb.lol como principal e adsb.fi (opendata) como reserva.
 *
 * O airplanes.live, reserva da versão anterior, passou a recusar apps não
 * cadastrados (responde 403 pedindo e-mail), por isso saiu.
 *
 * As duas pedem no máximo uma consulta por segundo. O app consulta a cada 5 s.
 */
class AdsbRepository {

    data class Result(val aircraft: List<Aircraft>, val source: String)

    private val areaSources = listOf<Pair<String, (Double, Double, Int) -> String>>(
        "adsb.lol" to { lat, lon, nm -> "https://api.adsb.lol/v2/point/${f(lat)}/${f(lon)}/$nm" },
        "adsb.fi" to { lat, lon, nm -> "https://opendata.adsb.fi/api/v2/lat/${f(lat)}/lon/${f(lon)}/dist/$nm" }
    )

    private fun f(d: Double) = String.format(java.util.Locale.US, "%.4f", d)

    suspend fun area(lat: Double, lon: Double, radiusNm: Int): Result? = withContext(Dispatchers.IO) {
        for ((name, src) in areaSources) {
            val body = Net.get(src(lat, lon, radiusNm.coerceIn(5, 250))) ?: continue
            val parsed = runCatching { parse(body) }.getOrNull() ?: continue
            return@withContext Result(parsed, name)
        }
        null
    }

    /** Busca global por indicativo, matrícula, hex ICAO ou modelo. */
    suspend fun search(query: String): List<Aircraft> = withContext(Dispatchers.IO) {
        val q = query.trim().uppercase().replace(" ", "")
        if (q.length < 2) return@withContext emptyList()
        val urls = buildList {
            add("https://api.adsb.lol/v2/callsign/$q")
            add("https://api.adsb.lol/v2/reg/$q")
            if (q.matches(Regex("[0-9A-F]{6}"))) add("https://api.adsb.lol/v2/hex/${q.lowercase()}")
            if (q.matches(Regex("[A-Z][A-Z0-9]{1,3}")) && q.any { it.isDigit() }) add("https://api.adsb.lol/v2/type/$q")
        }
        val fromLol = coroutineScope {
            urls.map { u -> async { Net.get(u)?.let { runCatching { parse(it) }.getOrNull() }.orEmpty() } }
                .awaitAll().flatten()
        }
        if (fromLol.isNotEmpty()) return@withContext fromLol.distinctBy { it.hex }
        // Reserva: adsb.fi tem os mesmos endpoints com nomes um pouco diferentes.
        val fi = listOfNotNull(
            "https://opendata.adsb.fi/api/v2/callsign/$q",
            "https://opendata.adsb.fi/api/v2/registration/$q",
            if (q.matches(Regex("[0-9A-F]{6}"))) "https://opendata.adsb.fi/api/v2/hex/${q.lowercase()}" else null
        )
        fi.flatMap { u -> Net.get(u)?.let { runCatching { parse(it) }.getOrNull() }.orEmpty() }
            .distinctBy { it.hex }
    }

    suspend fun byHex(hex: String): Aircraft? = withContext(Dispatchers.IO) {
        Net.get("https://api.adsb.lol/v2/hex/${hex.lowercase()}")
            ?.let { runCatching { parse(it) }.getOrNull() }?.firstOrNull()
    }

    fun parse(body: String): List<Aircraft> {
        val root = Net.json.parseToJsonElement(body) as? JsonObject ?: return emptyList()
        val arr = (root["ac"] ?: root["aircraft"]) as? JsonArray ?: return emptyList()
        val now = System.currentTimeMillis()
        return arr.mapNotNull { el ->
            val o = el as? JsonObject ?: return@mapNotNull null
            val lat = o.num("lat") ?: o.num("rr_lat") ?: return@mapNotNull null
            val lon = o.num("lon") ?: o.num("rr_lon") ?: return@mapNotNull null

            // alt_baro vem como número em pés OU como a string "ground".
            val altRaw = (o["alt_baro"] as? JsonPrimitive)?.content
            val onGround = altRaw == "ground"
            val altFt = if (onGround) null else altRaw?.toDoubleOrNull()?.toInt()
                ?: o.num("alt_geom")?.toInt()

            val seen = o.num("seen_pos") ?: o.num("seen") ?: 0.0
            if (seen > 90) return@mapNotNull null // posição velha demais para mostrar

            Aircraft(
                hex = o.str("hex")?.lowercase()?.removePrefix("~") ?: return@mapNotNull null,
                callsign = o.str("flight")?.trim().orEmpty(),
                type = o.str("t").orEmpty(),
                registration = o.str("r")?.trim().orEmpty(),
                lat = lat,
                lon = lon,
                altFt = altFt,
                onGround = onGround,
                groundSpeedKt = o.num("gs") ?: 0.0,
                trackDeg = o.num("track") ?: o.num("true_heading") ?: o.num("mag_heading") ?: 0.0,
                verticalRateFpm = (o.num("baro_rate") ?: o.num("geom_rate") ?: 0.0).toInt(),
                squawk = o.str("squawk").orEmpty(),
                category = o.str("category").orEmpty(),
                typeDesc = o.str("desc").orEmpty(),
                operator = o.str("ownOp").orEmpty(),
                emergency = o.str("emergency").orEmpty(),
                fetchedAt = now - (seen * 1000).toLong(),
                seenPosSec = seen
            )
        }
    }
}

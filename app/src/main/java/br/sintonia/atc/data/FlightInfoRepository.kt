package br.sintonia.atc.data

import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import kotlinx.serialization.json.JsonArray
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.JsonPrimitive

/**
 * O que o ADS-B não manda: de onde o voo veio, para onde vai, quem opera,
 * foto da aeronave e o caminho já voado. Tudo de fontes gratuitas, sem chave:
 *
 *  - adsbdb.com: rota pelo indicativo e dados da aeronave pelo hex
 *  - planespotters.net: foto (exige crédito ao fotógrafo, mostrado na tela)
 *  - OpenSky Network: trajetória do voo atual (anônimo, com limite diário;
 *    quando falha o app usa a trilha que ele mesmo acumulou)
 */
class FlightInfoRepository {

    private val routes = lru<String, FlightRoute?>(200)
    private val details = lru<String, AircraftDetails?>(200)

    private fun <K, V> lru(max: Int) = object : LinkedHashMap<K, V>(16, 0.75f, true) {
        override fun removeEldestEntry(eldest: MutableMap.MutableEntry<K, V>?) = size > max
    }

    suspend fun route(callsign: String): FlightRoute? = withContext(Dispatchers.IO) {
        val cs = callsign.trim().uppercase()
        if (cs.length < 3) return@withContext null
        synchronized(routes) { if (routes.containsKey(cs)) return@withContext routes[cs] }
        val root = Net.getJson("https://api.adsbdb.com/v0/callsign/$cs").obj()
        val fr = root?.get("response").obj()?.get("flightroute").obj()
        val result = fr?.let {
            val airline = it["airline"].obj()
            FlightRoute(
                callsign = it.str("callsign_icao") ?: cs,
                flightNumber = it.str("callsign_iata") ?: "",
                airline = airline?.str("name").orEmpty(),
                origin = it["origin"].obj()?.toRouteAirport(),
                destination = it["destination"].obj()?.toRouteAirport()
            )
        }
        // Só guarda no cache quando a API respondeu (inclusive "não conheço").
        if (root != null) synchronized(routes) { routes[cs] = result }
        result
    }

    /**
     * Converte número de voo comercial (LA3054, G31234) no indicativo ICAO que o
     * ADS-B transmite (TAM3054, GLO1234). Devolve variantes com e sem zeros.
     */
    suspend fun callsignVariants(query: String): List<String> = withContext(Dispatchers.IO) {
        val q = query.trim().uppercase().replace(" ", "")
        val r = route(q) ?: return@withContext emptyList()
        val icao = r.callsign
        val m = Regex("^([A-Z]{3})0*(\\d+)([A-Z]?)$").find(icao) ?: return@withContext listOf(icao)
        val (pre, num, suf) = m.destructured
        listOf("$pre$num$suf", "$pre${num.padStart(3, '0')}$suf", "$pre${num.padStart(4, '0')}$suf")
            .distinct()
    }

    suspend fun aircraft(hex: String): AircraftDetails? = withContext(Dispatchers.IO) {
        val h = hex.lowercase()
        synchronized(details) { if (details.containsKey(h)) return@withContext details[h] }
        val a = Net.getJson("https://api.adsbdb.com/v0/aircraft/$h").obj()
            ?.get("response").obj()?.get("aircraft").obj()
        var d = a?.let {
            AircraftDetails(
                model = listOfNotNull(it.str("manufacturer"), it.str("type")).joinToString(" "),
                manufacturer = it.str("manufacturer").orEmpty(),
                owner = it.str("registered_owner").orEmpty(),
                ownerCountry = it.str("registered_owner_country_name").orEmpty(),
                photoUrl = it.str("url_photo_thumbnail") ?: it.str("url_photo")
            )
        }
        // Foto melhor, com crédito, do Planespotters.
        val ps = Net.getJson("https://api.planespotters.net/pub/photos/hex/$h").obj()
        val photo = (ps?.get("photos") as? JsonArray)?.firstOrNull().obj()
        if (photo != null) {
            val src = photo["thumbnail_large"].obj()?.str("src") ?: photo["thumbnail"].obj()?.str("src")
            d = (d ?: AircraftDetails("", "", "", "")).copy(
                photoUrl = src ?: d?.photoUrl,
                photoLink = photo.str("link"),
                photographer = photo.str("photographer")
            )
        }
        synchronized(details) { details[h] = d }
        d
    }

    /** Trajetória do voo atual pela OpenSky. Altitude vem em metros. */
    suspend fun openSkyTrack(hex: String): List<TrackPoint> = withContext(Dispatchers.IO) {
        val o = Net.getJson("https://opensky-network.org/api/tracks/all?icao24=${hex.lowercase()}&time=0").obj()
            ?: return@withContext emptyList()
        val path = o["path"] as? JsonArray ?: return@withContext emptyList()
        path.mapNotNull { el ->
            val p = el as? JsonArray ?: return@mapNotNull null
            fun at(i: Int) = (p.getOrNull(i) as? JsonPrimitive)?.content?.takeIf { it != "null" }
            val t = at(0)?.toDoubleOrNull() ?: return@mapNotNull null
            val lat = at(1)?.toDoubleOrNull() ?: return@mapNotNull null
            val lon = at(2)?.toDoubleOrNull() ?: return@mapNotNull null
            val altM = at(3)?.toDoubleOrNull()
            TrackPoint(lat, lon, altM?.let { (it * 3.28084).toInt() }, (t * 1000).toLong())
        }
    }

    private fun JsonObject.toRouteAirport(): RouteAirport? {
        val lat = num("latitude") ?: return null
        val lon = num("longitude") ?: return null
        return RouteAirport(
            icao = str("icao_code").orEmpty(),
            iata = str("iata_code").orEmpty(),
            name = str("name").orEmpty(),
            city = str("municipality").orEmpty(),
            country = str("country_name").orEmpty(),
            lat = lat,
            lon = lon
        )
    }
}

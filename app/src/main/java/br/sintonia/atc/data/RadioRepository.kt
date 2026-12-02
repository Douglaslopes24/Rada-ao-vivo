package br.sintonia.atc.data

import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.jsonArray
import kotlinx.serialization.json.jsonObject
import kotlinx.serialization.json.jsonPrimitive

/**
 * Catálogo aberto de streams. A API do Radio Browser não pede chave nem conta
 * e devolve a URL direta de cada estação, o que é como o app encontra as
 * escutas aéreas de voluntários sem manter uma lista na mão.
 *
 * Importante: os streams são de radioamadores. Antes de publicar o app, fale
 * com os operadores das estações que você vai usar.
 */
class RadioRepository {

    private val json = Json { ignoreUnknownKeys = true; isLenient = true }
    private val hosts = listOf(
        "https://all.api.radio-browser.info",
        "https://de1.api.radio-browser.info",
        "https://nl1.api.radio-browser.info"
    )
    private var cache: List<RadioStation>? = null

    /** Todas as escutas aéreas conhecidas de um país (padrão: Brasil). */
    suspend fun atcStations(countryCode: String = "BR"): List<RadioStation> =
        withContext(Dispatchers.IO) {
            cache?.let { return@withContext it }
            val queries = listOf(
                "/json/stations/search?countrycode=$countryCode&tag=escuta%20aerea&hidebroken=true&limit=200",
                "/json/stations/search?countrycode=$countryCode&tag=atc&hidebroken=true&limit=200",
                "/json/stations/search?countrycode=$countryCode&name=aeroporto&hidebroken=true&limit=200",
                "/json/stations/search?countrycode=$countryCode&name=torre&hidebroken=true&limit=200"
            )
            val found = LinkedHashMap<String, RadioStation>()
            for (host in hosts) {
                for (q in queries) {
                    val body = Net.get(host + q) ?: continue
                    runCatching {
                        json.parseToJsonElement(body).jsonArray.forEach { el ->
                            val o = el.jsonObject
                            val url = o["url_resolved"]?.jsonPrimitive?.content
                                ?.takeIf { it.isNotBlank() }
                                ?: o["url"]?.jsonPrimitive?.content ?: return@forEach
                            val name = o["name"]?.jsonPrimitive?.content?.trim() ?: return@forEach
                            found[url] = RadioStation(
                                name = name,
                                streamUrl = url,
                                country = o["countrycode"]?.jsonPrimitive?.content.orEmpty(),
                                bitrate = o["bitrate"]?.jsonPrimitive?.content?.toIntOrNull() ?: 0,
                                votes = o["votes"]?.jsonPrimitive?.content?.toIntOrNull() ?: 0
                            )
                        }
                    }
                }
                if (found.isNotEmpty()) break
            }
            val list = found.values.sortedByDescending { it.votes }
            if (list.isNotEmpty()) cache = list
            list
        }

    /**
     * Casa a dedução com uma estação: o nome da escuta quase sempre traz o
     * código ICAO e a palavra do órgão ("SBGR Torre", "Congonhas Aproximação").
     */
    fun match(stations: List<RadioStation>, icao: String?, facility: Facility): RadioStation? {
        if (stations.isEmpty()) return null
        val words = when (facility) {
            Facility.GROUND -> listOf("solo", "ground", "gnd")
            Facility.TOWER -> listOf("torre", "tower", "twr")
            Facility.APPROACH -> listOf("aproxima", "approach", "app", "controle")
            Facility.CENTER -> listOf("centro", "acc", "cto", "setor")
            Facility.UNKNOWN -> emptyList()
        }
        val byIcao = icao?.let { code ->
            stations.filter { it.name.contains(code, ignoreCase = true) }
        }.orEmpty()
        val pool = if (byIcao.isNotEmpty()) byIcao else stations
        return pool.firstOrNull { st -> words.any { st.name.contains(it, ignoreCase = true) } }
            ?: byIcao.firstOrNull()
    }
}

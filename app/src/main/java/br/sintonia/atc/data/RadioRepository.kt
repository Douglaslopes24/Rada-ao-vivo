package br.sintonia.atc.data

import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import kotlinx.serialization.json.JsonArray
import kotlinx.serialization.json.JsonObject
import java.net.URLEncoder

/**
 * Fontes de áudio de torre. Não existe API gratuita e aberta de áudio ATC: o
 * LiveATC proíbe uso dentro de outros apps (termos 3.4 e 3.15) e o
 * Broadcastify exige chave paga. O que o app usa:
 *
 *  1. Radio Browser — catálogo aberto de streams. Hoje quase não tem escutas
 *     aéreas, então o filtro é estrito: só entra estação cujo nome ou tag fale
 *     de ATC/torre. Antes, "Rádio Congonhas" (música) casava com Congonhas.
 *  2. YouTube — muitas escutas são transmitidas ao vivo lá. Abre a busca de
 *     lives já filtrada, dentro do app ou no app do YouTube. Sem chave.
 *  3. LiveATC — abre a página do aeroporto no navegador (link para o site, não
 *     para o stream, o que os termos permitem).
 *  4. Streams do próprio usuário (Icecast/HLS), ex.: um rtl_airband dele.
 */
class RadioRepository {

    private val hosts = listOf(
        "https://all.api.radio-browser.info",
        "https://de1.api.radio-browser.info"
    )

    @Volatile
    private var cache: List<RadioStation>? = null

    private val atcWords = listOf(
        "atc", "air traffic", "tower", "torre", "approach", "aproxima", "airband",
        "escuta aerea", "escuta aérea", "ground control", "controle aereo", "controle aéreo",
        "liveatc", "aeronautic", "aviation scanner"
    )

    private fun looksAtc(name: String, tags: String): Boolean {
        val n = name.lowercase()
        val t = tags.lowercase().split(',').map { it.trim() }
        if (t.any { it in setOf("atc", "airband", "air traffic control", "escuta aerea", "aviation scanner") }) return true
        // "match", "catch" etc. não contam: exige palavra inteira.
        return atcWords.any { w -> Regex("(^|[^a-z])${Regex.escape(w)}([^a-z]|$)").containsMatchIn(n) } &&
            !n.contains("fm ") && !n.contains(" fm")
    }

    suspend fun atcStations(): List<RadioStation> = withContext(Dispatchers.IO) {
        cache?.let { return@withContext it }
        val queries = listOf(
            "tag=atc&tagExact=true",
            "tag=airband&tagExact=true",
            "tag=air%20traffic%20control&tagExact=true",
            "tag=escuta%20aerea&tagExact=true",
            "name=ATC",
            "name=air%20traffic",
            "name=torre",
            "name=tower",
            "name=approach"
        )
        val found = LinkedHashMap<String, RadioStation>()
        for (host in hosts) {
            var anyOk = false
            for (q in queries) {
                val arr = Net.getJson("$host/json/stations/search?$q&hidebroken=true&limit=300") as? JsonArray
                    ?: continue
                anyOk = true
                arr.forEach { el ->
                    val o = el as? JsonObject ?: return@forEach
                    val name = o.str("name")?.trim() ?: return@forEach
                    if (!looksAtc(name, o.str("tags").orEmpty())) return@forEach
                    val url = o.str("url_resolved")?.takeIf { it.isNotBlank() } ?: o.str("url") ?: return@forEach
                    found[url] = RadioStation(
                        name = name,
                        streamUrl = url,
                        country = o.str("countrycode").orEmpty(),
                        bitrate = o.str("bitrate")?.toIntOrNull() ?: 0,
                        votes = o.str("votes")?.toIntOrNull() ?: 0
                    )
                }
            }
            if (anyOk) break
        }
        val list = found.values.sortedByDescending { it.votes }
        cache = list
        list
    }

    /** Estações cujo nome cita o aeroporto (ICAO, IATA ou cidade). */
    fun forAirport(stations: List<RadioStation>, apt: Airport?): List<RadioStation> {
        if (apt == null || stations.isEmpty()) return emptyList()
        val keys = listOfNotNull(
            apt.ident.takeIf { it.length == 4 },
            apt.iata.takeIf { it.length == 3 },
            apt.municipality.takeIf { it.length >= 4 }
        )
        return stations.filter { st -> keys.any { st.name.contains(it, ignoreCase = true) } }
    }

    /**
     * Casa a dedução com uma estação: o nome da escuta quase sempre traz o
     * código ICAO e a palavra do órgão ("SBGR Torre", "Congonhas Aproximação").
     */
    fun match(stations: List<RadioStation>, apt: Airport?, facility: Facility): RadioStation? {
        val pool = forAirport(stations, apt)
        if (pool.isEmpty()) return null
        val words = when (facility) {
            Facility.GROUND -> listOf("solo", "ground", "gnd")
            Facility.TOWER -> listOf("torre", "tower", "twr")
            Facility.APPROACH -> listOf("aproxima", "approach", "app")
            Facility.CENTER -> listOf("centro", "acc", "center", "setor")
            Facility.UNKNOWN -> emptyList()
        }
        return pool.firstOrNull { st -> words.any { st.name.contains(it, ignoreCase = true) } } ?: pool.first()
    }
}

object AudioLinks {
    private fun enc(s: String) = URLEncoder.encode(s, "UTF-8")

    fun youTubeQuery(apt: Airport?): String =
        if (apt == null) "air traffic control live ATC"
        else listOf(apt.ident, apt.municipality.ifBlank { apt.name }, "ATC live")
            .filter { it.isNotBlank() }.joinToString(" ")

    /** Busca do YouTube filtrada só para transmissões ao vivo (parâmetro sp). */
    fun youTubeLiveSearch(query: String): String =
        "https://m.youtube.com/results?search_query=${enc(query)}&sp=EgJAAQ%253D%253D"

    fun youTubeAppSearch(query: String): String =
        "https://www.youtube.com/results?search_query=${enc(query)}&sp=EgJAAQ%253D%253D"

    fun liveAtc(apt: Airport): String = "https://www.liveatc.net/search/?icao=${enc(apt.ident)}"

    fun ourAirports(apt: Airport): String = "https://ourairports.com/airports/${enc(apt.ident)}/"
}

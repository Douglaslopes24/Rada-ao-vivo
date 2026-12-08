package br.sintonia.atc.data

import android.content.Context
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import okhttp3.Request
import okio.BufferedSource
import java.io.File
import java.text.Normalizer
import kotlin.math.cos
import kotlin.math.floor

/**
 * Aeroportos, frequências e pistas do mundo inteiro, do OurAirports (domínio
 * público, sem conta). Baixa uma vez (~18 MB), guarda só o que interessa —
 * aeroportos grandes e médios e qualquer um com frequência publicada, uns
 * 12 mil — num cache compacto, e daí em diante funciona sem rede.
 *
 * Um índice em grade de 1° × 1° deixa barato achar "o que está na tela" e
 * "a torre mais próxima" mesmo com milhares de aeronaves.
 */
class AirportRepository(context: Context) {

    private val dir = context.filesDir
    private val aptCache = File(dir, "airports_v$CACHE_VERSION.psv")
    private val freqCache = File(dir, "frequencies_v$CACHE_VERSION.psv")
    private val rwyCache = File(dir, "runways_v$CACHE_VERSION.psv")

    private class Snapshot(
        val airports: Map<String, Airport>,
        val byIata: Map<String, Airport>,
        val frequencies: Map<String, List<AirportFrequency>>,
        val runways: Map<String, List<Runway>>,
        val grid: Map<Int, List<Airport>>,
        val searchKeys: List<Pair<Airport, String>>
    )

    @Volatile
    private var snap: Snapshot? = null

    val ready: Boolean get() = snap?.airports?.isNotEmpty() == true
    val count: Int get() = snap?.airports?.size ?: 0

    companion object {
        private const val CACHE_VERSION = 2
        private const val BASE =
            "https://raw.githubusercontent.com/davidmegginson/ourairports-data/main"
        private const val FREQ_URL = "$BASE/airport-frequencies.csv"
        private const val APT_URL = "$BASE/airports.csv"
        private const val RWY_URL = "$BASE/runways.csv"

        /** Tipos usados pela dedução de órgão. */
        val CONTROL_TYPES = setOf("GND", "TWR", "APP", "DEP", "A/D", "ARR", "CTAF", "AFIS", "RDO")
        val TOWER_TYPES = setOf("TWR")
        val CENTER_TYPES = setOf("CNTR", "ACC", "CTR")

        fun cellOf(lat: Double, lon: Double): Int =
            (floor(lat).toInt() + 90) * 360 + (floor(lon).toInt() + 180)

        fun normalize(s: String): String =
            Normalizer.normalize(s, Normalizer.Form.NFD)
                .replace(Regex("\\p{Mn}+"), "")
                .lowercase()
    }

    suspend fun load(progress: (String) -> Unit = {}): Boolean = withContext(Dispatchers.IO) {
        if (aptCache.exists() && freqCache.exists()) {
            runCatching { readCaches() }
            if (ready) return@withContext true
        }
        progress("Baixando frequências do mundo…")
        val freqText = Net.get(FREQ_URL) ?: return@withContext false
        val freqRows = Csv.parse(freqText) { m ->
            val ident = m["airport_ident"]?.trim().orEmpty()
            val mhz = m["frequency_mhz"]?.trim().orEmpty()
            if (ident.isEmpty() || mhz.isEmpty()) null
            else AirportFrequency(
                ident,
                m["type"]?.uppercase()?.trim().orEmpty(),
                m["description"]?.trim().orEmpty(),
                mhz
            )
        }
        if (freqRows.isEmpty()) return@withContext false
        val withFreq = freqRows.mapTo(HashSet()) { it.airportIdent }
        val towers = freqRows.filter { it.type in TOWER_TYPES }.mapTo(HashSet()) { it.airportIdent }

        progress("Baixando aeroportos do mundo…")
        val apts = stream(APT_URL) { src -> parseAirports(src, withFreq, towers) }
        if (apts.isNullOrEmpty()) return@withContext false
        val keep = apts.mapTo(HashSet()) { it.ident }

        progress("Baixando pistas…")
        val rwys = stream(RWY_URL) { src -> parseRunways(src, keep) }.orEmpty()

        aptCache.writeText(apts.joinToString("\n") {
            listOf(
                it.ident, it.name.clean(), it.municipality.clean(), it.lat, it.lon,
                it.elevationFt, it.type.name, it.iata, it.country, if (it.hasTower) 1 else 0
            ).joinToString("|")
        })
        freqCache.writeText(freqRows.filter { it.airportIdent in keep }.joinToString("\n") {
            listOf(it.airportIdent, it.type, it.description.clean(), it.mhz).joinToString("|")
        })
        rwyCache.writeText(rwys.joinToString("\n") {
            listOf(
                it.airportIdent, it.leIdent, it.heIdent, it.lengthFt, it.surface.clean(),
                it.leLat, it.leLon, it.heLat, it.heLon
            ).joinToString("|")
        })
        // Limpa caches de versões antigas.
        dir.listFiles()?.filter {
            it.name.endsWith(".psv") && !it.name.contains("_v$CACHE_VERSION")
        }?.forEach { it.delete() }

        readCaches()
        ready
    }

    private fun String.clean() = replace('|', '/').replace('\n', ' ')

    private fun <T> stream(url: String, block: (BufferedSource) -> T?): T? = try {
        val req = Request.Builder().url(url).header("User-Agent", Net.USER_AGENT).build()
        Net.client.newCall(req).execute().use { r ->
            if (!r.isSuccessful) null else r.body?.source()?.let(block)
        }
    } catch (e: Exception) {
        null
    }

    private fun parseAirports(
        src: BufferedSource,
        withFreq: Set<String>,
        towers: Set<String>
    ): List<Airport>? {
        val header = Csv.splitLine(src.readUtf8Line() ?: return null).map { it.trim().lowercase() }
        val iIdent = header.indexOf("ident")
        val iType = header.indexOf("type")
        val iName = header.indexOf("name")
        val iMun = header.indexOf("municipality")
        val iLat = header.indexOf("latitude_deg")
        val iLon = header.indexOf("longitude_deg")
        val iElev = header.indexOf("elevation_ft")
        val iIata = header.indexOf("iata_code")
        val iCountry = header.indexOf("iso_country")
        if (iIdent < 0 || iLat < 0 || iLon < 0 || iType < 0) return null

        val out = ArrayList<Airport>(13_000)
        while (true) {
            val line = src.readUtf8Line() ?: break
            if (line.isBlank()) continue
            val c = Csv.splitLine(line)
            if (c.size <= maxOf(iIdent, iLat, iLon, iType)) continue
            val ident = c[iIdent].trim()
            val typeRaw = c[iType].trim()
            if (typeRaw == "closed" || typeRaw == "balloonport") continue
            val type = AirportType.from(typeRaw)
            if (type.rank < AirportType.MEDIUM.rank && ident !in withFreq) continue
            val lat = c[iLat].toDoubleOrNull() ?: continue
            val lon = c[iLon].toDoubleOrNull() ?: continue
            out.add(
                Airport(
                    ident = ident,
                    name = c.getOrNull(iName)?.trim().orEmpty(),
                    municipality = c.getOrNull(iMun)?.trim().orEmpty(),
                    lat = lat,
                    lon = lon,
                    elevationFt = c.getOrNull(iElev)?.trim()?.toDoubleOrNull()?.toInt() ?: 0,
                    type = type,
                    iata = c.getOrNull(iIata)?.trim().orEmpty(),
                    country = c.getOrNull(iCountry)?.trim().orEmpty(),
                    hasTower = ident in towers
                )
            )
        }
        return out
    }

    private fun parseRunways(src: BufferedSource, keep: Set<String>): List<Runway>? {
        val header = Csv.splitLine(src.readUtf8Line() ?: return null).map { it.trim().lowercase() }
        fun idx(n: String) = header.indexOf(n)
        val iApt = idx("airport_ident")
        val iLen = idx("length_ft")
        val iSurf = idx("surface")
        val iClosed = idx("closed")
        val iLe = idx("le_ident")
        val iLeLat = idx("le_latitude_deg")
        val iLeLon = idx("le_longitude_deg")
        val iHe = idx("he_ident")
        val iHeLat = idx("he_latitude_deg")
        val iHeLon = idx("he_longitude_deg")
        if (iApt < 0 || iLeLat < 0 || iHeLon < 0) return null
        val out = ArrayList<Runway>(14_000)
        while (true) {
            val line = src.readUtf8Line() ?: break
            val c = Csv.splitLine(line)
            if (c.size <= iHeLon) continue
            val apt = c[iApt].trim()
            if (apt !in keep) continue
            if (c.getOrNull(iClosed)?.trim() == "1") continue
            out.add(
                Runway(
                    airportIdent = apt,
                    leIdent = c.getOrNull(iLe)?.trim().orEmpty(),
                    heIdent = c.getOrNull(iHe)?.trim().orEmpty(),
                    lengthFt = c.getOrNull(iLen)?.trim()?.toIntOrNull() ?: 0,
                    surface = c.getOrNull(iSurf)?.trim().orEmpty(),
                    leLat = c[iLeLat].toDoubleOrNull() ?: continue,
                    leLon = c[iLeLon].toDoubleOrNull() ?: continue,
                    heLat = c[iHeLat].toDoubleOrNull() ?: continue,
                    heLon = c[iHeLon].toDoubleOrNull() ?: continue
                )
            )
        }
        return out
    }

    private fun readCaches() {
        val airports = HashMap<String, Airport>(14_000)
        aptCache.forEachLine { l ->
            val p = l.split('|')
            if (p.size < 10) return@forEachLine
            val lat = p[3].toDoubleOrNull() ?: return@forEachLine
            val lon = p[4].toDoubleOrNull() ?: return@forEachLine
            airports[p[0]] = Airport(
                ident = p[0], name = p[1], municipality = p[2], lat = lat, lon = lon,
                elevationFt = p[5].toIntOrNull() ?: 0,
                type = runCatching { AirportType.valueOf(p[6]) }.getOrDefault(AirportType.SMALL),
                iata = p[7], country = p[8], hasTower = p[9] == "1"
            )
        }
        val freqs = HashMap<String, MutableList<AirportFrequency>>()
        if (freqCache.exists()) freqCache.forEachLine { l ->
            val p = l.split('|')
            if (p.size < 4) return@forEachLine
            freqs.getOrPut(p[0]) { ArrayList(4) }.add(AirportFrequency(p[0], p[1], p[2], p[3]))
        }
        val rwys = HashMap<String, MutableList<Runway>>()
        if (rwyCache.exists()) rwyCache.forEachLine { l ->
            val p = l.split('|')
            if (p.size < 9) return@forEachLine
            val r = Runway(
                p[0], p[1], p[2], p[3].toIntOrNull() ?: 0, p[4],
                p[5].toDoubleOrNull() ?: return@forEachLine,
                p[6].toDoubleOrNull() ?: return@forEachLine,
                p[7].toDoubleOrNull() ?: return@forEachLine,
                p[8].toDoubleOrNull() ?: return@forEachLine
            )
            rwys.getOrPut(p[0]) { ArrayList(2) }.add(r)
        }
        val grid = HashMap<Int, MutableList<Airport>>()
        airports.values.forEach { grid.getOrPut(cellOf(it.lat, it.lon)) { ArrayList(4) }.add(it) }
        // Mais importantes primeiro: o mapa desenha nessa ordem e corta quando lota.
        grid.values.forEach { list -> list.sortByDescending { it.type.rank * 2 + if (it.hasTower) 1 else 0 } }
        snap = Snapshot(
            airports = airports,
            byIata = airports.values.filter { it.iata.isNotBlank() }.associateBy { it.iata.uppercase() },
            frequencies = freqs,
            runways = rwys,
            grid = grid,
            searchKeys = airports.values.map {
                it to normalize("${it.ident} ${it.iata} ${it.name} ${it.municipality}")
            }
        )
    }

    fun airport(ident: String): Airport? = snap?.airports?.get(ident)
    fun byCode(code: String): Airport? {
        val s = snap ?: return null
        val c = code.uppercase()
        return s.airports[c] ?: s.byIata[c]
    }

    fun frequenciesOf(ident: String): List<AirportFrequency> = snap?.frequencies?.get(ident).orEmpty()
    fun runwaysOf(ident: String): List<Runway> = snap?.runways?.get(ident).orEmpty()

    /** Aeroportos dentro de uma caixa, os mais importantes primeiro. */
    fun inBox(
        south: Double, west: Double, north: Double, east: Double,
        minRank: Int, limit: Int = 600
    ): List<Airport> {
        val s = snap ?: return emptyList()
        val out = ArrayList<Airport>()
        val latCells = (floor(north) - floor(south)).toInt() + 1
        val lonSpan = if (east >= west) east - west else east + 360 - west
        val lonCells = lonSpan.toInt() + 2
        fun inside(a: Airport): Boolean {
            if (a.lat < south || a.lat > north) return false
            return if (east >= west) a.lon in west..east else a.lon >= west || a.lon <= east
        }
        if (latCells.toLong() * lonCells > 4000) {
            s.airports.values.asSequence()
                .filter { it.type.rank >= minRank && inside(it) }
                .sortedByDescending { it.type.rank * 2 + if (it.hasTower) 1 else 0 }
                .take(limit).toCollection(out)
            return out
        }
        var lat = floor(south)
        while (lat <= north) {
            var i = 0
            while (i < lonCells) {
                var lon = floor(west) + i
                if (lon >= 180) lon -= 360
                s.grid[cellOf(lat, lon)]?.forEach { if (it.type.rank >= minRank && inside(it)) out.add(it) }
                i++
            }
            lat += 1.0
        }
        out.sortByDescending { it.type.rank * 2 + if (it.hasTower) 1 else 0 }
        return if (out.size > limit) out.subList(0, limit) else out
    }

    /** Aeroporto mais próximo que satisfaz o filtro, dentro do raio dado. */
    fun nearest(
        lat: Double, lon: Double, withinNm: Double,
        filter: (Airport) -> Boolean = { true }
    ): Airport? {
        val s = snap ?: return null
        val dLat = withinNm / 60.0
        val dLon = dLat / cos(Math.toRadians(lat)).coerceAtLeast(0.1)
        var best: Airport? = null
        var bestD = withinNm
        var la = floor(lat - dLat)
        while (la <= lat + dLat) {
            var lo = floor(lon - dLon)
            while (lo <= lon + dLon) {
                val wrapped = if (lo >= 180) lo - 360 else if (lo < -180) lo + 360 else lo
                s.grid[cellOf(la, wrapped)]?.forEach { a ->
                    if (!filter(a)) return@forEach
                    val d = Geo.distanceNm(lat, lon, a.lat, a.lon)
                    if (d <= bestD) { bestD = d; best = a }
                }
                lo += 1.0
            }
            la += 1.0
        }
        return best
    }

    /** Aeroporto com torre mais próximo de um ponto, dentro do raio dado. */
    fun nearestControlled(lat: Double, lon: Double, withinNm: Double = 60.0): Airport? =
        nearest(lat, lon, withinNm) { it.hasTower }

    /** Busca por ICAO, IATA, nome ou cidade, sem se importar com acento. */
    fun search(query: String, limit: Int = 40): List<Airport> {
        val s = snap ?: return emptyList()
        val q = normalize(query.trim())
        if (q.length < 2) return emptyList()
        val up = query.trim().uppercase()
        val exact = listOfNotNull(s.airports[up], s.byIata[up])
        val hits = s.searchKeys.asSequence()
            .filter { (_, key) -> key.contains(q) }
            .map { it.first }
            .sortedWith(compareByDescending<Airport> { it.ident.lowercase().startsWith(q) || it.iata.lowercase() == q }
                .thenByDescending { it.type.rank }
                .thenByDescending { it.hasTower })
            .take(limit)
            .toList()
        return (exact + hits).distinctBy { it.ident }.take(limit)
    }

    fun nearby(lat: Double, lon: Double, withinNm: Double, limit: Int = 12): List<Pair<Airport, Double>> {
        val s = snap ?: return emptyList()
        val dLat = withinNm / 60.0
        val dLon = dLat / cos(Math.toRadians(lat)).coerceAtLeast(0.1)
        return inBox(lat - dLat, lon - dLon, lat + dLat, lon + dLon, AirportType.MEDIUM.rank, 2000)
            .map { it to Geo.distanceNm(lat, lon, it.lat, it.lon) }
            .filter { it.second <= withinNm }
            .sortedBy { it.second }
            .take(limit)
            .also { if (it.isEmpty() && s.airports.isEmpty()) return emptyList() }
    }
}

package br.sintonia.atc.data

import android.content.Context
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import okhttp3.Request
import java.io.File

/**
 * Aeroportos e frequências vêm do OurAirports, que é domínio público e não
 * pede conta. Baixa uma vez, filtra só o que interessa (aeroportos que têm
 * solo, torre ou aproximação) e guarda num cache local. Depois disso o app
 * resolve frequência sem rede.
 *
 * airports.csv tem uns 10 MB, então é lido em streaming, linha a linha, em
 * vez de carregado inteiro na memória.
 */
class FrequencyRepository(private val context: Context) {

    private val freqCache = File(context.filesDir, "frequencies.psv")
    private val aptCache = File(context.filesDir, "airports.psv")

    private var frequencies: Map<String, List<AirportFrequency>> = emptyMap()
    private var airports: Map<String, Airport> = emptyMap()

    val ready: Boolean get() = airports.isNotEmpty() && frequencies.isNotEmpty()

    companion object {
        private const val FREQ_URL =
            "https://raw.githubusercontent.com/davidmegginson/ourairports-data/main/airport-frequencies.csv"
        private const val APT_URL =
            "https://raw.githubusercontent.com/davidmegginson/ourairports-data/main/airports.csv"

        /** Tipos de frequência que nos interessam. O resto (ATIS, UNICOM...) é descartado. */
        private val WANTED = setOf("GND", "TWR", "APP", "DEP", "A/D", "ARR", "CTAF", "AFIS", "RDO")
    }

    suspend fun load(progress: (String) -> Unit = {}): Boolean = withContext(Dispatchers.IO) {
        if (freqCache.exists() && aptCache.exists()) {
            readCaches()
            if (ready) return@withContext true
        }
        progress("Baixando frequências…")
        val freqText = Net.get(FREQ_URL) ?: return@withContext false
        val freqRows = Csv.parse(freqText) { m ->
            val type = m["type"]?.uppercase()?.trim().orEmpty()
            if (type !in WANTED) return@parse null
            val ident = m["airport_ident"]?.trim().orEmpty()
            val mhz = m["frequency_mhz"]?.trim().orEmpty()
            if (ident.isEmpty() || mhz.isEmpty()) null
            else AirportFrequency(ident, type, m["description"]?.trim().orEmpty(), mhz)
        }
        if (freqRows.isEmpty()) return@withContext false
        val idents = freqRows.mapTo(HashSet()) { it.airportIdent }

        progress("Baixando aeroportos…")
        val apts = streamAirports(idents) ?: return@withContext false
        if (apts.isEmpty()) return@withContext false

        freqCache.writeText(freqRows.joinToString("\n") {
            listOf(it.airportIdent, it.type, it.description.replace('|', '/'), it.mhz).joinToString("|")
        })
        aptCache.writeText(apts.joinToString("\n") {
            listOf(it.ident, it.name.replace('|', '/'), it.municipality.replace('|', '/'),
                it.lat, it.lon, it.elevationFt).joinToString("|")
        })
        readCaches()
        ready
    }

    /** Lê airports.csv linha a linha e guarda só os idents que têm frequência. */
    private fun streamAirports(idents: Set<String>): List<Airport>? = try {
        val req = Request.Builder().url(APT_URL).header("User-Agent", Net.USER_AGENT).build()
        Net.client.newCall(req).execute().use { r ->
            val src = r.body?.source() ?: return null
            val headerLine = src.readUtf8Line() ?: return null
            val header = Csv.splitLine(headerLine).map { it.trim().lowercase() }
            val iIdent = header.indexOf("ident")
            val iName = header.indexOf("name")
            val iMun = header.indexOf("municipality")
            val iLat = header.indexOf("latitude_deg")
            val iLon = header.indexOf("longitude_deg")
            val iElev = header.indexOf("elevation_ft")
            if (iIdent < 0 || iLat < 0 || iLon < 0) return null

            val out = ArrayList<Airport>(idents.size)
            while (true) {
                val line = src.readUtf8Line() ?: break
                if (line.isBlank()) continue
                // Filtro barato antes de pagar o parse completo da linha.
                val cells = Csv.splitLine(line)
                if (cells.size <= maxOf(iIdent, iLat, iLon)) continue
                val ident = cells[iIdent].trim()
                if (ident !in idents) continue
                val lat = cells[iLat].toDoubleOrNull() ?: continue
                val lon = cells[iLon].toDoubleOrNull() ?: continue
                out.add(
                    Airport(
                        ident = ident,
                        name = cells.getOrNull(iName)?.trim().orEmpty(),
                        municipality = cells.getOrNull(iMun)?.trim().orEmpty(),
                        lat = lat,
                        lon = lon,
                        elevationFt = cells.getOrNull(iElev)?.trim()?.toDoubleOrNull()?.toInt() ?: 0
                    )
                )
            }
            out
        }
    } catch (e: Exception) {
        null
    }

    private fun readCaches() {
        airports = aptCache.takeIf { it.exists() }?.readLines()?.mapNotNull { l ->
            val p = l.split('|')
            if (p.size < 6) return@mapNotNull null
            val lat = p[3].toDoubleOrNull() ?: return@mapNotNull null
            val lon = p[4].toDoubleOrNull() ?: return@mapNotNull null
            Airport(p[0], p[1], p[2], lat, lon, p[5].toIntOrNull() ?: 0)
        }?.associateBy { it.ident } ?: emptyMap()

        frequencies = freqCache.takeIf { it.exists() }?.readLines()?.mapNotNull { l ->
            val p = l.split('|')
            if (p.size < 4) return@mapNotNull null
            AirportFrequency(p[0], p[1], p[2], p[3])
        }?.groupBy { it.airportIdent } ?: emptyMap()
    }

    fun airport(ident: String): Airport? = airports[ident]

    fun frequenciesOf(ident: String): List<AirportFrequency> = frequencies[ident].orEmpty()

    /** Aeroporto com torre mais próximo de um ponto, dentro do raio dado. */
    fun nearestControlled(lat: Double, lon: Double, withinNm: Double = 60.0): Airport? =
        airports.values
            .asSequence()
            .filter { apt -> frequencies[apt.ident]?.any { it.type == "TWR" } == true }
            .map { it to Geo.distanceNm(lat, lon, it.lat, it.lon) }
            .filter { it.second <= withinNm }
            .minByOrNull { it.second }
            ?.first
}

package br.sintonia.atc.logic

/**
 * Setores de centro de controle (ACC).
 *
 * Esta é a única camada que NÃO existe pronta e aberta: o OurAirports só
 * cataloga frequências de aeroporto, e os limites de setor dos cinco centros
 * brasileiros estão nas cartas de rota (ENRC) e no ROTAER, publicados pelo
 * DECEA em PDF. É trabalho manual de uma tarde: digitar aqui o polígono de
 * cada setor e a frequência primária.
 *
 * Enquanto estiver vazio, o app mostra a aeronave em rota como "centro, setor
 * não mapeado" em vez de inventar uma frequência.
 */
data class AccSector(
    val name: String,
    val primaryMhz: String,
    /** Polígono em pares (lat, lon), fechado implicitamente. */
    val polygon: List<Pair<Double, Double>>,
    val floorFt: Int = 0,
    val ceilingFt: Int = 66000
)

object AccSectors {

    /** Preencha a partir das cartas ENRC do DECEA. */
    val all: List<AccSector> = emptyList()

    fun find(lat: Double, lon: Double, altFt: Int): AccSector? =
        all.firstOrNull { s ->
            altFt in s.floorFt..s.ceilingFt && contains(s.polygon, lat, lon)
        }

    /** Ray casting: conta quantas vezes uma semirreta cruza as arestas. */
    private fun contains(poly: List<Pair<Double, Double>>, lat: Double, lon: Double): Boolean {
        if (poly.size < 3) return false
        var inside = false
        var j = poly.size - 1
        for (i in poly.indices) {
            val (latI, lonI) = poly[i]
            val (latJ, lonJ) = poly[j]
            if ((lonI > lon) != (lonJ > lon) &&
                lat < (latJ - latI) * (lon - lonI) / (lonJ - lonI) + latI
            ) inside = !inside
            j = i
        }
        return inside
    }
}

package br.sintonia.atc.logic

import br.sintonia.atc.data.Aircraft
import br.sintonia.atc.data.Confidence
import br.sintonia.atc.data.Facility
import br.sintonia.atc.data.AirportRepository
import br.sintonia.atc.data.Geo
import br.sintonia.atc.data.Tuning
import kotlin.math.roundToInt

/**
 * O coração do app.
 *
 * O ADS-B não transmite em qual frequência o piloto está — isso não existe no
 * protocolo. O que dá pra fazer é deduzir, cruzando três números que a
 * aeronave manda (posição, altitude, razão de subida) com o mapa de órgãos do
 * aeroporto mais próximo.
 *
 * A régua acerta bem nos extremos e erra na transição, justamente nos segundos
 * do handoff. Por isso cada resultado carrega a confiança e o próximo órgão
 * provável, para a interface oferecer os dois.
 */
class FacilityResolver(private val freqs: AirportRepository) {

    companion object {
        const val CTR_RADIUS_NM = 8.0      // cilindro aproximado da zona de controle
        const val TMA_RADIUS_NM = 40.0     // área de controle terminal
        const val TAXI_SPEED_KT = 30.0     // abaixo disso ainda está rodando no pátio
        const val PATTERN_ALT_FT = 2500    // AGL: tráfego local, ainda com a torre
        const val TMA_CEILING_FT = 12000   // acima disso o centro assume
    }

    /** Versão barata, só a classificação, para colorir centenas de aviões no mapa. */
    fun quickFacility(ac: Aircraft): Facility {
        val apt = freqs.nearestControlled(ac.lat, ac.lon, withinNm = 80.0) ?: return Facility.CENTER
        val distNm = Geo.distanceNm(ac.lat, ac.lon, apt.lat, apt.lon)
        val aglFt = (ac.altFt ?: apt.elevationFt) - apt.elevationFt
        return when {
            ac.onGround && ac.groundSpeedKt < TAXI_SPEED_KT -> Facility.GROUND
            ac.onGround || (aglFt < PATTERN_ALT_FT && distNm < CTR_RADIUS_NM) -> Facility.TOWER
            aglFt < TMA_CEILING_FT && distNm < TMA_RADIUS_NM -> Facility.APPROACH
            else -> Facility.CENTER
        }
    }

    fun resolve(ac: Aircraft): Tuning {
        val apt = freqs.nearestControlled(ac.lat, ac.lon, withinNm = 80.0)
            ?: return centerTuning(ac, "sem aeroporto controlado por perto")

        val distNm = Geo.distanceNm(ac.lat, ac.lon, apt.lat, apt.lon)
        val aglFt = (ac.altFt ?: apt.elevationFt) - apt.elevationFt

        fun freq(vararg types: String): String? =
            types.firstNotNullOfOrNull { t ->
                freqs.frequenciesOf(apt.ident).firstOrNull { it.type == t }?.mhz
            }

        fun name(facility: Facility) = "${apt.ident} ${facility.label}"

        // 01 — no solo e devagar: ainda é o Solo quem manda.
        if (ac.onGround && ac.groundSpeedKt < TAXI_SPEED_KT) {
            val gnd = freq("GND")
            return Tuning(
                facility = if (gnd != null) Facility.GROUND else Facility.TOWER,
                frequencyMhz = gnd ?: freq("TWR", "CTAF", "AFIS"),
                facilityName = if (gnd != null) name(Facility.GROUND) else name(Facility.TOWER),
                confidence = Confidence.HIGH,
                reasoning = "no solo · ${ac.groundSpeedKt.roundToInt()} kt",
                airportIdent = apt.ident,
                next = Facility.TOWER to freq("TWR")
            )
        }

        // 02 — alinhado, decolando ou no final da aproximação: dentro da CTR.
        if (ac.onGround || (aglFt < PATTERN_ALT_FT && distNm < CTR_RADIUS_NM)) {
            return Tuning(
                facility = Facility.TOWER,
                frequencyMhz = freq("TWR", "CTAF", "AFIS"),
                facilityName = name(Facility.TOWER),
                confidence = Confidence.HIGH,
                reasoning = if (ac.onGround) "no solo · alinhando"
                else "$aglFt ft AGL · ${fmt(distNm)} NM",
                airportIdent = apt.ident,
                next = Facility.APPROACH to freq("APP", "DEP", "A/D")
            )
        }

        // 03 — subindo ou descendo dentro da TMA.
        if (aglFt < TMA_CEILING_FT && distNm < TMA_RADIUS_NM) {
            val climbing = ac.verticalRateFpm > 300
            val borderline = aglFt > TMA_CEILING_FT - 1500 || distNm > TMA_RADIUS_NM - 5
            return Tuning(
                facility = Facility.APPROACH,
                frequencyMhz = freq("APP", "A/D", "ARR", "DEP"),
                facilityName = name(Facility.APPROACH),
                confidence = if (borderline) Confidence.MEDIUM else Confidence.HIGH,
                reasoning = "$aglFt ft AGL · ${fmt(distNm)} NM · ${if (climbing) "subindo" else "descendo"}",
                airportIdent = apt.ident,
                next = if (climbing) Facility.CENTER to AccSectors
                    .find(ac.lat, ac.lon, ac.altFt ?: 0)?.primaryMhz
                else Facility.TOWER to freq("TWR")
            )
        }

        // 04 — em rota.
        return centerTuning(ac, "FL${(ac.altFt ?: 0) / 100} · ${fmt(distNm)} NM de ${apt.ident}")
    }

    private fun centerTuning(ac: Aircraft, why: String): Tuning {
        val sector = AccSectors.find(ac.lat, ac.lon, ac.altFt ?: 0)
        if (sector == null) {
            // Sem setor digitado: usa a frequência de centro que algum aeroporto
            // próximo publica no OurAirports (CNTR/ACC). Confiança baixa, mas é
            // um palpite real em vez de nada.
            val apt = freqs.nearest(ac.lat, ac.lon, 150.0) { a ->
                freqs.frequenciesOf(a.ident).any { it.type in AirportRepository.CENTER_TYPES }
            }
            val f = apt?.let { a ->
                freqs.frequenciesOf(a.ident).firstOrNull { it.type in AirportRepository.CENTER_TYPES }
            }
            return Tuning(
                facility = Facility.CENTER,
                frequencyMhz = f?.mhz,
                facilityName = f?.let { it.description.ifBlank { "Centro" } + " · via ${apt.ident}" }
                    ?: "Centro · setor não mapeado",
                confidence = Confidence.LOW,
                reasoning = why,
                airportIdent = null,
                next = null
            )
        }
        return Tuning(
            facility = Facility.CENTER,
            frequencyMhz = sector.primaryMhz,
            facilityName = sector.name,
            confidence = if ((ac.altFt ?: 0) < 14000) Confidence.MEDIUM else Confidence.HIGH,
            reasoning = why,
            airportIdent = null,
            next = null
        )
    }

    private fun fmt(nm: Double) = String.format(java.util.Locale("pt", "BR"), "%.1f", nm)
}

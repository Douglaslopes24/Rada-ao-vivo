package br.sintonia.atc.data

/** Um tráfego como o ADS-B entrega: posição, altitude e razão de subida. */
data class Aircraft(
    val hex: String,
    val callsign: String,
    val type: String,
    val registration: String,
    val lat: Double,
    val lon: Double,
    /** Altitude de pressão em pés. null quando a aeronave reporta "ground". */
    val altFt: Int?,
    val onGround: Boolean,
    val groundSpeedKt: Double,
    val trackDeg: Double,
    val verticalRateFpm: Int
)

data class Airport(
    val ident: String,
    val name: String,
    val municipality: String,
    val lat: Double,
    val lon: Double,
    val elevationFt: Int
)

/** Uma linha de airport-frequencies.csv do OurAirports. */
data class AirportFrequency(
    val airportIdent: String,
    val type: String,
    val description: String,
    val mhz: String
)

data class RadioStation(
    val name: String,
    val streamUrl: String,
    val country: String,
    val bitrate: Int,
    val votes: Int
)

/** Órgão de controle com que o piloto deve estar falando. */
enum class Facility(val label: String) {
    GROUND("Solo"),
    TOWER("Torre"),
    APPROACH("Aproximação"),
    CENTER("Centro (ACC)"),
    UNKNOWN("Indeterminado")
}

enum class Confidence { HIGH, MEDIUM, LOW }

data class Tuning(
    val facility: Facility,
    val frequencyMhz: String?,
    val facilityName: String,
    val confidence: Confidence,
    /** Os números que levaram a esta conclusão, para mostrar na tela. */
    val reasoning: String,
    val airportIdent: String?,
    /** Próximo órgão provável da cadeia, já pré-carregado. */
    val next: Pair<Facility, String?>?
)

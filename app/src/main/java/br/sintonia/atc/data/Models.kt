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
    val verticalRateFpm: Int,
    val squawk: String = "",
    val category: String = "",
    /** Descrição longa do modelo, quando a fonte manda (ex.: "BOEING 787-8"). */
    val typeDesc: String = "",
    val operator: String = "",
    val emergency: String = "",
    /** Momento (ms) em que a posição foi recebida. Usado para extrapolar o movimento. */
    val fetchedAt: Long = System.currentTimeMillis(),
    /** Segundos desde a última posição, segundo a fonte. */
    val seenPosSec: Double = 0.0
) {
    val label: String get() = callsign.ifBlank { registration.ifBlank { hex.uppercase() } }
    val isEmergency: Boolean
        get() = squawk in setOf("7500", "7600", "7700") || (emergency.isNotBlank() && emergency != "none")
}

enum class AirportType(val rank: Int, val label: String) {
    LARGE(3, "Aeroporto internacional"),
    MEDIUM(2, "Aeroporto regional"),
    SMALL(1, "Aeródromo"),
    OTHER(0, "Heliponto / base");

    companion object {
        fun from(s: String) = when (s) {
            "large_airport" -> LARGE
            "medium_airport" -> MEDIUM
            "small_airport" -> SMALL
            else -> OTHER
        }
    }
}

data class Airport(
    val ident: String,
    val name: String,
    val municipality: String,
    val lat: Double,
    val lon: Double,
    val elevationFt: Int,
    val type: AirportType = AirportType.MEDIUM,
    val iata: String = "",
    val country: String = "",
    /** Tem frequência de torre publicada? É o que vira "torre" no mapa. */
    val hasTower: Boolean = false
) {
    val codes: String get() = if (iata.isNotBlank()) "$ident · $iata" else ident
}

/** Uma linha de airport-frequencies.csv do OurAirports. */
data class AirportFrequency(
    val airportIdent: String,
    val type: String,
    val description: String,
    val mhz: String
)

data class Runway(
    val airportIdent: String,
    val leIdent: String,
    val heIdent: String,
    val lengthFt: Int,
    val surface: String,
    val leLat: Double,
    val leLon: Double,
    val heLat: Double,
    val heLon: Double
)

data class RadioStation(
    val name: String,
    val streamUrl: String,
    val country: String,
    val bitrate: Int,
    val votes: Int
)

/** Stream que o próprio usuário cadastrou (ex.: um rtl_airband dele no Icecast). */
data class CustomStream(
    val id: String,
    val name: String,
    val url: String,
    val airportIdent: String
)

/** Órgão de controle com que o piloto deve estar falando. */
enum class Facility(val label: String, val short: String) {
    GROUND("Solo", "GND"),
    TOWER("Torre", "TWR"),
    APPROACH("Aproximação", "APP"),
    CENTER("Centro (ACC)", "ACC"),
    UNKNOWN("Indeterminado", "—")
}

enum class Confidence(val label: String) { HIGH("alta"), MEDIUM("média"), LOW("baixa") }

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

data class RouteAirport(
    val icao: String,
    val iata: String,
    val name: String,
    val city: String,
    val country: String,
    val lat: Double,
    val lon: Double
) {
    val code: String get() = iata.ifBlank { icao }
}

data class FlightRoute(
    val callsign: String,
    val flightNumber: String,
    val airline: String,
    val origin: RouteAirport?,
    val destination: RouteAirport?
)

data class AircraftDetails(
    val model: String,
    val manufacturer: String,
    val owner: String,
    val ownerCountry: String,
    val photoUrl: String? = null,
    val photoLink: String? = null,
    val photographer: String? = null
)

data class TrackPoint(
    val lat: Double,
    val lon: Double,
    val altFt: Int?,
    val time: Long
)

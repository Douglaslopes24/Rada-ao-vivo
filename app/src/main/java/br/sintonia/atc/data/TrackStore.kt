package br.sintonia.atc.data

/**
 * Trilha que o próprio app acumula a cada consulta, para todas as aeronaves
 * vistas. Garante que sempre existe "por onde ele passou", mesmo quando a
 * OpenSky não responde.
 */
class TrackStore(private val maxPoints: Int = 720, private val forgetAfterMs: Long = 15 * 60_000) {

    private val trails = HashMap<String, ArrayList<TrackPoint>>()
    private val lastSeen = HashMap<String, Long>()

    @Synchronized
    fun add(list: List<Aircraft>) {
        val now = System.currentTimeMillis()
        for (a in list) {
            val t = trails.getOrPut(a.hex) { ArrayList() }
            val last = t.lastOrNull()
            // Ignora repetição da mesma posição.
            if (last != null && last.lat == a.lat && last.lon == a.lon) continue
            t.add(TrackPoint(a.lat, a.lon, if (a.onGround) 0 else a.altFt, a.fetchedAt))
            if (t.size > maxPoints) t.subList(0, t.size - maxPoints).clear()
            lastSeen[a.hex] = now
        }
        val stale = lastSeen.filterValues { now - it > forgetAfterMs }.keys
        stale.forEach { trails.remove(it); lastSeen.remove(it) }
    }

    @Synchronized
    fun add(a: Aircraft) = add(listOf(a))

    @Synchronized
    fun trail(hex: String): List<TrackPoint> = trails[hex]?.toList().orEmpty()
}

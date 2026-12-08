package br.sintonia.atc.data

import kotlin.math.asin
import kotlin.math.atan2
import kotlin.math.cos
import kotlin.math.sin
import kotlin.math.sqrt

object Geo {
    private const val EARTH_NM = 3440.065

    fun distanceNm(lat1: Double, lon1: Double, lat2: Double, lon2: Double): Double {
        val p1 = Math.toRadians(lat1)
        val p2 = Math.toRadians(lat2)
        val dp = Math.toRadians(lat2 - lat1)
        val dl = Math.toRadians(lon2 - lon1)
        val a = sin(dp / 2) * sin(dp / 2) + cos(p1) * cos(p2) * sin(dl / 2) * sin(dl / 2)
        return 2 * EARTH_NM * asin(sqrt(a.coerceIn(0.0, 1.0)))
    }

    /** Ponto a [distNm] milhas náuticas no rumo [bearingDeg]. */
    fun destination(lat: Double, lon: Double, bearingDeg: Double, distNm: Double): Pair<Double, Double> {
        val d = distNm / EARTH_NM
        val b = Math.toRadians(bearingDeg)
        val p1 = Math.toRadians(lat)
        val l1 = Math.toRadians(lon)
        val p2 = asin(sin(p1) * cos(d) + cos(p1) * sin(d) * cos(b))
        val l2 = l1 + atan2(sin(b) * sin(d) * cos(p1), cos(d) - sin(p1) * sin(p2))
        var lonOut = Math.toDegrees(l2)
        if (lonOut > 180) lonOut -= 360
        if (lonOut < -180) lonOut += 360
        return Math.toDegrees(p2) to lonOut
    }

    /** Pontos ao longo do círculo máximo, para desenhar a rota como os aviões voam. */
    fun greatCircle(lat1: Double, lon1: Double, lat2: Double, lon2: Double, steps: Int = 64): List<Pair<Double, Double>> {
        val p1 = Math.toRadians(lat1); val l1 = Math.toRadians(lon1)
        val p2 = Math.toRadians(lat2); val l2 = Math.toRadians(lon2)
        val d = distanceNm(lat1, lon1, lat2, lon2) / EARTH_NM
        if (d < 1e-6) return listOf(lat1 to lon1, lat2 to lon2)
        val out = ArrayList<Pair<Double, Double>>(steps + 1)
        for (i in 0..steps) {
            val f = i.toDouble() / steps
            val a = sin((1 - f) * d) / sin(d)
            val b = sin(f * d) / sin(d)
            val x = a * cos(p1) * cos(l1) + b * cos(p2) * cos(l2)
            val y = a * cos(p1) * sin(l1) + b * cos(p2) * sin(l2)
            val z = a * sin(p1) + b * sin(p2)
            out.add(Math.toDegrees(atan2(z, sqrt(x * x + y * y))) to Math.toDegrees(atan2(y, x)))
        }
        return out
    }
}

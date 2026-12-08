package br.sintonia.atc.ui.map

import android.graphics.Canvas
import android.graphics.DashPathEffect
import android.graphics.Paint
import android.graphics.Path
import android.graphics.Point
import android.graphics.RectF
import android.graphics.Typeface
import android.view.MotionEvent
import androidx.compose.ui.graphics.toArgb
import br.sintonia.atc.data.Aircraft
import br.sintonia.atc.data.Airport
import br.sintonia.atc.data.AirportType
import br.sintonia.atc.data.Facility
import br.sintonia.atc.data.FlightRoute
import br.sintonia.atc.data.Geo
import br.sintonia.atc.data.Runway
import br.sintonia.atc.data.TrackPoint
import br.sintonia.atc.ui.components.PlaneShape
import br.sintonia.atc.ui.theme.Sky
import org.osmdroid.util.GeoPoint
import org.osmdroid.views.MapView
import org.osmdroid.views.overlay.Overlay
import kotlin.math.cos
import kotlin.math.hypot
import kotlin.math.max
import kotlin.math.min
import kotlin.math.pow

private fun argb(c: androidx.compose.ui.graphics.Color, alpha: Float = 1f) = c.copy(alpha = alpha).toArgb()

/** Posição estimada agora, a partir da última recebida, da velocidade e do rumo. */
fun predicted(a: Aircraft, now: Long = System.currentTimeMillis()): Pair<Double, Double> {
    if (a.onGround || a.groundSpeedKt < 40) return a.lat to a.lon
    val dtSec = ((now - a.fetchedAt) / 1000.0).coerceIn(0.0, 45.0)
    return Geo.destination(a.lat, a.lon, a.trackDeg, a.groundSpeedKt * dtSec / 3600.0)
}

private fun MapView.inView(p: Point, margin: Int) =
    p.x > -margin && p.y > -margin && p.x < width + margin && p.y < height + margin

// ============================================================================ aviões

class AircraftOverlay(private val density: Float, private val board: LabelBoard) : Overlay() {

    var aircraft: List<Aircraft> = emptyList()
    var facilities: Map<String, Facility> = emptyMap()
    var selectedHex: String? = null
    var showLabels = true
    var onTap: ((String) -> Unit)? = null

    private val plane = Path().apply {
        PlaneShape.points.forEachIndexed { i, (x, y) -> if (i == 0) moveTo(x, y) else lineTo(x, y) }
        close()
    }
    private val fill = Paint(Paint.ANTI_ALIAS_FLAG).apply { style = Paint.Style.FILL }
    private val stroke = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        style = Paint.Style.STROKE
        color = argb(Sky.Bg, 0.9f)
        strokeJoin = Paint.Join.ROUND
    }
    private val halo = Paint(Paint.ANTI_ALIAS_FLAG).apply { style = Paint.Style.FILL }
    private val ring = Paint(Paint.ANTI_ALIAS_FLAG).apply { style = Paint.Style.STROKE; strokeWidth = 2f * density }
    private val text = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        typeface = Typeface.create(Typeface.MONOSPACE, Typeface.BOLD)
        textSize = 10.5f * density
        color = argb(Sky.Text)
    }
    private val textHalo = Paint(text).apply {
        style = Paint.Style.STROKE
        strokeWidth = 3f * density
        color = argb(Sky.Bg, 0.85f)
    }
    private val tagBg = Paint(Paint.ANTI_ALIAS_FLAG).apply { color = argb(Sky.Surface, 0.92f) }
    private val tagBorder = Paint(Paint.ANTI_ALIAS_FLAG).apply { style = Paint.Style.STROKE; strokeWidth = 1f * density }
    private val gp = GeoPoint(0.0, 0.0)
    private val pt = Point()
    private val rect = RectF()

    override fun draw(c: Canvas, map: MapView, shadow: Boolean) {
        if (shadow) return
        val now = System.currentTimeMillis()
        val zoom = map.zoomLevelDouble
        val base = (when {
            zoom < 5 -> 0.62f
            zoom < 7 -> 0.78f
            zoom < 9 -> 0.92f
            else -> 1.05f
        }) * density
        val labels = showLabels && zoom >= 8.5 && aircraft.size < 400
        var sel: Aircraft? = null
        for (a in aircraft) {
            if (a.hex == selectedHex) { sel = a; continue }
            drawOne(c, map, a, now, base, labels, false)
        }
        sel?.let { drawOne(c, map, it, now, base * 1.3f, true, true) }
    }

    private fun drawOne(c: Canvas, map: MapView, a: Aircraft, now: Long, scale: Float, label: Boolean, selected: Boolean) {
        val (lat, lon) = predicted(a, now)
        gp.setCoords(lat, lon)
        map.projection.toPixels(gp, pt)
        if (!map.inView(pt, 60)) return
        val f = facilities[a.hex]
        val color = when {
            a.isEmergency -> Sky.Red
            else -> Sky.facility(f ?: Facility.CENTER)
        }
        if (selected) {
            halo.color = argb(color, 0.18f)
            c.drawCircle(pt.x.toFloat(), pt.y.toFloat(), 22f * density, halo)
            ring.color = argb(color, 0.9f)
            c.drawCircle(pt.x.toFloat(), pt.y.toFloat(), 22f * density, ring)
        }
        val s = scale * (if (a.category == "A1" || a.category == "B1") 0.75f else if (a.category in setOf("A5", "A4")) 1.12f else 1f)
        c.save()
        c.translate(pt.x.toFloat(), pt.y.toFloat())
        c.rotate(a.trackDeg.toFloat())
        c.scale(s, s)
        fill.color = argb(if (a.onGround) color.copy(alpha = 0.75f) else color)
        stroke.strokeWidth = 1.4f
        c.drawPath(plane, fill)
        c.drawPath(plane, stroke)
        c.restore()

        if (selected) {
            // Etiqueta do selecionado: sempre visível, logo abaixo do halo.
            val alt = if (a.onGround) "SOLO" else a.altFt?.let { if (it >= 18000) "FL${it / 100}" else "${it}ft" } ?: ""
            val line = "${a.label}  $alt"
            val w = text.measureText(line)
            val top = pt.y + 26f * density
            rect.set(pt.x - w / 2 - 6 * density, top, pt.x + w / 2 + 6 * density, top + 17f * density)
            c.drawRoundRect(rect, 6 * density, 6 * density, tagBg)
            tagBorder.color = argb(color, 0.8f)
            c.drawRoundRect(rect, 6 * density, 6 * density, tagBorder)
            text.color = argb(Sky.Text)
            c.drawText(line, pt.x - w / 2, top + 12.5f * density, text)
            board.obstacle(pt.x.toFloat(), pt.y.toFloat(), 23f * density)
            board.obstacle(rect)
        } else {
            board.obstacle(pt.x.toFloat(), pt.y.toFloat(), 10f * s)
            if (label) board.label(
                a.label, pt.x.toFloat(), pt.y.toFloat(), 10f * s, text, textHalo,
                if (a.isEmergency) argb(Sky.Red) else argb(Sky.Text),
                if (a.isEmergency) LabelBoard.EMERGENCY else LabelBoard.AIRCRAFT
            )
        }
    }

    override fun onSingleTapConfirmed(e: MotionEvent, map: MapView): Boolean {
        val now = System.currentTimeMillis()
        var best: String? = null
        var bestD = 26f * density
        for (a in aircraft) {
            val (lat, lon) = predicted(a, now)
            gp.setCoords(lat, lon)
            map.projection.toPixels(gp, pt)
            val d = hypot(pt.x - e.x, pt.y - e.y)
            if (d < bestD) { bestD = d; best = a.hex }
        }
        best?.let { onTap?.invoke(it); return true }
        return false
    }
}

// ============================================================================ aeroportos e pistas

class AirportOverlay(private val density: Float, private val board: LabelBoard) : Overlay() {

    var airports: List<Airport> = emptyList()
    /** Origem e destino do voo aberto: ident → cor (verde/âmbar). */
    var highlight: Map<String, androidx.compose.ui.graphics.Color> = emptyMap()
    var runways: List<Runway> = emptyList()
    var selected: String? = null
    var visible = true
    var showLabels = true
    var onTap: ((String) -> Unit)? = null

    private val gp = GeoPoint(0.0, 0.0)
    private val p1 = Point()
    private val p2 = Point()
    private val badge = Paint(Paint.ANTI_ALIAS_FLAG).apply { color = argb(Sky.Bg, 0.92f) }
    private val ring = Paint(Paint.ANTI_ALIAS_FLAG).apply { style = Paint.Style.STROKE }
    private val glyph = Paint(Paint.ANTI_ALIAS_FLAG)
    private val dot = Paint(Paint.ANTI_ALIAS_FLAG)
    private val rwy = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        strokeCap = Paint.Cap.BUTT
        color = argb(androidx.compose.ui.graphics.Color(0xFF3B4B66))
    }
    private val rwyCenter = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        color = argb(Sky.Text, 0.55f)
        pathEffect = DashPathEffect(floatArrayOf(6f * density, 6f * density), 0f)
        strokeWidth = 1f * density
    }
    private val label = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        typeface = Typeface.create(Typeface.DEFAULT, Typeface.BOLD)
        textSize = 10.5f * density
        color = argb(Sky.Cyan)
        letterSpacing = 0.06f
    }
    private val labelHalo = Paint(label).apply {
        style = Paint.Style.STROKE
        strokeWidth = 3.2f * density
        color = argb(Sky.Bg, 0.9f)
    }
    private val rwyLabel = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        typeface = Typeface.create(Typeface.MONOSPACE, Typeface.BOLD)
        textSize = 10f * density
        color = argb(Sky.Text, 0.85f)
    }
    private val tower = Path()

    private fun towerPath(size: Float): Path {
        val s = size / 16f
        tower.reset()
        tower.addRect(4.2f * s, 1.4f * s, 11.8f * s, 2.6f * s, Path.Direction.CW)
        tower.moveTo(2.5f * s, 3.2f * s); tower.lineTo(13.5f * s, 3.2f * s)
        tower.lineTo(11.6f * s, 7.4f * s); tower.lineTo(4.4f * s, 7.4f * s); tower.close()
        tower.addRect(6.6f * s, 7.4f * s, 9.4f * s, 13.4f * s, Path.Direction.CW)
        tower.addRect(4.6f * s, 13.2f * s, 11.4f * s, 14.7f * s, Path.Direction.CW)
        return tower
    }

    override fun draw(c: Canvas, map: MapView, shadow: Boolean) {
        if (shadow || !visible) return
        val zoom = map.zoomLevelDouble
        drawRunways(c, map, zoom)
        val labelsFor: (Airport) -> Boolean = { a ->
            showLabels && when (a.type) {
                AirportType.LARGE -> zoom >= 5.5
                AirportType.MEDIUM -> zoom >= 7.5
                else -> zoom >= 10
            }
        }
        // Do menos para o mais importante, para os grandes ficarem por cima.
        for (i in airports.indices.reversed()) {
            val a = airports[i]
            if (a.ident == selected || a.ident in highlight) continue
            drawAirport(c, map, a, zoom, labelsFor(a), false)
        }
        for (a in airports) {
            if (a.ident in highlight && a.ident != selected) drawAirport(c, map, a, zoom, true, false)
        }
        airports.firstOrNull { it.ident == selected }?.let { drawAirport(c, map, it, zoom, true, true) }
    }

    private fun drawAirport(c: Canvas, map: MapView, a: Airport, zoom: Double, withLabel: Boolean, sel: Boolean) {
        gp.setCoords(a.lat, a.lon)
        map.projection.toPixels(gp, p1)
        if (!map.inView(p1, 40)) return
        val x = p1.x.toFloat()
        val y = p1.y.toFloat()
        val hl = highlight[a.ident]
        val accent = hl ?: if (sel) Sky.Amber else if (a.hasTower) Sky.Cyan else Sky.TextDim
        val strong = sel || hl != null
        val big = strong || (a.hasTower && (a.type == AirportType.LARGE || zoom >= 7.5))
        val priority = when {
            sel -> LabelBoard.SELECTED
            hl != null -> LabelBoard.ROUTE
            a.type == AirportType.LARGE -> LabelBoard.AIRPORT_LARGE
            a.type == AirportType.MEDIUM -> LabelBoard.AIRPORT_MEDIUM
            else -> LabelBoard.AIRPORT_SMALL
        }
        if (big) {
            val r = (if (a.type == AirportType.LARGE) 10.5f else 9f) * density * (if (strong) 1.25f else 1f)
            c.drawCircle(x, y, r, badge)
            ring.color = argb(accent, if (sel) 1f else 0.85f)
            ring.strokeWidth = (if (strong) 2.2f else 1.4f) * density
            c.drawCircle(x, y, r, ring)
            val gs = r * 1.15f
            glyph.color = argb(accent)
            c.save()
            c.translate(x - gs / 2, y - gs / 2)
            c.drawPath(towerPath(gs), glyph)
            c.restore()
            board.obstacle(x, y, r)
            if (withLabel) requestLabel(a, x, y, r, accent, priority)
        } else {
            val r = when (a.type) {
                AirportType.LARGE -> 4.5f
                AirportType.MEDIUM -> 3.5f
                else -> 2.6f
            } * density
            dot.color = argb(Sky.Bg, 0.9f)
            c.drawCircle(x, y, r + 1.5f * density, dot)
            dot.color = argb(accent, if (a.hasTower) 1f else 0.8f)
            c.drawCircle(x, y, r, dot)
            board.obstacle(x, y, r + 1.5f * density)
            if (withLabel) requestLabel(a, x, y, r + 1.5f * density, accent, priority)
        }
    }

    private fun requestLabel(a: Airport, x: Float, y: Float, r: Float, color: androidx.compose.ui.graphics.Color, priority: Int) {
        val t = if (a.iata.isNotBlank() && a.type != AirportType.SMALL) "${a.ident} ${a.iata}" else a.ident
        board.label(t, x, y, r, label, labelHalo, argb(color), priority)
    }

    private fun drawRunways(c: Canvas, map: MapView, zoom: Double) {
        if (zoom < 10.5 || runways.isEmpty()) return
        val lat = map.mapCenter.latitude
        val mpp = 156543.03 * cos(Math.toRadians(lat)) / 2.0.pow(zoom) / density
        rwy.strokeWidth = max(2.5f * density, (45.0 / mpp).toFloat())
        for (r in runways) {
            gp.setCoords(r.leLat, r.leLon); map.projection.toPixels(gp, p1)
            gp.setCoords(r.heLat, r.heLon); map.projection.toPixels(gp, p2)
            if (!map.inView(p1, 300) && !map.inView(p2, 300)) continue
            c.drawLine(p1.x.toFloat(), p1.y.toFloat(), p2.x.toFloat(), p2.y.toFloat(), rwy)
            if (zoom >= 12.5) {
                c.drawLine(p1.x.toFloat(), p1.y.toFloat(), p2.x.toFloat(), p2.y.toFloat(), rwyCenter)
                c.drawText(r.leIdent, p1.x - rwyLabel.measureText(r.leIdent) / 2, p1.y.toFloat(), rwyLabel)
                c.drawText(r.heIdent, p2.x - rwyLabel.measureText(r.heIdent) / 2, p2.y.toFloat(), rwyLabel)
            }
        }
    }

    override fun onSingleTapConfirmed(e: MotionEvent, map: MapView): Boolean {
        if (!visible) return false
        var best: String? = null
        var bestD = 20f * density
        for (a in airports) {
            gp.setCoords(a.lat, a.lon)
            map.projection.toPixels(gp, p1)
            val d = hypot(p1.x - e.x, p1.y - e.y)
            if (d < bestD) { bestD = d; best = a.ident }
        }
        best?.let { onTap?.invoke(it); return true }
        return false
    }
}

// ============================================================================ trajetória e rota

class TrackOverlay(private val density: Float, private val board: LabelBoard) : Overlay() {

    var track: List<TrackPoint> = emptyList()
    var current: Aircraft? = null
    var route: FlightRoute? = null
    /** Pontas da rota que a camada de aeroportos já desenha destacadas (não repetir o marcador). */
    var drawnByAirports: Set<String> = emptySet()

    private val gp = GeoPoint(0.0, 0.0)
    private val a = Point()
    private val b = Point()
    private val seg = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        style = Paint.Style.STROKE
        strokeCap = Paint.Cap.ROUND
        strokeWidth = 3.2f * density
    }
    private val segShadow = Paint(seg).apply { color = argb(Sky.Bg, 0.7f); strokeWidth = 6f * density }
    private val dashed = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        style = Paint.Style.STROKE
        strokeWidth = 2f * density
        color = argb(Sky.Text, 0.55f)
        pathEffect = DashPathEffect(floatArrayOf(8f * density, 7f * density), 0f)
    }
    private val faint = Paint(dashed).apply { color = argb(Sky.TextDim, 0.35f) }
    private val endFill = Paint(Paint.ANTI_ALIAS_FLAG).apply { color = argb(Sky.Bg) }
    private val endRing = Paint(Paint.ANTI_ALIAS_FLAG).apply { style = Paint.Style.STROKE; strokeWidth = 2.4f * density }
    private val endText = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        typeface = Typeface.create(Typeface.MONOSPACE, Typeface.BOLD)
        textSize = 11.5f * density
        color = argb(Sky.Text)
    }
    private val endTextHalo = Paint(endText).apply { style = Paint.Style.STROKE; strokeWidth = 3.5f * density; color = argb(Sky.Bg) }
    private val path = Path()

    override fun draw(c: Canvas, map: MapView, shadow: Boolean) {
        if (shadow) return
        val ac = current ?: return
        val (nowLat, nowLon) = predicted(ac)
        val r = route

        // Rota planejada: origem até o primeiro ponto conhecido (apagado) e daqui ao destino (tracejado).
        r?.origin?.let { o ->
            val first = track.firstOrNull()
            val (fl, fo) = first?.let { it.lat to it.lon } ?: (nowLat to nowLon)
            if (Geo.distanceNm(o.lat, o.lon, fl, fo) > 5) drawGc(c, map, o.lat, o.lon, fl, fo, faint)
        }
        r?.destination?.let { d -> drawGc(c, map, nowLat, nowLon, d.lat, d.lon, dashed) }

        // Trilha voada, colorida pela altitude.
        if (track.size >= 2) {
            val pts = track + TrackPoint(nowLat, nowLon, ac.altFt, System.currentTimeMillis())
            for (pass in 0..1) {
                for (i in 1 until pts.size) {
                    val p = pts[i - 1]; val q = pts[i]
                    gp.setCoords(p.lat, p.lon); map.projection.toPixels(gp, a)
                    gp.setCoords(q.lat, q.lon); map.projection.toPixels(gp, b)
                    if (hypot((a.x - b.x).toFloat(), (a.y - b.y).toFloat()) > map.width * 1.5f) continue // salto de meridiano
                    if (pass == 0) c.drawLine(a.x.toFloat(), a.y.toFloat(), b.x.toFloat(), b.y.toFloat(), segShadow)
                    else {
                        seg.color = argb(Sky.altitude(q.altFt))
                        c.drawLine(a.x.toFloat(), a.y.toFloat(), b.x.toFloat(), b.y.toFloat(), seg)
                    }
                }
            }
        }

        r?.origin?.let { if (it.icao !in drawnByAirports) endpoint(c, map, it.lat, it.lon, it.code, Sky.Green) }
        r?.destination?.let { if (it.icao !in drawnByAirports) endpoint(c, map, it.lat, it.lon, it.code, Sky.Amber) }
    }

    private fun drawGc(c: Canvas, map: MapView, la1: Double, lo1: Double, la2: Double, lo2: Double, paint: Paint) {
        val steps = (Geo.distanceNm(la1, lo1, la2, lo2) / 40).toInt().coerceIn(8, 96)
        val pts = Geo.greatCircle(la1, lo1, la2, lo2, steps)
        path.reset()
        var started = false
        var prevX = 0f
        for ((lat, lon) in pts) {
            gp.setCoords(lat, lon); map.projection.toPixels(gp, a)
            val x = a.x.toFloat(); val y = a.y.toFloat()
            if (!started || kotlin.math.abs(x - prevX) > map.width * 1.5f) { path.moveTo(x, y); started = true }
            else path.lineTo(x, y)
            prevX = x
        }
        c.drawPath(path, paint)
    }

    private fun endpoint(c: Canvas, map: MapView, lat: Double, lon: Double, code: String, color: androidx.compose.ui.graphics.Color) {
        gp.setCoords(lat, lon); map.projection.toPixels(gp, a)
        if (!map.inView(a, 40)) return
        val r = 6f * density
        c.drawCircle(a.x.toFloat(), a.y.toFloat(), r, endFill)
        endRing.color = argb(color)
        c.drawCircle(a.x.toFloat(), a.y.toFloat(), r, endRing)
        board.obstacle(a.x.toFloat(), a.y.toFloat(), r)
        board.label(code, a.x.toFloat(), a.y.toFloat(), r, endText, endTextHalo, argb(color), LabelBoard.ROUTE)
    }
}

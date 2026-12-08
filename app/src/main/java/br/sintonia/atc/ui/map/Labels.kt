package br.sintonia.atc.ui.map

import android.graphics.Canvas
import android.graphics.Paint
import android.graphics.RectF
import org.osmdroid.views.MapView
import org.osmdroid.views.overlay.Overlay

/**
 * Rótulos de todas as camadas. Cada camada desenha seus ícones e só *pede* os rótulos;
 * no fim do quadro a [LabelOverlay] posiciona tudo por prioridade, tentando abaixo,
 * acima, à direita e à esquerda do ícone, e descarta o que não couber sem sobrepor.
 */
class LabelBoard(private val density: Float) {

    private class Req(
        val text: String,
        val x: Float,
        val y: Float,
        val gap: Float,
        val paint: Paint,
        val halo: Paint?,
        val color: Int,
        val priority: Int,
        val order: Int
    )

    private val reqs = ArrayList<Req>(256)
    private val boxes = ArrayList<RectF>(512)
    private var used = 0
    private val probe = RectF()

    private fun box(l: Float, t: Float, r: Float, b: Float): RectF {
        if (used == boxes.size) boxes.add(RectF())
        return boxes[used++].apply { set(l, t, r, b) }
    }

    /** Área já ocupada por um ícone ou por um rótulo desenhado direto pela camada. */
    fun obstacle(cx: Float, cy: Float, r: Float) { box(cx - r, cy - r, cx + r, cy + r) }
    fun obstacle(rect: RectF) { box(rect.left, rect.top, rect.right, rect.bottom) }

    /** Pede um rótulo para o ícone centrado em ([x], [y]) com raio [gap]. */
    fun label(text: String, x: Float, y: Float, gap: Float, paint: Paint, halo: Paint?, color: Int, priority: Int) {
        reqs.add(Req(text, x, y, gap, paint, halo, color, priority, reqs.size))
    }

    private fun free(r: RectF): Boolean {
        for (i in 0 until used) if (RectF.intersects(boxes[i], r)) return false
        return true
    }

    fun flush(c: Canvas) {
        reqs.sortWith(compareByDescending<Req> { it.priority }.thenBy { it.order })
        val pad = 2f * density
        for (q in reqs) {
            val fm = q.paint.fontMetrics
            val w = q.paint.measureText(q.text)
            val h = fm.descent - fm.ascent
            val g = q.gap + 2f * density
            var placed = false
            for (k in 0..3) {
                val left: Float
                val top: Float
                when (k) {
                    0 -> { left = q.x - w / 2; top = q.y + g }                 // abaixo
                    1 -> { left = q.x - w / 2; top = q.y - g - h }             // acima
                    2 -> { left = q.x + g + 2f * density; top = q.y - h / 2 }  // direita
                    else -> { left = q.x - g - 2f * density - w; top = q.y - h / 2 } // esquerda
                }
                probe.set(left - pad, top, left + w + pad, top + h)
                if (!free(probe)) continue
                obstacle(probe)
                val baseline = top - fm.ascent
                q.halo?.let { c.drawText(q.text, left, baseline, it) }
                q.paint.color = q.color
                c.drawText(q.text, left, baseline, q.paint)
                placed = true
                break
            }
            if (!placed && q.priority >= ALWAYS) {
                val top = q.y + g
                val baseline = top - fm.ascent
                q.halo?.let { c.drawText(q.text, q.x - w / 2, baseline, it) }
                q.paint.color = q.color
                c.drawText(q.text, q.x - w / 2, baseline, q.paint)
            }
        }
        reqs.clear()
        used = 0
    }

    companion object {
        /** Rótulos com prioridade igual ou acima disso aparecem mesmo sem espaço livre. */
        const val ALWAYS = 100
        const val SELECTED = 120
        const val ROUTE = 110
        const val EMERGENCY = 95
        const val AIRPORT_LARGE = 70
        const val AIRCRAFT = 50
        const val AIRPORT_MEDIUM = 40
        const val AIRPORT_SMALL = 20
    }
}

/** Última camada de desenho: posiciona os rótulos pedidos pelas outras. */
class LabelOverlay(private val board: LabelBoard) : Overlay() {
    /** Alturas (px) cobertas pela interface no topo e na base: rótulo ali ficaria escondido. */
    var topBand = 0
    var bottomBand = 0

    override fun draw(c: Canvas, map: MapView, shadow: Boolean) {
        if (shadow) return
        val w = map.width.toFloat()
        val h = map.height.toFloat()
        if (topBand > 0) board.obstacle(RectF(-w, -h, 2 * w, topBand.toFloat()))
        if (bottomBand > 0) board.obstacle(RectF(-w, h - bottomBand, 2 * w, 2 * h))
        board.flush(c)
    }
}

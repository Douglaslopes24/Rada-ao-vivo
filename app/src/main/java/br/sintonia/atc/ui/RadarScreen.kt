package br.sintonia.atc.ui

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.drawscope.DrawScope
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.rotate
import androidx.compose.ui.graphics.drawscope.translate
import androidx.compose.ui.graphics.nativeCanvas
import androidx.compose.ui.graphics.toArgb
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import br.sintonia.atc.UiState
import br.sintonia.atc.audio.AtcPlayer
import br.sintonia.atc.data.Aircraft
import br.sintonia.atc.data.Confidence
import kotlin.math.cos
import kotlin.math.roundToInt

private val Ink = Color(0xFF070B12)
private val Panel = Color(0xFF0C111A)
private val Line = Color(0xFF1E2A3B)
private val Dim = Color(0xFF5C6A80)
private val Soft = Color(0xFF9AA6B8)
private val Bright = Color(0xFFE8ECF2)
private val Accent = Color(0xFFFF9D2E)
private val Info = Color(0xFF5FC8D8)
private val Ok = Color(0xFF5FD39A)
private val Warn = Color(0xFFFFC94D)

@Composable
fun RadarScreen(
    state: UiState,
    onSelect: (Aircraft) -> Unit,
    onToggleAudio: () -> Unit
) {
    Column(Modifier.fillMaxSize().background(Ink)) {
        Row(
            Modifier.fillMaxWidth().padding(start = 16.dp, end = 16.dp, top = 14.dp, bottom = 6.dp),
            verticalAlignment = Alignment.Bottom
        ) {
            Text("Sintonia", color = Bright, fontSize = 19.sp, fontWeight = FontWeight.Bold)
            Text(
                "  ${state.centerLabel} · ${state.status}",
                color = Dim, fontSize = 11.sp, fontFamily = FontFamily.Monospace
            )
        }

        Box(Modifier.weight(1f).fillMaxWidth()) {
            RadarCanvas(state, onSelect)
        }

        TuningCard(state, onToggleAudio)
    }
}

@Composable
private fun RadarCanvas(state: UiState, onSelect: (Aircraft) -> Unit) {
    val traffic = state.traffic
    val (clat, clon) = state.center

    Canvas(
        Modifier.fillMaxSize().pointerInput(traffic, clat, clon) {
            detectTapGestures { tap ->
                val px = projector(size.width.toFloat(), size.height.toFloat(), clat, clon)
                traffic.minByOrNull { ac ->
                    val p = px(ac.lat, ac.lon)
                    (p - tap).getDistance()
                }?.let { nearest ->
                    val p = px(nearest.lat, nearest.lon)
                    if ((p - tap).getDistance() < 70f) onSelect(nearest)
                }
            }
        }
    ) {
        val px = projector(size.width, size.height, clat, clon)
        val c = Offset(size.width / 2f, size.height / 2f)
        val nmToPx = (minOf(size.width, size.height) * 0.45f) / 40f

        // Anéis da CTR (8 NM), da TMA (40 NM) e um intermediário de 20 NM.
        drawCircle(Line, radius = 8f * nmToPx, center = c, style = Stroke(1f))
        drawCircle(Color(0xFF16202F), radius = 20f * nmToPx, center = c, style = Stroke(1f))
        drawCircle(Color(0xFF1D2C40), radius = 40f * nmToPx, center = c, style = Stroke(1f))
        drawLine(Color(0xFF131C29), Offset(0f, c.y), Offset(size.width, c.y), 1f)
        drawLine(Color(0xFF131C29), Offset(c.x, 0f), Offset(c.x, size.height), 1f)

        traffic.forEach { ac ->
            val p = px(ac.lat, ac.lon)
            if (p.x < -40 || p.y < -40 || p.x > size.width + 40 || p.y > size.height + 40) return@forEach
            val on = ac.hex == state.selected?.hex
            translate(p.x, p.y) {
                rotate(ac.trackDeg.toFloat(), Offset.Zero) {
                    drawPath(trianglePath(), if (on) Accent else Info)
                }
            }
            drawContext.canvas.nativeCanvas.apply {
                val paint = android.graphics.Paint().apply {
                    isAntiAlias = true
                    textSize = 26f
                    typeface = android.graphics.Typeface.MONOSPACE
                    color = (if (on) Accent else Dim).toArgb()
                }
                drawText(ac.callsign.ifEmpty { ac.hex.uppercase() }, p.x + 18f, p.y - 2f, paint)
                paint.textSize = 22f
                paint.color = (if (on) Soft else Color(0xFF3C4E60)).toArgb()
                val tag = if (ac.onGround) "SOLO"
                else "FL" + ((ac.altFt ?: 0) / 100).toString().padStart(3, '0')
                drawText(tag, p.x + 18f, p.y + 22f, paint)
            }
        }

        // Centro do radar.
        drawCircle(Color(0xFF44546B), radius = 4f, center = c)
    }
}

private fun DrawScope.trianglePath(): Path = Path().apply {
    val s = 7f * density
    moveTo(0f, -s)
    lineTo(s * 0.66f, s * 0.57f)
    lineTo(0f, s * 0.23f)
    lineTo(-s * 0.66f, s * 0.57f)
    close()
}

/** Projeção equirretangular simples: boa o bastante num raio de 40 NM. */
private fun projector(w: Float, h: Float, clat: Double, clon: Double): (Double, Double) -> Offset {
    val nmToPx = (minOf(w, h) * 0.45f) / 40f
    val lonNm = 60.0 * cos(Math.toRadians(clat))
    return { lat, lon ->
        Offset(
            w / 2f + ((lon - clon) * lonNm * nmToPx).toFloat(),
            h / 2f - ((lat - clat) * 60.0 * nmToPx).toFloat()
        )
    }
}

@Composable
private fun TuningCard(state: UiState, onToggleAudio: () -> Unit) {
    val ac = state.selected
    val t = state.tuning

    Column(
        Modifier.fillMaxWidth().background(Panel).padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(10.dp)
    ) {
        if (ac == null) {
            Text("Toque num tráfego", color = Soft, fontSize = 15.sp)
            Text(
                if (state.freqsReady) "Frequências carregadas e prontas."
                else state.status,
                color = Dim, fontSize = 12.sp, fontFamily = FontFamily.Monospace
            )
            return@Column
        }

        Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.Top) {
            Column(Modifier.weight(1f)) {
                Text(
                    "${ac.callsign.ifEmpty { ac.hex.uppercase() }}  ${ac.type}",
                    color = Bright, fontSize = 17.sp, fontWeight = FontWeight.SemiBold,
                    fontFamily = FontFamily.Monospace
                )
                Text(
                    buildString {
                        append(if (ac.onGround) "no solo" else "${ac.altFt ?: 0} ft")
                        append(" · ${ac.groundSpeedKt.roundToInt()} kt")
                        if (ac.verticalRateFpm != 0) append(" · ${ac.verticalRateFpm} ft/min")
                    },
                    color = Dim, fontSize = 11.sp, fontFamily = FontFamily.Monospace
                )
            }
            t?.let {
                val (txt, col) = when (it.confidence) {
                    Confidence.HIGH -> "confiança alta" to Ok
                    Confidence.MEDIUM -> "handoff provável" to Warn
                    Confidence.LOW -> "não mapeado" to Dim
                }
                Text(txt, color = col, fontSize = 10.sp, fontFamily = FontFamily.Monospace)
            }
        }

        Row(
            Modifier.fillMaxWidth()
                .background(Color(0xFF101826), RoundedCornerShape(6.dp))
                .padding(12.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            Column(Modifier.weight(1f)) {
                Text(
                    t?.frequencyMhz ?: "———.———",
                    color = Accent, fontSize = 26.sp, fontFamily = FontFamily.Monospace
                )
                Text(
                    t?.facilityName ?: "aguardando",
                    color = Soft, fontSize = 11.sp, fontFamily = FontFamily.Monospace
                )
                t?.let {
                    Text(it.reasoning, color = Dim, fontSize = 10.sp, fontFamily = FontFamily.Monospace)
                }
            }
            val hasStream = state.station != null
            Box(
                Modifier.size(46.dp)
                    .background(if (hasStream) Accent else Color(0xFF243142), CircleShape)
                    .pointerInput(hasStream) { detectTapGestures { if (hasStream) onToggleAudio() } },
                contentAlignment = Alignment.Center
            ) {
                Text(
                    when {
                        !hasStream -> "—"
                        state.audio == AtcPlayer.State.PLAYING -> "■"
                        state.audio == AtcPlayer.State.BUFFERING -> "…"
                        state.audio == AtcPlayer.State.ERROR -> "!"
                        else -> "▶"
                    },
                    color = if (hasStream) Color(0xFF1A1004) else Dim,
                    fontSize = 17.sp, fontWeight = FontWeight.Bold
                )
            }
        }

        Text(
            state.station?.let { "Escuta: ${it.name}" }
                ?: "Nenhuma escuta pública para esta frequência. A frequência está certa; o áudio é que não existe aqui.",
            color = if (state.station != null) Soft else Dim,
            fontSize = 11.sp, fontFamily = FontFamily.Monospace
        )
    }
}

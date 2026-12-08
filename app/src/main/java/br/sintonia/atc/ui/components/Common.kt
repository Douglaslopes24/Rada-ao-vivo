package br.sintonia.atc.ui.components

import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.RowScope
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.drawscope.rotate
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import br.sintonia.atc.data.Facility
import br.sintonia.atc.ui.theme.Mono
import br.sintonia.atc.ui.theme.Sky
import java.text.NumberFormat
import java.util.Locale
import kotlin.math.abs
import kotlin.math.roundToInt

object Fmt {
    private val br = Locale("pt", "BR")
    private val nf = NumberFormat.getIntegerInstance(br)

    fun int(n: Int) = nf.format(n)
    fun altitude(ft: Int?, ground: Boolean) = when {
        ground -> "Solo"
        ft == null -> "—"
        ft >= 18_000 -> "FL${ft / 100}"
        else -> "${nf.format(ft)} ft"
    }
    fun altitudeMeters(ft: Int?) = ft?.let { "${nf.format((it * 0.3048).roundToInt())} m" } ?: ""
    fun speed(kt: Double) = "${kt.roundToInt()} kt"
    fun speedKmh(kt: Double) = "${nf.format((kt * 1.852).roundToInt())} km/h"
    fun km(nm: Double) = "${nf.format((nm * 1.852).roundToInt())} km"
    fun vs(fpm: Int) = when {
        abs(fpm) < 100 -> "nivelado"
        fpm > 0 -> "▲ ${nf.format(fpm)} fpm"
        else -> "▼ ${nf.format(-fpm)} fpm"
    }
    fun heading(deg: Double) = "${deg.roundToInt().mod(360).toString().padStart(3, '0')}°"
    fun duration(hours: Double): String {
        val m = (hours * 60).roundToInt()
        return if (m < 60) "$m min" else "${m / 60} h ${(m % 60).toString().padStart(2, '0')}"
    }
    fun ago(ms: Long): String {
        val s = ((System.currentTimeMillis() - ms) / 1000).coerceAtLeast(0)
        return when {
            s < 5 -> "agora"
            s < 60 -> "há $s s"
            else -> "há ${s / 60} min"
        }
    }
    fun mhz(s: String) = s.toDoubleOrNull()?.let { String.format(Locale.US, "%.3f", it) } ?: s
}

@Composable
fun Pill(
    text: String,
    color: Color,
    modifier: Modifier = Modifier,
    filled: Boolean = false,
    icon: ImageVector? = null
) {
    Row(
        modifier
            .clip(RoundedCornerShape(50))
            .background(if (filled) color else color.copy(alpha = 0.14f))
            .border(1.dp, color.copy(alpha = if (filled) 0f else 0.35f), RoundedCornerShape(50))
            .padding(horizontal = 8.dp, vertical = 3.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        if (icon != null) {
            Icon(icon, null, Modifier.size(12.dp), tint = if (filled) Sky.Bg else color)
            Spacer(Modifier.width(4.dp))
        }
        Text(
            text,
            color = if (filled) Sky.Bg else color,
            style = MaterialTheme.typography.labelSmall,
            fontWeight = FontWeight.Bold,
            maxLines = 1
        )
    }
}

@Composable
fun FacilityPill(f: Facility, modifier: Modifier = Modifier) =
    Pill(f.label.uppercase(), Sky.facility(f), modifier)

@Composable
fun SectionTitle(text: String, modifier: Modifier = Modifier, trailing: (@Composable RowScope.() -> Unit)? = null) {
    Row(modifier.fillMaxWidth().padding(top = 18.dp, bottom = 8.dp), verticalAlignment = Alignment.CenterVertically) {
        Text(
            text.uppercase(),
            style = MaterialTheme.typography.labelSmall,
            color = Sky.TextFaint,
            letterSpacing = 1.4.sp,
            modifier = Modifier.weight(1f)
        )
        trailing?.invoke(this)
    }
}

@Composable
fun Card(
    modifier: Modifier = Modifier,
    color: Color = Sky.SurfaceHigh,
    border: Color = Sky.OutlineSoft,
    padding: PaddingValues = PaddingValues(14.dp),
    onClick: (() -> Unit)? = null,
    content: @Composable ColumnScope.() -> Unit
) {
    Surface(
        modifier = modifier.then(if (onClick != null) Modifier.clip(RoundedCornerShape(16.dp)).clickable(onClick = onClick) else Modifier),
        shape = RoundedCornerShape(16.dp),
        color = color,
        border = BorderStroke(1.dp, border)
    ) {
        Column(Modifier.padding(padding), content = content)
    }
}

@Composable
fun StatCell(label: String, value: String, modifier: Modifier = Modifier, sub: String? = null, valueColor: Color = Sky.Text) {
    Column(modifier.padding(vertical = 6.dp)) {
        Text(label.uppercase(), style = MaterialTheme.typography.labelSmall, color = Sky.TextFaint, letterSpacing = 1.sp)
        Spacer(Modifier.height(2.dp))
        Text(
            value,
            fontFamily = Mono,
            fontWeight = FontWeight.SemiBold,
            fontSize = 15.sp,
            color = valueColor,
            maxLines = 1,
            overflow = TextOverflow.Ellipsis
        )
        if (!sub.isNullOrBlank()) Text(sub, style = MaterialTheme.typography.bodySmall, color = Sky.TextDim, maxLines = 1)
    }
}

@Composable
fun RoundIconButton(
    icon: ImageVector,
    contentDescription: String,
    modifier: Modifier = Modifier,
    size: Dp = 44.dp,
    tint: Color = Sky.Text,
    background: Color = Sky.Surface.copy(alpha = 0.94f),
    onClick: () -> Unit
) {
    Box(
        modifier
            .size(size)
            .clip(CircleShape)
            .background(background)
            .border(1.dp, Sky.Outline, CircleShape)
            .clickable(onClick = onClick),
        contentAlignment = Alignment.Center
    ) {
        Icon(icon, contentDescription, tint = tint, modifier = Modifier.size(size * 0.48f))
    }
}

@Composable
fun ActionChip(
    text: String,
    icon: ImageVector,
    modifier: Modifier = Modifier,
    color: Color = Sky.Cyan,
    prominent: Boolean = false,
    onClick: () -> Unit
) {
    Row(
        modifier
            .clip(RoundedCornerShape(12.dp))
            .background(if (prominent) color else color.copy(alpha = 0.12f))
            .border(1.dp, if (prominent) color else color.copy(alpha = 0.3f), RoundedCornerShape(12.dp))
            .clickable(onClick = onClick)
            .padding(horizontal = 12.dp, vertical = 10.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.Center
    ) {
        Icon(icon, null, Modifier.size(18.dp), tint = if (prominent) Sky.Bg else color)
        Spacer(Modifier.width(8.dp))
        Text(
            text,
            color = if (prominent) Sky.Bg else color,
            style = MaterialTheme.typography.labelLarge,
            maxLines = 1,
            overflow = TextOverflow.Ellipsis
        )
    }
}

/** Equalizador animado para "tocando agora". */
@Composable
fun PlayingBars(color: Color = Sky.Green, modifier: Modifier = Modifier.size(18.dp)) {
    val t = rememberInfiniteTransition(label = "bars")
    val a by t.animateFloat(0.25f, 1f, infiniteRepeatable(tween(420), RepeatMode.Reverse), label = "a")
    val b by t.animateFloat(1f, 0.3f, infiniteRepeatable(tween(560), RepeatMode.Reverse), label = "b")
    val c by t.animateFloat(0.45f, 0.95f, infiniteRepeatable(tween(350), RepeatMode.Reverse), label = "c")
    Canvas(modifier) {
        val w = size.width / 5
        listOf(a, b, c).forEachIndexed { i, h ->
            val bh = size.height * h
            drawRoundRect(
                color,
                topLeft = Offset(w * (i * 2), size.height - bh),
                size = Size(w, bh),
                cornerRadius = CornerRadius(w / 2)
            )
        }
    }
}

/** Ícone de torre de controle, desenhado à mão para combinar com o mapa. */
@Composable
fun TowerGlyph(color: Color, modifier: Modifier = Modifier.size(20.dp)) {
    Canvas(modifier) {
        val s = size.minDimension / 16f
        val cab = Path().apply {
            moveTo(2.5f * s, 3.2f * s); lineTo(13.5f * s, 3.2f * s)
            lineTo(11.6f * s, 7.4f * s); lineTo(4.4f * s, 7.4f * s); close()
        }
        drawRect(color, Offset(4.2f * s, 1.4f * s), Size(7.6f * s, 1.2f * s))
        drawPath(cab, color)
        drawRect(color, Offset(6.6f * s, 7.4f * s), Size(2.8f * s, 6f * s))
        drawRect(color, Offset(4.6f * s, 13.2f * s), Size(6.8f * s, 1.5f * s))
    }
}

/** Silhueta de avião, rotacionada pelo rumo. */
@Composable
fun PlaneGlyph(color: Color, headingDeg: Float = 0f, modifier: Modifier = Modifier.size(22.dp)) {
    Canvas(modifier) {
        val s = size.minDimension / 26f
        rotate(headingDeg) {
            val p = Path()
            val pts = PlaneShape.points
            pts.forEachIndexed { i, (x, y) ->
                val px = center.x + x * s
                val py = center.y + y * s
                if (i == 0) p.moveTo(px, py) else p.lineTo(px, py)
            }
            p.close()
            drawPath(p, color)
        }
    }
}

object PlaneShape {
    /** Meia silhueta (lado direito), nariz para cima, espelhada para fechar. */
    private val half = listOf(
        0f to -12f, 1.1f to -11.2f, 1.5f to -9.6f, 1.5f to -3.4f, 11.6f to 2.4f, 11.6f to 4.3f,
        1.5f to 1.4f, 1.2f to 7.4f, 4.6f to 10.1f, 4.6f to 11.6f, 0.5f to 10.8f, 0f to 11.8f
    )
    val points: List<Pair<Float, Float>> = half + half.reversed().drop(1).dropLast(1).map { -it.first to it.second }
}

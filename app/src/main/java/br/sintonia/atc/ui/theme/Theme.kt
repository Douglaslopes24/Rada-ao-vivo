package br.sintonia.atc.ui.theme

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Typography
import androidx.compose.material3.darkColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.sp
import br.sintonia.atc.data.Facility

/** Paleta de radar: fundo quase preto azulado, dados em ciano, alertas em âmbar. */
object Sky {
    val Bg = Color(0xFF070B12)
    val Surface = Color(0xFF0D141F)
    val SurfaceHigh = Color(0xFF131C2A)
    val SurfaceHigher = Color(0xFF1A2536)
    val Outline = Color(0xFF24324A)
    val OutlineSoft = Color(0xFF1B2638)
    val Text = Color(0xFFE8EEF7)
    val TextDim = Color(0xFF8C9AB0)
    val TextFaint = Color(0xFF5D6B82)

    val Cyan = Color(0xFF38D6FF)
    val Amber = Color(0xFFFFB547)
    val Green = Color(0xFF5BE38C)
    val Violet = Color(0xFFA98BFF)
    val Red = Color(0xFFFF5C6C)
    val Blue = Color(0xFF5B8CFF)

    fun facility(f: Facility?): Color = when (f) {
        Facility.GROUND -> Green
        Facility.TOWER -> Amber
        Facility.APPROACH -> Cyan
        Facility.CENTER -> Violet
        else -> TextDim
    }

    /** Cor da trilha pela altitude, como nos rastreadores: laranja baixo, roxo alto. */
    private val altStops = listOf(
        0 to Color(0xFFFF6B3D),
        2_000 to Color(0xFFFFB547),
        6_000 to Color(0xFFE6E04A),
        10_000 to Color(0xFF5BE38C),
        20_000 to Color(0xFF38D6FF),
        30_000 to Color(0xFF5B8CFF),
        40_000 to Color(0xFFC77DFF)
    )

    fun altitude(ft: Int?): Color {
        val a = (ft ?: 0).coerceAtLeast(0)
        for (i in 1 until altStops.size) {
            val (a1, c1) = altStops[i]
            if (a <= a1) {
                val (a0, c0) = altStops[i - 1]
                val t = (a - a0).toFloat() / (a1 - a0)
                return lerp(c0, c1, t)
            }
        }
        return altStops.last().second
    }

    private fun lerp(a: Color, b: Color, t: Float) = Color(
        a.red + (b.red - a.red) * t,
        a.green + (b.green - a.green) * t,
        a.blue + (b.blue - a.blue) * t,
        1f
    )
}

val Mono = FontFamily.Monospace

private val scheme = darkColorScheme(
    primary = Sky.Cyan,
    onPrimary = Sky.Bg,
    primaryContainer = Color(0xFF0E3A4A),
    onPrimaryContainer = Sky.Cyan,
    secondary = Sky.Amber,
    onSecondary = Sky.Bg,
    tertiary = Sky.Green,
    background = Sky.Bg,
    onBackground = Sky.Text,
    surface = Sky.Surface,
    onSurface = Sky.Text,
    surfaceVariant = Sky.SurfaceHigh,
    onSurfaceVariant = Sky.TextDim,
    surfaceContainer = Sky.Surface,
    surfaceContainerHigh = Sky.SurfaceHigh,
    surfaceContainerHighest = Sky.SurfaceHigher,
    surfaceContainerLow = Sky.Surface,
    surfaceContainerLowest = Sky.Bg,
    outline = Sky.Outline,
    outlineVariant = Sky.OutlineSoft,
    error = Sky.Red,
    secondaryContainer = Color(0xFF13293A),
    onSecondaryContainer = Sky.Cyan
)

private val typography = Typography(
    headlineSmall = TextStyle(fontWeight = FontWeight.Bold, fontSize = 24.sp, letterSpacing = 0.sp),
    titleLarge = TextStyle(fontWeight = FontWeight.Bold, fontSize = 20.sp),
    titleMedium = TextStyle(fontWeight = FontWeight.SemiBold, fontSize = 16.sp),
    titleSmall = TextStyle(fontWeight = FontWeight.SemiBold, fontSize = 14.sp),
    bodyLarge = TextStyle(fontSize = 15.sp, lineHeight = 21.sp),
    bodyMedium = TextStyle(fontSize = 14.sp, lineHeight = 19.sp),
    bodySmall = TextStyle(fontSize = 12.sp, lineHeight = 16.sp),
    labelLarge = TextStyle(fontWeight = FontWeight.SemiBold, fontSize = 14.sp),
    labelMedium = TextStyle(fontWeight = FontWeight.Medium, fontSize = 12.sp, letterSpacing = 0.3.sp),
    labelSmall = TextStyle(fontWeight = FontWeight.Medium, fontSize = 10.5.sp, letterSpacing = 0.6.sp)
)

@Composable
fun SintoniaTheme(content: @Composable () -> Unit) {
    MaterialTheme(colorScheme = scheme, typography = typography, content = content)
}

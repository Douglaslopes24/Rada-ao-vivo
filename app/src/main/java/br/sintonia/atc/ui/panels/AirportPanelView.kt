package br.sintonia.atc.ui.panels

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.OpenInNew
import androidx.compose.material.icons.filled.Add
import androidx.compose.material.icons.filled.Close
import androidx.compose.material.icons.filled.Delete
import androidx.compose.material.icons.filled.Headphones
import androidx.compose.material.icons.filled.LiveTv
import androidx.compose.material.icons.filled.Star
import androidx.compose.material.icons.filled.StarBorder
import androidx.compose.material.icons.filled.ZoomIn
import androidx.compose.material.icons.filled.Stop
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import br.sintonia.atc.AirportPanel
import br.sintonia.atc.audio.AtcPlayer
import br.sintonia.atc.data.AirportFrequency
import br.sintonia.atc.data.AudioLinks
import br.sintonia.atc.ui.components.ActionChip
import br.sintonia.atc.ui.components.Card
import br.sintonia.atc.ui.components.Fmt
import br.sintonia.atc.ui.components.Pill
import br.sintonia.atc.ui.components.PlayingBars
import br.sintonia.atc.ui.components.SectionTitle
import br.sintonia.atc.ui.components.TowerGlyph
import br.sintonia.atc.ui.theme.Mono
import br.sintonia.atc.ui.theme.Sky
import java.util.Locale

fun freqColor(type: String): Color = when (type) {
    "GND", "CLD", "DEL" -> Sky.Green
    "TWR", "CTAF", "AFIS", "A/G", "RDO", "UNIC" -> Sky.Amber
    "APP", "DEP", "A/D", "ARR" -> Sky.Cyan
    "CNTR", "ACC", "CTR" -> Sky.Violet
    "ATIS", "AWOS", "ASOS" -> Sky.Blue
    else -> Sky.TextDim
}

fun freqLabel(type: String): String = when (type) {
    "GND" -> "Solo"
    "TWR" -> "Torre"
    "APP" -> "Aproximação"
    "DEP" -> "Saída"
    "A/D" -> "Aprox./Saída"
    "ARR" -> "Chegada"
    "ATIS" -> "ATIS"
    "CLD", "DEL" -> "Autorização"
    "CNTR", "ACC", "CTR" -> "Centro"
    "CTAF" -> "Tráfego local"
    "AFIS" -> "Info. de voo"
    "UNIC" -> "Unicom"
    "AWOS", "ASOS" -> "Meteorologia"
    "RDO" -> "Rádio"
    else -> type
}

@Composable
fun AirportPanelView(
    panel: AirportPanel,
    audio: AudioActions,
    onClose: () -> Unit,
    onFavorite: () -> Unit,
    onZoom: () -> Unit,
    onRemoveStream: (String) -> Unit,
    modifier: Modifier = Modifier
) {
    val a = panel.airport
    SheetContainer(modifier) {
        Column(Modifier.heightIn(max = 560.dp)) {
            Box(Modifier.fillMaxWidth().padding(top = 8.dp, bottom = 2.dp), contentAlignment = Alignment.Center) {
                Box(Modifier.width(40.dp).height(4.dp).clip(CircleShape).background(Sky.Outline))
            }
            Column(Modifier.verticalScroll(rememberScrollState()).padding(horizontal = 18.dp).padding(bottom = 16.dp)) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Box(
                        Modifier.size(46.dp).clip(RoundedCornerShape(14.dp)).background(Sky.SurfaceHigher),
                        contentAlignment = Alignment.Center
                    ) { TowerGlyph(if (a.hasTower) Sky.Cyan else Sky.TextDim, Modifier.size(26.dp)) }
                    Spacer(Modifier.width(12.dp))
                    Column(Modifier.weight(1f)) {
                        Text(a.codes, fontFamily = Mono, fontWeight = FontWeight.Bold, fontSize = 20.sp, color = Sky.Text)
                        Text(a.name, style = MaterialTheme.typography.bodyMedium, color = Sky.TextDim, maxLines = 2, overflow = TextOverflow.Ellipsis)
                    }
                    Box(
                        Modifier.size(36.dp).clip(CircleShape).clickable(onClick = onFavorite),
                        contentAlignment = Alignment.Center
                    ) {
                        Icon(
                            if (panel.favorite) Icons.Filled.Star else Icons.Filled.StarBorder,
                            "Favorito",
                            tint = if (panel.favorite) Sky.Amber else Sky.TextDim
                        )
                    }
                    Box(
                        Modifier.size(36.dp).clip(CircleShape).background(Sky.SurfaceHigher).clickable(onClick = onClose),
                        contentAlignment = Alignment.Center
                    ) { Icon(Icons.Filled.Close, "Fechar", tint = Sky.TextDim, modifier = Modifier.size(20.dp)) }
                }
                Spacer(Modifier.height(10.dp))
                Row(Modifier.horizontalScroll(rememberScrollState()), horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    if (a.hasTower) Pill("TORRE DE CONTROLE", Sky.Cyan) else Pill("SEM TORRE", Sky.TextDim)
                    Pill(a.type.label.uppercase(), Sky.TextDim)
                    listOf(a.municipality, a.country).filter { it.isNotBlank() }.joinToString(", ").takeIf { it.isNotBlank() }
                        ?.let { Pill(it.uppercase(), Sky.TextDim) }
                    Pill("ELEV ${Fmt.int(a.elevationFt)} FT", Sky.TextDim)
                    Pill("${panel.trafficNearby} TRÁFEGOS EM 40 NM", Sky.Amber)
                }

                SectionTitle("Ouvir")
                val playing = audio.audio.now
                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    panel.streams.forEach { s ->
                        StreamRow(s.name, "Minha escuta", playing?.url == s.url && audio.audio.state != AtcPlayer.State.IDLE,
                            audio.audio.state, onPlay = { audio.play(s.url, s.name, a.ident) }, onDelete = { onRemoveStream(s.id) })
                    }
                    panel.stations.forEach { s ->
                        StreamRow(s.name, "Radio Browser · ${s.country}", playing?.url == s.streamUrl && audio.audio.state != AtcPlayer.State.IDLE,
                            audio.audio.state, onPlay = { audio.play(s.streamUrl, s.name, a.ident) }, onDelete = null)
                    }
                }
                Row(Modifier.padding(top = if (panel.streams.isEmpty() && panel.stations.isEmpty()) 0.dp else 8.dp).horizontalScroll(rememberScrollState()), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    ActionChip("YouTube ao vivo", Icons.Filled.LiveTv, color = Sky.Red, prominent = panel.streams.isEmpty() && panel.stations.isEmpty()) {
                        audio.youtube(AudioLinks.youTubeQuery(a))
                    }
                    ActionChip("LiveATC", Icons.AutoMirrored.Filled.OpenInNew, color = Sky.Cyan) { audio.openUrl(AudioLinks.liveAtc(a)) }
                    ActionChip("Adicionar escuta", Icons.Filled.Add, color = Sky.TextDim) { audio.addStream(a) }
                }

                SectionTitle("Frequências") {
                    Text("${panel.frequencies.size}", style = MaterialTheme.typography.labelSmall, color = Sky.TextFaint)
                }
                if (panel.frequencies.isEmpty()) {
                    Text("Sem frequências publicadas no OurAirports.", color = Sky.TextDim, style = MaterialTheme.typography.bodyMedium)
                } else {
                    Card(padding = PaddingValues(vertical = 4.dp)) {
                        panel.frequencies.forEachIndexed { i, f ->
                            FrequencyRow(f)
                            if (i < panel.frequencies.lastIndex) Box(Modifier.fillMaxWidth().padding(horizontal = 14.dp).height(1.dp).background(Sky.OutlineSoft))
                        }
                    }
                }

                if (panel.runways.isNotEmpty()) {
                    SectionTitle("Pistas")
                    Card(padding = PaddingValues(vertical = 4.dp)) {
                        panel.runways.forEach { r ->
                            Row(Modifier.fillMaxWidth().padding(horizontal = 14.dp, vertical = 10.dp), verticalAlignment = Alignment.CenterVertically) {
                                Text(
                                    "${r.leIdent}/${r.heIdent}",
                                    fontFamily = Mono, fontWeight = FontWeight.Bold, color = Sky.Text,
                                    modifier = Modifier.widthIn(min = 84.dp)
                                )
                                Text(
                                    "${Fmt.int((r.lengthFt * 0.3048).toInt())} m",
                                    fontFamily = Mono, color = Sky.TextDim, modifier = Modifier.weight(1f)
                                )
                                Text(surface(r.surface), style = MaterialTheme.typography.bodySmall, color = Sky.TextFaint)
                            }
                        }
                    }
                }

                Row(Modifier.padding(top = 14.dp), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    ActionChip("Aproximar no mapa", Icons.Filled.ZoomIn, Modifier.weight(1f), color = Sky.Cyan, onClick = onZoom)
                    ActionChip("Mais no OurAirports", Icons.AutoMirrored.Filled.OpenInNew, Modifier.weight(1f), color = Sky.TextDim) {
                        audio.openUrl(AudioLinks.ourAirports(a))
                    }
                }
                Text(
                    String.format(Locale.US, "%.4f, %.4f · dados OurAirports (domínio público)", a.lat, a.lon),
                    style = MaterialTheme.typography.bodySmall, color = Sky.TextFaint, modifier = Modifier.padding(top = 12.dp)
                )
            }
        }
    }
}

@Composable
private fun FrequencyRow(f: AirportFrequency) {
    val c = freqColor(f.type)
    Row(Modifier.fillMaxWidth().padding(horizontal = 14.dp, vertical = 9.dp), verticalAlignment = Alignment.CenterVertically) {
        Box(
            Modifier.widthIn(min = 52.dp).clip(RoundedCornerShape(6.dp)).background(c.copy(alpha = 0.14f))
                .border(1.dp, c.copy(alpha = 0.35f), RoundedCornerShape(6.dp)).padding(horizontal = 6.dp, vertical = 2.dp),
            contentAlignment = Alignment.Center
        ) { Text(f.type, color = c, style = MaterialTheme.typography.labelSmall, fontWeight = FontWeight.Bold) }
        Spacer(Modifier.width(12.dp))
        Column(Modifier.weight(1f)) {
            Text(freqLabel(f.type), color = Sky.Text, style = MaterialTheme.typography.bodyMedium)
            if (f.description.isNotBlank() && !f.description.equals(f.type, true)) {
                Text(f.description, color = Sky.TextFaint, style = MaterialTheme.typography.bodySmall, maxLines = 1, overflow = TextOverflow.Ellipsis)
            }
        }
        Text(Fmt.mhz(f.mhz), fontFamily = Mono, fontWeight = FontWeight.SemiBold, fontSize = 16.sp, color = c)
    }
}

@Composable
fun StreamRow(
    name: String,
    source: String,
    on: Boolean,
    state: AtcPlayer.State,
    onPlay: () -> Unit,
    onDelete: (() -> Unit)?
) {
    Row(
        Modifier.fillMaxWidth().clip(RoundedCornerShape(14.dp))
            .background(if (on) Sky.Green.copy(alpha = 0.10f) else Sky.SurfaceHigh)
            .border(1.dp, if (on) Sky.Green.copy(alpha = 0.4f) else Sky.OutlineSoft, RoundedCornerShape(14.dp))
            .clickable(onClick = onPlay)
            .padding(horizontal = 12.dp, vertical = 10.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        Box(Modifier.size(36.dp).clip(CircleShape).background(if (on) Sky.Green else Sky.SurfaceHigher), contentAlignment = Alignment.Center) {
            Icon(if (on) Icons.Filled.Stop else Icons.Filled.Headphones, null, tint = if (on) Sky.Bg else Sky.Green, modifier = Modifier.size(18.dp))
        }
        Spacer(Modifier.width(12.dp))
        Column(Modifier.weight(1f)) {
            Text(name, color = Sky.Text, style = MaterialTheme.typography.titleSmall, maxLines = 1, overflow = TextOverflow.Ellipsis)
            Text(
                if (on) when (state) {
                    AtcPlayer.State.BUFFERING -> "Conectando…"
                    AtcPlayer.State.ERROR -> "Stream fora do ar"
                    else -> "Ao vivo"
                } else source,
                color = if (on && state == AtcPlayer.State.ERROR) Sky.Red else Sky.TextDim,
                style = MaterialTheme.typography.bodySmall
            )
        }
        if (on && state == AtcPlayer.State.PLAYING) PlayingBars(Sky.Green, Modifier.size(16.dp))
        if (onDelete != null) {
            Box(Modifier.size(32.dp).clip(CircleShape).clickable(onClick = onDelete), contentAlignment = Alignment.Center) {
                Icon(Icons.Filled.Delete, "Remover", tint = Sky.TextFaint, modifier = Modifier.size(18.dp))
            }
        }
    }
}

private fun surface(s: String): String {
    val u = s.uppercase()
    return when {
        u.startsWith("ASP") || u.contains("ASPH") -> "asfalto"
        u.startsWith("CON") -> "concreto"
        u.startsWith("GRS") || u.startsWith("GRASS") || u == "TURF" -> "grama"
        u.startsWith("GRV") || u.startsWith("GRAVEL") -> "cascalho"
        u.startsWith("DIRT") || u == "TERRA" -> "terra"
        u.startsWith("WATER") -> "água"
        u.isBlank() -> ""
        else -> s.lowercase()
    }
}

package br.sintonia.atc.ui.panels

import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.animateContentSize
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.OpenInNew
import androidx.compose.material.icons.filled.Close
import androidx.compose.material.icons.filled.GpsFixed
import androidx.compose.material.icons.filled.Headphones
import androidx.compose.material.icons.filled.KeyboardArrowDown
import androidx.compose.material.icons.filled.KeyboardArrowUp
import androidx.compose.material.icons.filled.LiveTv
import androidx.compose.material.icons.filled.Radio
import androidx.compose.material.icons.filled.Stop
import androidx.compose.material.icons.filled.Warning
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.PathEffect
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import br.sintonia.atc.FlightPanel
import br.sintonia.atc.audio.AtcPlayer
import br.sintonia.atc.data.Aircraft
import br.sintonia.atc.data.Airport
import br.sintonia.atc.data.AudioLinks
import br.sintonia.atc.data.Confidence
import br.sintonia.atc.data.Geo
import br.sintonia.atc.data.RouteAirport
import br.sintonia.atc.ui.components.ActionChip
import br.sintonia.atc.ui.components.Card
import br.sintonia.atc.ui.components.FacilityPill
import br.sintonia.atc.ui.components.Fmt
import br.sintonia.atc.ui.components.Pill
import br.sintonia.atc.ui.components.PlaneGlyph
import br.sintonia.atc.ui.components.PlayingBars
import br.sintonia.atc.ui.components.SectionTitle
import br.sintonia.atc.ui.components.StatCell
import br.sintonia.atc.ui.theme.Mono
import br.sintonia.atc.ui.theme.Sky
import coil.compose.AsyncImage
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

data class AudioActions(
    val audio: br.sintonia.atc.AudioUi,
    val play: (url: String, title: String, subtitle: String) -> Unit,
    val stop: () -> Unit,
    val youtube: (String) -> Unit,
    val openUrl: (String) -> Unit,
    val addStream: (Airport?) -> Unit
)

@Composable
fun SheetContainer(modifier: Modifier = Modifier, content: @Composable () -> Unit) {
    Box(
        modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(topStart = 24.dp, topEnd = 24.dp))
            .background(Sky.Surface)
            .border(1.dp, Sky.Outline, RoundedCornerShape(topStart = 24.dp, topEnd = 24.dp))
    ) { content() }
}

@Composable
fun FlightPanelView(
    panel: FlightPanel,
    follow: Boolean,
    audio: AudioActions,
    onClose: () -> Unit,
    onFollow: () -> Unit,
    onOpenAirport: (String) -> Unit,
    modifier: Modifier = Modifier,
    startExpanded: Boolean = false
) {
    var expanded by rememberSaveable(panel.aircraft.hex) { mutableStateOf(startExpanded) }
    val ac = panel.aircraft
    val route = panel.route
    SheetContainer(modifier) {
        Column(
            Modifier
                .animateContentSize()
                .heightIn(max = if (expanded) 640.dp else 440.dp)
        ) {
            // alça
            Box(
                Modifier.fillMaxWidth().clickable { expanded = !expanded }.padding(top = 8.dp, bottom = 2.dp),
                contentAlignment = Alignment.Center
            ) {
                Box(Modifier.width(40.dp).height(4.dp).clip(CircleShape).background(Sky.Outline))
            }
            Column(Modifier.verticalScroll(rememberScrollState()).padding(horizontal = 18.dp).padding(bottom = 14.dp)) {
                Header(panel, onClose)
                if (ac.isEmergency) EmergencyBanner(ac)
                if (panel.lost) {
                    Spacer(Modifier.height(8.dp))
                    Pill("SEM SINAL AGORA · ÚLTIMA POSIÇÃO ${Fmt.ago(ac.fetchedAt).uppercase()}", Sky.Amber)
                }
                Spacer(Modifier.height(12.dp))
                RouteBlock(ac, route, panel.routeLoaded, onOpenAirport)
                Spacer(Modifier.height(10.dp))
                // Frequência e áudio logo depois da rota: é o que cabe no painel fechado.
                AtcCard(panel, audio)
                Spacer(Modifier.height(10.dp))
                QuickStats(ac)

                Row(Modifier.fillMaxWidth().padding(top = 12.dp), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    ActionChip(
                        if (follow) "Seguindo" else "Seguir",
                        Icons.Filled.GpsFixed,
                        Modifier.weight(1f),
                        color = Sky.Cyan,
                        prominent = follow,
                        onClick = onFollow
                    )
                    ActionChip(
                        if (expanded) "Menos" else "Mais detalhes",
                        if (expanded) Icons.Filled.KeyboardArrowDown else Icons.Filled.KeyboardArrowUp,
                        Modifier.weight(1f),
                        color = Sky.TextDim
                    ) { expanded = !expanded }
                }

                AnimatedVisibility(expanded) {
                    Column {
                        Details(panel)
                    }
                }
            }
        }
    }
}

@Composable
private fun Header(panel: FlightPanel, onClose: () -> Unit) {
    val ac = panel.aircraft
    Row(verticalAlignment = Alignment.CenterVertically) {
        Box(
            Modifier.size(46.dp).clip(RoundedCornerShape(14.dp)).background(Sky.SurfaceHigher),
            contentAlignment = Alignment.Center
        ) {
            PlaneGlyph(Sky.facility(panel.tuning?.facility), ac.trackDeg.toFloat(), Modifier.size(30.dp))
        }
        Spacer(Modifier.width(12.dp))
        Column(Modifier.weight(1f)) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Text(
                    ac.label,
                    fontFamily = Mono,
                    fontWeight = FontWeight.Bold,
                    fontSize = 22.sp,
                    color = Sky.Text
                )
                panel.route?.flightNumber?.takeIf { it.isNotBlank() && it != ac.callsign }?.let {
                    Spacer(Modifier.width(8.dp))
                    Pill(it, Sky.TextDim)
                }
            }
            val airline = panel.route?.airline?.takeIf { it.isNotBlank() } ?: ac.operator.takeIf { it.isNotBlank() }
            val model = panel.details?.model?.takeIf { it.isNotBlank() } ?: ac.typeDesc.ifBlank { ac.type }
            Text(
                listOfNotNull(airline, model.takeIf { it.isNotBlank() }).joinToString(" · ").ifBlank { "Aeronave ${ac.hex.uppercase()}" },
                style = MaterialTheme.typography.bodyMedium,
                color = Sky.TextDim,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis
            )
        }
        Box(
            Modifier.size(36.dp).clip(CircleShape).background(Sky.SurfaceHigher).clickable(onClick = onClose),
            contentAlignment = Alignment.Center
        ) { Icon(Icons.Filled.Close, "Fechar", tint = Sky.TextDim, modifier = Modifier.size(20.dp)) }
    }
}

@Composable
private fun EmergencyBanner(ac: Aircraft) {
    val what = when (ac.squawk) {
        "7700" -> "EMERGÊNCIA GERAL (7700)"
        "7600" -> "FALHA DE RÁDIO (7600)"
        "7500" -> "INTERFERÊNCIA ILÍCITA (7500)"
        else -> "EMERGÊNCIA: ${ac.emergency.uppercase()}"
    }
    Row(
        Modifier.padding(top = 10.dp).fillMaxWidth().clip(RoundedCornerShape(12.dp))
            .background(Sky.Red.copy(alpha = 0.15f)).border(1.dp, Sky.Red.copy(alpha = 0.5f), RoundedCornerShape(12.dp))
            .padding(10.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        Icon(Icons.Filled.Warning, null, tint = Sky.Red, modifier = Modifier.size(18.dp))
        Spacer(Modifier.width(8.dp))
        Text(what, color = Sky.Red, style = MaterialTheme.typography.labelLarge)
    }
}

@Composable
private fun RouteBlock(ac: Aircraft, route: br.sintonia.atc.data.FlightRoute?, loaded: Boolean, onOpenAirport: (String) -> Unit) {
    val o = route?.origin
    val d = route?.destination
    Card(padding = androidx.compose.foundation.layout.PaddingValues(14.dp)) {
        if (o == null && d == null) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Text(
                    if (!loaded) "Buscando rota…" else if (ac.callsign.isBlank()) "Sem indicativo: rota desconhecida"
                    else "Rota não cadastrada para ${ac.callsign}",
                    style = MaterialTheme.typography.bodyMedium,
                    color = Sky.TextDim
                )
            }
            return@Card
        }
        val total = if (o != null && d != null) Geo.distanceNm(o.lat, o.lon, d.lat, d.lon) else null
        val flown = o?.let { Geo.distanceNm(it.lat, it.lon, ac.lat, ac.lon) }
        val left = d?.let { Geo.distanceNm(ac.lat, ac.lon, it.lat, it.lon) }
        val frac = if (flown != null && left != null && flown + left > 0) (flown / (flown + left)).toFloat() else 0.5f

        Row(verticalAlignment = Alignment.CenterVertically) {
            Endpoint(o, Alignment.Start, Modifier.weight(1f), onOpenAirport)
            Box(Modifier.weight(1.1f).height(28.dp), contentAlignment = Alignment.Center) {
                ProgressLine(frac, ac.trackDeg.toFloat())
            }
            Endpoint(d, Alignment.End, Modifier.weight(1f), onOpenAirport)
        }
        Spacer(Modifier.height(10.dp))
        val eta = if (left != null && ac.groundSpeedKt > 60 && !ac.onGround) {
            val h = left / ac.groundSpeedKt
            val t = SimpleDateFormat("HH:mm", Locale("pt", "BR")).format(Date(System.currentTimeMillis() + (h * 3600_000).toLong()))
            "chega ~$t (${Fmt.duration(h)})"
        } else null
        Text(
            listOfNotNull(
                flown?.let { "${Fmt.km(it)} voados" },
                left?.let { "faltam ${Fmt.km(it)}" },
                eta
            ).joinToString(" · ") + (total?.let { "" } ?: ""),
            style = MaterialTheme.typography.bodySmall,
            color = Sky.TextDim,
            textAlign = TextAlign.Center,
            modifier = Modifier.fillMaxWidth()
        )
    }
}

@Composable
private fun Endpoint(a: RouteAirport?, align: Alignment.Horizontal, modifier: Modifier, onOpen: (String) -> Unit) {
    Column(
        modifier.then(if (a != null) Modifier.clip(RoundedCornerShape(8.dp)).clickable { onOpen(a.icao) } else Modifier),
        horizontalAlignment = align
    ) {
        Text(a?.code ?: "———", fontFamily = Mono, fontWeight = FontWeight.Bold, fontSize = 24.sp, color = Sky.Text)
        Text(
            a?.city?.ifBlank { a.name } ?: "desconhecido",
            style = MaterialTheme.typography.bodySmall,
            color = Sky.TextDim,
            maxLines = 1,
            overflow = TextOverflow.Ellipsis
        )
        if (a != null && a.icao.isNotBlank() && a.icao != a.code) {
            Text(a.icao, style = MaterialTheme.typography.labelSmall, color = Sky.TextFaint)
        }
    }
}

@Composable
private fun ProgressLine(frac: Float, heading: Float) {
    Box(Modifier.fillMaxWidth(), contentAlignment = Alignment.CenterStart) {
        Canvas(Modifier.fillMaxWidth().height(28.dp)) {
            val y = size.height / 2
            val x = size.width * frac.coerceIn(0.04f, 0.96f)
            drawLine(
                Sky.Outline, Offset(0f, y), Offset(size.width, y), 3.dp.toPx(),
                cap = StrokeCap.Round,
                pathEffect = PathEffect.dashPathEffect(floatArrayOf(8f, 8f))
            )
            drawLine(
                Brush.horizontalGradient(listOf(Sky.Green, Sky.Cyan)), Offset(0f, y), Offset(x, y), 3.dp.toPx(),
                cap = StrokeCap.Round
            )
            drawCircle(Sky.Green, 4.dp.toPx(), Offset(0f, y))
            drawCircle(Sky.Amber, 4.dp.toPx(), Offset(size.width, y))
        }
        Row(Modifier.fillMaxWidth()) {
            Spacer(Modifier.weight(frac.coerceIn(0.04f, 0.96f)))
            PlaneGlyph(Sky.Text, 90f, Modifier.size(22.dp))
            Spacer(Modifier.weight(1f - frac.coerceIn(0.04f, 0.96f)))
        }
    }
}

@Composable
private fun QuickStats(ac: Aircraft) {
    Card(padding = androidx.compose.foundation.layout.PaddingValues(horizontal = 14.dp, vertical = 8.dp)) {
        Row {
            StatCell("Altitude", Fmt.altitude(ac.altFt, ac.onGround), Modifier.weight(1f), sub = if (ac.onGround) null else Fmt.altitudeMeters(ac.altFt), valueColor = Sky.altitude(ac.altFt))
            StatCell("Velocidade", Fmt.speed(ac.groundSpeedKt), Modifier.weight(1f), sub = Fmt.speedKmh(ac.groundSpeedKt))
            StatCell(
                "Vertical", Fmt.vs(ac.verticalRateFpm), Modifier.weight(1.15f),
                valueColor = when {
                    ac.verticalRateFpm > 300 -> Sky.Green
                    ac.verticalRateFpm < -300 -> Sky.Amber
                    else -> Sky.Text
                }
            )
        }
    }
}

@Composable
private fun AtcCard(panel: FlightPanel, audio: AudioActions) {
    val t = panel.tuning
    val apt = panel.audioAirport
    Card(color = Sky.SurfaceHigh, border = Sky.facility(t?.facility).copy(alpha = 0.35f)) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            Text("PROVÁVEL FREQUÊNCIA AGORA", style = MaterialTheme.typography.labelSmall, color = Sky.TextFaint, letterSpacing = 1.2.sp, modifier = Modifier.weight(1f))
            t?.let { FacilityPill(it.facility) }
        }
        Spacer(Modifier.height(6.dp))
        if (t == null) {
            Text("Calculando com base nos aeroportos próximos…", color = Sky.TextDim, style = MaterialTheme.typography.bodyMedium)
        } else {
            Row(verticalAlignment = Alignment.Bottom) {
                Text(
                    t.frequencyMhz?.let { Fmt.mhz(it) } ?: "———.———",
                    fontFamily = Mono, fontWeight = FontWeight.Bold, fontSize = 28.sp,
                    color = if (t.frequencyMhz != null) Sky.facility(t.facility) else Sky.TextFaint
                )
                Spacer(Modifier.width(6.dp))
                Text("MHz", color = Sky.TextDim, style = MaterialTheme.typography.labelMedium, modifier = Modifier.padding(bottom = 5.dp))
                Spacer(Modifier.weight(1f))
                ConfidenceDots(t.confidence)
            }
            Text(t.facilityName, color = Sky.Text, style = MaterialTheme.typography.titleSmall)
            Text(t.reasoning, color = Sky.TextDim, style = MaterialTheme.typography.bodySmall, fontFamily = Mono)
            t.next?.let { (f, mhz) ->
                Spacer(Modifier.height(6.dp))
                Text(
                    "Próximo provável: ${f.label}${mhz?.let { " · ${Fmt.mhz(it)}" } ?: ""}",
                    color = Sky.TextDim, style = MaterialTheme.typography.bodySmall
                )
            }
        }

        Spacer(Modifier.height(12.dp))
        val playing = audio.audio.now
        val candidates = buildList {
            panel.streams.forEach { add(Triple(it.url, it.name, "Minha escuta")) }
            panel.station?.let { add(Triple(it.streamUrl, it.name, "Radio Browser")) }
        }
        Row(Modifier.horizontalScroll(rememberScrollState()), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            candidates.forEach { (url, name, src) ->
                val isOn = playing?.url == url && audio.audio.state != AtcPlayer.State.IDLE
                ActionChip(
                    if (isOn) "Parar" else name,
                    if (isOn) Icons.Filled.Stop else Icons.Filled.Headphones,
                    color = Sky.Green,
                    prominent = isOn
                ) { audio.play(url, name, src) }
            }
            ActionChip("YouTube ao vivo", Icons.Filled.LiveTv, color = Sky.Red) {
                audio.youtube(AudioLinks.youTubeQuery(apt))
            }
            if (apt != null) {
                ActionChip("LiveATC ${apt.ident}", Icons.AutoMirrored.Filled.OpenInNew, color = Sky.Cyan) {
                    audio.openUrl(AudioLinks.liveAtc(apt))
                }
            }
            ActionChip("Adicionar escuta", Icons.Filled.Radio, color = Sky.TextDim) { audio.addStream(apt) }
        }
        if (playing != null && audio.audio.state == AtcPlayer.State.PLAYING && candidates.any { it.first == playing.url }) {
            Row(Modifier.padding(top = 8.dp), verticalAlignment = Alignment.CenterVertically) {
                PlayingBars(Sky.Green, Modifier.size(14.dp))
                Spacer(Modifier.width(8.dp))
                Text("Ouvindo ${playing.title}", color = Sky.Green, style = MaterialTheme.typography.bodySmall)
            }
        }
    }
}

@Composable
private fun ConfidenceDots(c: Confidence) {
    val n = when (c) { Confidence.HIGH -> 3; Confidence.MEDIUM -> 2; Confidence.LOW -> 1 }
    val color = when (c) { Confidence.HIGH -> Sky.Green; Confidence.MEDIUM -> Sky.Amber; Confidence.LOW -> Sky.Red }
    Column(horizontalAlignment = Alignment.End) {
        Row(horizontalArrangement = Arrangement.spacedBy(3.dp)) {
            repeat(3) { i ->
                Box(Modifier.size(width = 10.dp, height = 6.dp).clip(RoundedCornerShape(2.dp)).background(if (i < n) color else Sky.Outline))
            }
        }
        Text("confiança ${c.label}", style = MaterialTheme.typography.labelSmall, color = Sky.TextFaint)
    }
}

@Composable
private fun Details(panel: FlightPanel) {
    val ac = panel.aircraft
    val d = panel.details
    Column {
        if (d?.photoUrl != null) {
            SectionTitle("Foto")
            Box(Modifier.fillMaxWidth().aspectRatio(1.5f).clip(RoundedCornerShape(16.dp)).background(Sky.SurfaceHigh)) {
                AsyncImage(
                    model = d.photoUrl,
                    contentDescription = "Foto da aeronave",
                    contentScale = ContentScale.Crop,
                    modifier = Modifier.fillMaxWidth().aspectRatio(1.5f)
                )
                d.photographer?.let {
                    Text(
                        "© $it · Planespotters.net",
                        color = Color.White,
                        style = MaterialTheme.typography.labelSmall,
                        modifier = Modifier.align(Alignment.BottomStart)
                            .background(Brush.verticalGradient(listOf(Color.Transparent, Color(0xCC000000))))
                            .fillMaxWidth()
                            .padding(10.dp)
                    )
                }
            }
        }
        SectionTitle("Aeronave")
        Card(padding = androidx.compose.foundation.layout.PaddingValues(horizontal = 14.dp, vertical = 8.dp)) {
            Row {
                StatCell("Modelo", ac.type.ifBlank { "—" }, Modifier.weight(1f), sub = d?.model?.takeIf { it.isNotBlank() } ?: ac.typeDesc.takeIf { it.isNotBlank() })
                StatCell("Matrícula", ac.registration.ifBlank { "—" }, Modifier.weight(1f))
            }
            Row {
                StatCell("Hex ICAO", ac.hex.uppercase(), Modifier.weight(1f))
                StatCell("Squawk", ac.squawk.ifBlank { "—" }, Modifier.weight(1f), valueColor = if (ac.isEmergency) Sky.Red else Sky.Text)
            }
            Row {
                StatCell("Rumo", Fmt.heading(ac.trackDeg), Modifier.weight(1f))
                StatCell("Categoria", categoryLabel(ac.category), Modifier.weight(1f))
            }
            if (d != null && (d.owner.isNotBlank() || d.ownerCountry.isNotBlank())) {
                StatCell("Proprietário", d.owner.ifBlank { "—" }, sub = d.ownerCountry)
            }
        }
        SectionTitle("Posição")
        Card(padding = androidx.compose.foundation.layout.PaddingValues(horizontal = 14.dp, vertical = 8.dp)) {
            Row {
                StatCell("Latitude", String.format(Locale.US, "%.4f°", ac.lat), Modifier.weight(1f))
                StatCell("Longitude", String.format(Locale.US, "%.4f°", ac.lon), Modifier.weight(1f))
            }
            Row {
                StatCell("Atualizado", Fmt.ago(ac.fetchedAt), Modifier.weight(1f))
                StatCell(
                    "Trajetória", if (panel.trackFromOpenSky) "OpenSky + local" else "acumulada no app",
                    Modifier.weight(1f), sub = "${panel.track.size} pontos"
                )
            }
        }
        Text(
            "A frequência é deduzida pela posição, altitude e razão de subida — o ADS-B não transmite a frequência em uso. Acerta nos extremos e pode errar nos segundos da troca de órgão.",
            style = MaterialTheme.typography.bodySmall,
            color = Sky.TextFaint,
            modifier = Modifier.padding(top = 14.dp)
        )
    }
}

private fun categoryLabel(c: String) = when (c) {
    "A1" -> "Leve"
    "A2" -> "Pequeno"
    "A3" -> "Médio"
    "A4" -> "Médio (B757)"
    "A5" -> "Pesado"
    "A6" -> "Alta performance"
    "A7" -> "Helicóptero"
    "B1" -> "Planador"
    "B4" -> "Ultraleve"
    "B6" -> "Drone"
    "C1", "C2" -> "Veículo de solo"
    "" -> "—"
    else -> c
}

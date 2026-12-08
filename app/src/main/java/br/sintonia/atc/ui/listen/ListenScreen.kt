package br.sintonia.atc.ui.listen

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.OpenInNew
import androidx.compose.material.icons.filled.Add
import androidx.compose.material.icons.filled.Headphones
import androidx.compose.material.icons.filled.LiveTv
import androidx.compose.material.icons.filled.Stop
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import br.sintonia.atc.UiState
import br.sintonia.atc.audio.AtcPlayer
import br.sintonia.atc.data.Airport
import br.sintonia.atc.data.AudioLinks
import br.sintonia.atc.ui.components.ActionChip
import br.sintonia.atc.ui.components.Card
import br.sintonia.atc.ui.components.Fmt
import br.sintonia.atc.ui.components.PlayingBars
import br.sintonia.atc.ui.components.SectionTitle
import br.sintonia.atc.ui.components.TowerGlyph
import br.sintonia.atc.ui.panels.AudioActions
import br.sintonia.atc.ui.panels.StreamRow
import br.sintonia.atc.ui.theme.Mono
import br.sintonia.atc.ui.theme.Sky

@Composable
fun ListenScreen(
    state: UiState,
    audio: AudioActions,
    airportOf: (String) -> Airport?,
    onOpenAirport: (Airport) -> Unit,
    onRemoveStream: (String) -> Unit,
    modifier: Modifier = Modifier
) {
    LazyColumn(
        modifier.fillMaxSize().background(Sky.Bg).statusBarsPadding(),
        contentPadding = PaddingValues(start = 16.dp, end = 16.dp, top = 10.dp, bottom = 24.dp),
        verticalArrangement = Arrangement.spacedBy(8.dp)
    ) {
        item {
            Text("Ouvir torres", style = MaterialTheme.typography.headlineSmall, color = Sky.Text)
            Text(
                "Escuta ao vivo da fonia aeronáutica: suas escutas, lives do YouTube e o LiveATC.",
                style = MaterialTheme.typography.bodyMedium, color = Sky.TextDim, modifier = Modifier.padding(top = 4.dp)
            )
            Spacer(Modifier.height(14.dp))
            NowPlaying(state, audio)
        }

        item {
            SectionTitle("Lives no YouTube")
            Card(color = Sky.SurfaceHigh, border = Sky.Red.copy(alpha = 0.3f), onClick = { audio.youtube("air traffic control live ATC") }) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Box(Modifier.size(44.dp).clip(RoundedCornerShape(12.dp)).background(Sky.Red.copy(alpha = 0.16f)), contentAlignment = Alignment.Center) {
                        Icon(Icons.Filled.LiveTv, null, tint = Sky.Red)
                    }
                    Spacer(Modifier.width(12.dp))
                    Column(Modifier.weight(1f)) {
                        Text("Torres transmitindo agora", color = Sky.Text, style = MaterialTheme.typography.titleSmall)
                        Text("Busca de lives \"ATC\" no mundo todo, sem chave de API", color = Sky.TextDim, style = MaterialTheme.typography.bodySmall)
                    }
                }
            }
        }

        if (state.nearby.isNotEmpty()) {
            item { SectionTitle("Aeroportos perto") }
            items(state.nearby, key = { "n" + it.first.ident }) { (apt, dist) ->
                NearbyAirport(apt, dist, state.streams.count { it.airportIdent.equals(apt.ident, true) }, audio) { onOpenAirport(apt) }
            }
        }

        item {
            SectionTitle("Minhas escutas") {
                Row(
                    Modifier.clip(RoundedCornerShape(50)).clickable { audio.addStream(null) }.padding(horizontal = 8.dp, vertical = 4.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Icon(Icons.Filled.Add, null, tint = Sky.Cyan, modifier = Modifier.size(16.dp))
                    Spacer(Modifier.width(4.dp))
                    Text("adicionar", color = Sky.Cyan, style = MaterialTheme.typography.labelMedium)
                }
            }
            if (state.streams.isEmpty()) {
                Card {
                    Text("Nenhuma escuta salva", color = Sky.Text, style = MaterialTheme.typography.titleSmall)
                    Text(
                        "Cole o endereço de um stream Icecast, Shoutcast ou HLS (.m3u8) — por exemplo de um receptor RTL-SDR com rtl_airband seu. Ele toca aqui com a tela apagada.",
                        color = Sky.TextDim, style = MaterialTheme.typography.bodySmall, modifier = Modifier.padding(top = 4.dp)
                    )
                }
            }
        }
        items(state.streams, key = { it.id }) { s ->
            val on = state.audio.now?.url == s.url && state.audio.state != AtcPlayer.State.IDLE
            StreamRow(
                s.name,
                listOfNotNull(s.airportIdent.takeIf { it.isNotBlank() }, airportOf(s.airportIdent)?.municipality).joinToString(" · ").ifBlank { "Minha escuta" },
                on, state.audio.state,
                onPlay = { audio.play(s.url, s.name, s.airportIdent.ifBlank { "Minha escuta" }) },
                onDelete = { onRemoveStream(s.id) }
            )
        }

        if (state.catalog.isNotEmpty()) {
            item { SectionTitle("Catálogo aberto (Radio Browser)") }
            items(state.catalog.take(40), key = { "c" + it.streamUrl }) { s ->
                val on = state.audio.now?.url == s.streamUrl && state.audio.state != AtcPlayer.State.IDLE
                StreamRow(s.name, "Radio Browser · ${s.country}", on, state.audio.state, onPlay = { audio.play(s.streamUrl, s.name, "Radio Browser") }, onDelete = null)
            }
        }

        item {
            SectionTitle("Sobre as fontes")
            Card {
                Text(
                    "Não existe API gratuita e aberta de áudio de torre. O LiveATC proíbe tocar seus streams dentro de outros apps, então o app abre o site dele no navegador. O Broadcastify exige chave paga. Lives do YouTube e escutas cadastradas por você tocam aqui dentro.",
                    color = Sky.TextDim, style = MaterialTheme.typography.bodySmall
                )
                Spacer(Modifier.height(8.dp))
                Text(
                    "Ouvir a faixa aeronáutica é liberado no Brasil; gravar e republicar não. O app só toca ao vivo.",
                    color = Sky.TextFaint, style = MaterialTheme.typography.bodySmall
                )
            }
        }
    }
}

@Composable
private fun NowPlaying(state: UiState, audio: AudioActions) {
    val now = state.audio.now
    val st = state.audio.state
    Box(
        Modifier.fillMaxWidth().clip(RoundedCornerShape(20.dp))
            .background(Brush.linearGradient(listOf(Sky.SurfaceHigher, Sky.Surface)))
            .border(1.dp, if (now != null) Sky.Green.copy(alpha = 0.4f) else Sky.OutlineSoft, RoundedCornerShape(20.dp))
            .padding(16.dp)
    ) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            Box(
                Modifier.size(52.dp).clip(CircleShape).background(if (now != null) Sky.Green.copy(alpha = 0.18f) else Sky.SurfaceHigh),
                contentAlignment = Alignment.Center
            ) {
                when {
                    now == null -> Icon(Icons.Filled.Headphones, null, tint = Sky.TextDim)
                    st == AtcPlayer.State.BUFFERING -> CircularProgressIndicator(Modifier.size(24.dp), color = Sky.Green, strokeWidth = 2.dp)
                    st == AtcPlayer.State.PLAYING -> PlayingBars(Sky.Green, Modifier.size(22.dp))
                    else -> Icon(Icons.Filled.Headphones, null, tint = if (st == AtcPlayer.State.ERROR) Sky.Red else Sky.Green)
                }
            }
            Spacer(Modifier.width(14.dp))
            Column(Modifier.weight(1f)) {
                Text(
                    when {
                        now == null -> "NADA TOCANDO"
                        st == AtcPlayer.State.ERROR -> "STREAM FORA DO AR"
                        st == AtcPlayer.State.BUFFERING -> "CONECTANDO…"
                        else -> "AO VIVO"
                    },
                    style = MaterialTheme.typography.labelSmall,
                    color = when { now == null -> Sky.TextFaint; st == AtcPlayer.State.ERROR -> Sky.Red; else -> Sky.Green }
                )
                Text(now?.title ?: "Escolha uma escuta abaixo", color = Sky.Text, style = MaterialTheme.typography.titleMedium, maxLines = 1, overflow = TextOverflow.Ellipsis)
                now?.subtitle?.let { Text(it, color = Sky.TextDim, style = MaterialTheme.typography.bodySmall, maxLines = 1) }
            }
            if (now != null) {
                Box(Modifier.size(44.dp).clip(CircleShape).background(Sky.Green).clickable { audio.stop() }, contentAlignment = Alignment.Center) {
                    Icon(Icons.Filled.Stop, "Parar", tint = Sky.Bg)
                }
            }
        }
    }
}

@Composable
private fun NearbyAirport(apt: Airport, distNm: Double, saved: Int, audio: AudioActions, onOpen: () -> Unit) {
    Card(onClick = onOpen, padding = PaddingValues(12.dp)) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            TowerGlyph(if (apt.hasTower) Sky.Cyan else Sky.TextDim, Modifier.size(22.dp))
            Spacer(Modifier.width(10.dp))
            Column(Modifier.weight(1f)) {
                Text(apt.codes, fontFamily = Mono, fontWeight = FontWeight.Bold, color = Sky.Text)
                Text(apt.name, color = Sky.TextDim, style = MaterialTheme.typography.bodySmall, maxLines = 1, overflow = TextOverflow.Ellipsis)
            }
            Text(Fmt.km(distNm), color = Sky.TextFaint, style = MaterialTheme.typography.bodySmall)
        }
        Spacer(Modifier.height(10.dp))
        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            ActionChip("YouTube", Icons.Filled.LiveTv, Modifier.weight(1f), color = Sky.Red) { audio.youtube(AudioLinks.youTubeQuery(apt)) }
            ActionChip("LiveATC", Icons.AutoMirrored.Filled.OpenInNew, Modifier.weight(1f), color = Sky.Cyan) { audio.openUrl(AudioLinks.liveAtc(apt)) }
            ActionChip(if (saved > 0) "$saved salvas" else "Escuta", if (saved > 0) Icons.Filled.Headphones else Icons.Filled.Add, Modifier.weight(1f), color = Sky.Green) {
                if (saved > 0) onOpen() else audio.addStream(apt)
            }
        }
    }
}

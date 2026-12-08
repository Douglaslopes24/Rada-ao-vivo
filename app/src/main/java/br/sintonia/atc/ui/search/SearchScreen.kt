package br.sintonia.atc.ui.search

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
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
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.text.KeyboardActions
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.ChevronRight
import androidx.compose.material.icons.filled.Close
import androidx.compose.material.icons.filled.History
import androidx.compose.material.icons.filled.Search
import androidx.compose.material.icons.filled.Star
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.focus.FocusRequester
import androidx.compose.ui.focus.focusRequester
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.platform.LocalSoftwareKeyboardController
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.input.KeyboardCapitalization
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import br.sintonia.atc.SearchMode
import br.sintonia.atc.UiState
import br.sintonia.atc.data.Aircraft
import br.sintonia.atc.data.Airport
import br.sintonia.atc.data.Facility
import br.sintonia.atc.data.Geo
import br.sintonia.atc.ui.components.Fmt
import br.sintonia.atc.ui.components.Pill
import br.sintonia.atc.ui.components.PlaneGlyph
import br.sintonia.atc.ui.components.SectionTitle
import br.sintonia.atc.ui.components.TowerGlyph
import br.sintonia.atc.ui.theme.Mono
import br.sintonia.atc.ui.theme.Sky

data class SearchCallbacks(
    val onQuery: (String) -> Unit,
    val onMode: (SearchMode) -> Unit,
    val onSubmit: () -> Unit,
    val onFlight: (Aircraft) -> Unit,
    val onAirport: (Airport) -> Unit,
    val onQuick: (title: String, path: String) -> Unit,
    val onClearRecent: () -> Unit
)

@OptIn(ExperimentalLayoutApi::class)
@Composable
fun SearchScreen(state: UiState, cb: SearchCallbacks, center: Pair<Double, Double>?, modifier: Modifier = Modifier) {
    val s = state.search
    val focus = remember { FocusRequester() }
    val keyboard = LocalSoftwareKeyboardController.current
    LaunchedEffect(Unit) { runCatching { focus.requestFocus() } }

    Column(modifier.fillMaxSize().background(Sky.Bg).statusBarsPadding()) {
        Column(Modifier.padding(horizontal = 16.dp, vertical = 10.dp)) {
            Text("Buscar", style = MaterialTheme.typography.headlineSmall, color = Sky.Text)
            Spacer(Modifier.height(12.dp))
            Row(
                Modifier.fillMaxWidth().clip(RoundedCornerShape(16.dp)).background(Sky.SurfaceHigh)
                    .border(1.dp, Sky.Outline, RoundedCornerShape(16.dp)).padding(horizontal = 14.dp, vertical = 13.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                Icon(Icons.Filled.Search, null, tint = Sky.Cyan, modifier = Modifier.size(20.dp))
                Spacer(Modifier.width(10.dp))
                Box(Modifier.weight(1f)) {
                    if (s.query.isEmpty()) {
                        Text(
                            if (s.mode == SearchMode.FLIGHTS) "TAM3054, LA3054, PR-XYZ, A388…" else "SBGR, GRU, Guarulhos, Lisboa…",
                            color = Sky.TextFaint, style = MaterialTheme.typography.bodyLarge
                        )
                    }
                    BasicTextField(
                        value = s.query,
                        onValueChange = cb.onQuery,
                        singleLine = true,
                        textStyle = MaterialTheme.typography.bodyLarge.copy(color = Sky.Text),
                        cursorBrush = SolidColor(Sky.Cyan),
                        keyboardOptions = KeyboardOptions(
                            capitalization = if (s.mode == SearchMode.FLIGHTS) KeyboardCapitalization.Characters else KeyboardCapitalization.Words,
                            imeAction = ImeAction.Search,
                            autoCorrectEnabled = false
                        ),
                        keyboardActions = KeyboardActions(onSearch = { cb.onSubmit(); keyboard?.hide() }),
                        modifier = Modifier.fillMaxWidth().focusRequester(focus)
                    )
                }
                if (s.loading) CircularProgressIndicator(Modifier.size(18.dp), color = Sky.Cyan, strokeWidth = 2.dp)
                else if (s.query.isNotEmpty()) {
                    Box(Modifier.size(28.dp).clip(CircleShape).clickable { cb.onQuery("") }, contentAlignment = Alignment.Center) {
                        Icon(Icons.Filled.Close, "Limpar", tint = Sky.TextDim, modifier = Modifier.size(18.dp))
                    }
                }
            }
            Spacer(Modifier.height(12.dp))
            Segmented(s.mode, cb.onMode)
        }

        LazyColumn(
            Modifier.fillMaxSize(),
            contentPadding = PaddingValues(start = 16.dp, end = 16.dp, bottom = 24.dp),
            verticalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            val empty = s.query.length < 2 && s.title == null
            if (empty) {
                if (s.recent.isNotEmpty()) {
                    item {
                        SectionTitle("Recentes") {
                            Text("limpar", color = Sky.TextDim, style = MaterialTheme.typography.labelMedium, modifier = Modifier.clickable { cb.onClearRecent() })
                        }
                        FlowRow(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                            s.recent.forEach { r ->
                                Row(
                                    Modifier.clip(RoundedCornerShape(50)).background(Sky.SurfaceHigh).border(1.dp, Sky.OutlineSoft, RoundedCornerShape(50))
                                        .clickable { cb.onQuery(r) }.padding(horizontal = 12.dp, vertical = 7.dp),
                                    verticalAlignment = Alignment.CenterVertically
                                ) {
                                    Icon(Icons.Filled.History, null, tint = Sky.TextFaint, modifier = Modifier.size(14.dp))
                                    Spacer(Modifier.width(6.dp))
                                    Text(r, color = Sky.Text, style = MaterialTheme.typography.labelLarge)
                                }
                            }
                        }
                    }
                }
                if (s.mode == SearchMode.FLIGHTS) {
                    item {
                        SectionTitle("No ar agora, no mundo todo")
                        Row(Modifier.horizontalScroll(rememberScrollState()), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            QuickCard("Emergências", "squawk 7700", Sky.Red) { cb.onQuick("Emergências (7700)", "sqk/7700") }
                            QuickCard("Airbus A380", "A388", Sky.Cyan) { cb.onQuick("Airbus A380", "type/A388") }
                            QuickCard("Boeing 747", "B748", Sky.Amber) { cb.onQuick("Boeing 747-8", "type/B748") }
                            QuickCard("Militares", "mil", Sky.Violet) { cb.onQuick("Militares", "mil") }
                            QuickCard("Airbus A350-1000", "A35K", Sky.Green) { cb.onQuick("Airbus A350-1000", "type/A35K") }
                        }
                    }
                    item { Tips() }
                } else {
                    if (state.favorites.isNotEmpty()) {
                        item { SectionTitle("Favoritos") }
                        items(state.favorites, key = { "fav" + it.ident }) { a -> AirportRow(a, center, true) { cb.onAirport(a) } }
                    }
                    if (state.nearby.isNotEmpty()) {
                        item { SectionTitle("Perto do mapa") }
                        items(state.nearby, key = { "near" + it.first.ident }) { (a, _) -> AirportRow(a, center, false) { cb.onAirport(a) } }
                    }
                }
            } else {
                s.title?.let { t -> item { SectionTitle(t) { Text("${s.flights.size}", color = Sky.TextFaint, style = MaterialTheme.typography.labelSmall) } } }
                if (s.mode == SearchMode.FLIGHTS) {
                    items(s.flights, key = { it.hex }) { a -> FlightRow(a, state.facilities[a.hex], center) { cb.onFlight(a) } }
                } else {
                    items(s.airports, key = { it.ident }) { a -> AirportRow(a, center, a.ident in state.favorites.map { it.ident }) { cb.onAirport(a) } }
                }
                s.message?.let { m ->
                    item {
                        Text(m, color = Sky.TextDim, style = MaterialTheme.typography.bodyMedium, modifier = Modifier.padding(vertical = 16.dp))
                    }
                }
            }
        }
    }
}

@Composable
private fun Segmented(mode: SearchMode, onMode: (SearchMode) -> Unit) {
    Row(
        Modifier.fillMaxWidth().clip(RoundedCornerShape(12.dp)).background(Sky.Surface).border(1.dp, Sky.OutlineSoft, RoundedCornerShape(12.dp)).padding(4.dp)
    ) {
        SearchMode.entries.forEach { m ->
            val on = m == mode
            Row(
                Modifier.weight(1f).clip(RoundedCornerShape(9.dp)).background(if (on) Sky.SurfaceHigher else Sky.Surface)
                    .clickable { onMode(m) }.padding(vertical = 9.dp),
                horizontalArrangement = Arrangement.Center,
                verticalAlignment = Alignment.CenterVertically
            ) {
                if (m == SearchMode.FLIGHTS) PlaneGlyph(if (on) Sky.Cyan else Sky.TextDim, 45f, Modifier.size(15.dp))
                else TowerGlyph(if (on) Sky.Cyan else Sky.TextDim, Modifier.size(15.dp))
                Spacer(Modifier.width(8.dp))
                Text(m.label, color = if (on) Sky.Text else Sky.TextDim, style = MaterialTheme.typography.labelLarge)
            }
        }
    }
}

@Composable
private fun QuickCard(title: String, sub: String, color: androidx.compose.ui.graphics.Color, onClick: () -> Unit) {
    Column(
        Modifier.width(132.dp).clip(RoundedCornerShape(16.dp)).background(Sky.SurfaceHigh)
            .border(1.dp, color.copy(alpha = 0.3f), RoundedCornerShape(16.dp)).clickable(onClick = onClick).padding(14.dp)
    ) {
        PlaneGlyph(color, 45f, Modifier.size(22.dp))
        Spacer(Modifier.height(10.dp))
        Text(title, color = Sky.Text, style = MaterialTheme.typography.titleSmall, maxLines = 1, overflow = TextOverflow.Ellipsis)
        Text(sub, color = Sky.TextFaint, style = MaterialTheme.typography.bodySmall, fontFamily = Mono)
    }
}

@Composable
private fun Tips() {
    Column(Modifier.padding(top = 8.dp)) {
        SectionTitle("Como buscar")
        listOf(
            "TAM3054" to "indicativo ICAO, o que o avião transmite",
            "LA3054" to "número do voo da companhia",
            "PR-MYA" to "matrícula (com ou sem hífen)",
            "E48F08" to "código hex do transponder",
            "B738" to "todos os 737-800 no ar"
        ).forEach { (ex, what) ->
            Row(Modifier.padding(vertical = 5.dp), verticalAlignment = Alignment.CenterVertically) {
                Text(ex, fontFamily = Mono, color = Sky.Cyan, fontWeight = FontWeight.SemiBold, modifier = Modifier.width(96.dp))
                Text(what, color = Sky.TextDim, style = MaterialTheme.typography.bodyMedium)
            }
        }
    }
}

@Composable
fun FlightRow(a: Aircraft, facility: Facility?, center: Pair<Double, Double>?, onClick: () -> Unit) {
    Row(
        Modifier.fillMaxWidth().clip(RoundedCornerShape(16.dp)).background(Sky.SurfaceHigh)
            .border(1.dp, Sky.OutlineSoft, RoundedCornerShape(16.dp)).clickable(onClick = onClick).padding(14.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        Box(Modifier.size(42.dp).clip(RoundedCornerShape(12.dp)).background(Sky.SurfaceHigher), contentAlignment = Alignment.Center) {
            PlaneGlyph(if (a.isEmergency) Sky.Red else Sky.facility(facility ?: Facility.CENTER), a.trackDeg.toFloat(), Modifier.size(26.dp))
        }
        Spacer(Modifier.width(12.dp))
        Column(Modifier.weight(1f)) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Text(a.label, fontFamily = Mono, fontWeight = FontWeight.Bold, fontSize = 16.sp, color = Sky.Text)
                if (a.isEmergency) { Spacer(Modifier.width(6.dp)); Pill(a.squawk, Sky.Red) }
            }
            Text(
                listOf(a.type, a.registration, a.operator.ifBlank { a.typeDesc }).filter { it.isNotBlank() }.joinToString(" · ").ifBlank { a.hex.uppercase() },
                color = Sky.TextDim, style = MaterialTheme.typography.bodySmall, maxLines = 1, overflow = TextOverflow.Ellipsis
            )
        }
        Column(horizontalAlignment = Alignment.End) {
            Text(Fmt.altitude(a.altFt, a.onGround), fontFamily = Mono, color = Sky.altitude(a.altFt), fontWeight = FontWeight.SemiBold)
            Text(
                center?.let { Fmt.km(Geo.distanceNm(it.first, it.second, a.lat, a.lon)) } ?: Fmt.speed(a.groundSpeedKt),
                color = Sky.TextFaint, style = MaterialTheme.typography.bodySmall
            )
        }
        Icon(Icons.Filled.ChevronRight, null, tint = Sky.TextFaint, modifier = Modifier.padding(start = 4.dp).size(20.dp))
    }
}

@Composable
fun AirportRow(a: Airport, center: Pair<Double, Double>?, favorite: Boolean, onClick: () -> Unit) {
    Row(
        Modifier.fillMaxWidth().clip(RoundedCornerShape(16.dp)).background(Sky.SurfaceHigh)
            .border(1.dp, Sky.OutlineSoft, RoundedCornerShape(16.dp)).clickable(onClick = onClick).padding(14.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        Box(Modifier.size(42.dp).clip(RoundedCornerShape(12.dp)).background(Sky.SurfaceHigher), contentAlignment = Alignment.Center) {
            TowerGlyph(if (a.hasTower) Sky.Cyan else Sky.TextDim, Modifier.size(24.dp))
        }
        Spacer(Modifier.width(12.dp))
        Column(Modifier.weight(1f)) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Text(a.codes, fontFamily = Mono, fontWeight = FontWeight.Bold, fontSize = 16.sp, color = Sky.Text)
                if (favorite) { Spacer(Modifier.width(6.dp)); Icon(Icons.Filled.Star, null, tint = Sky.Amber, modifier = Modifier.size(14.dp)) }
            }
            Text(a.name, color = Sky.TextDim, style = MaterialTheme.typography.bodySmall, maxLines = 1, overflow = TextOverflow.Ellipsis)
            Text(
                listOf(a.municipality, a.country).filter { it.isNotBlank() }.joinToString(", "),
                color = Sky.TextFaint, style = MaterialTheme.typography.bodySmall, maxLines = 1
            )
        }
        center?.let {
            Text(Fmt.km(Geo.distanceNm(it.first, it.second, a.lat, a.lon)), color = Sky.TextFaint, style = MaterialTheme.typography.bodySmall)
        }
        Icon(Icons.Filled.ChevronRight, null, tint = Sky.TextFaint, modifier = Modifier.padding(start = 4.dp).size(20.dp))
    }
}

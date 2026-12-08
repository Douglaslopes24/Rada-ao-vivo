package br.sintonia.atc.ui.map

import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.slideInVertically
import androidx.compose.animation.slideOutVertically
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Check
import androidx.compose.material.icons.filled.Layers
import androidx.compose.material.icons.filled.MyLocation
import androidx.compose.material.icons.filled.Refresh
import androidx.compose.material.icons.filled.Search
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.DropdownMenu
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableLongStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.layout.onSizeChanged
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import br.sintonia.atc.BaseMap
import br.sintonia.atc.FeedStatus
import br.sintonia.atc.MainViewModel
import br.sintonia.atc.UiState
import br.sintonia.atc.data.Facility
import br.sintonia.atc.ui.components.Fmt
import br.sintonia.atc.ui.components.PlaneGlyph
import br.sintonia.atc.ui.components.RoundIconButton
import br.sintonia.atc.ui.components.TowerGlyph
import br.sintonia.atc.ui.panels.AirportPanelView
import br.sintonia.atc.ui.panels.AudioActions
import br.sintonia.atc.ui.panels.FlightPanelView
import br.sintonia.atc.ui.theme.Sky
import kotlinx.coroutines.delay

class MapCallbacks(
    val onViewport: (br.sintonia.atc.Viewport) -> Unit,
    val onTapAircraft: (String) -> Unit,
    val onTapAirport: (String) -> Unit,
    val clearSelection: () -> Unit,
    val onUserLocation: (Double, Double) -> Unit,
    val refreshNow: () -> Unit,
    val toggleFollow: () -> Unit,
    val openAirport: (String) -> Unit,
    val toggleFavorite: (String) -> Unit,
    val moveCamera: (Double, Double, Double?) -> Unit,
    val removeStream: (String) -> Unit,
    val setBaseMap: (BaseMap) -> Unit,
    val toggleAirports: () -> Unit,
    val toggleLabels: () -> Unit
) {
    companion object {
        fun from(vm: MainViewModel) = MapCallbacks(
            onViewport = vm::onViewport,
            onTapAircraft = { vm.selectAircraft(it) },
            onTapAirport = { vm.selectAirport(it) },
            clearSelection = vm::clearSelection,
            onUserLocation = vm::onUserLocation,
            refreshNow = vm::refreshNow,
            toggleFollow = vm::toggleFollow,
            openAirport = { vm.selectAirport(it, moveTo = true) },
            toggleFavorite = vm::toggleFavorite,
            moveCamera = vm::moveCamera,
            removeStream = vm::removeStream,
            setBaseMap = vm::setBaseMap,
            toggleAirports = vm::toggleAirports,
            toggleLabels = vm::toggleLabels
        )
    }
}

@Composable
fun MapScreen(
    state: UiState,
    initialCamera: Triple<Double, Double, Double>,
    vm: MapCallbacks,
    audio: AudioActions,
    onOpenSearch: () -> Unit,
    onLocate: () -> Unit,
    modifier: Modifier = Modifier
) {
    val panelOpen = state.flight != null || state.airport != null
    var topPx by remember { mutableIntStateOf(0) }
    var bottomPx by remember { mutableIntStateOf(0) }
    Box(modifier.fillMaxSize()) {
        AtcMap(
            state = state,
            initial = initialCamera,
            onViewport = vm.onViewport,
            onTapAircraft = vm.onTapAircraft,
            onTapAirport = vm.onTapAirport,
            onTapEmpty = vm.clearSelection,
            onUserLocation = vm.onUserLocation,
            modifier = Modifier.fillMaxSize(),
            topInsetPx = topPx,
            bottomInsetPx = if (panelOpen) bottomPx else 0
        )

        // Topo: busca + status
        Column(
            Modifier.fillMaxWidth().onSizeChanged { topPx = it.height }.statusBarsPadding().padding(horizontal = 12.dp, vertical = 8.dp)
        ) {
            SearchPill(onOpenSearch)
            Spacer(Modifier.height(8.dp))
            StatusChip(state, vm.refreshNow)
        }

        // Lateral direita
        Column(
            Modifier.align(Alignment.CenterEnd).padding(end = 12.dp, bottom = if (panelOpen) 200.dp else 0.dp),
            verticalArrangement = Arrangement.spacedBy(10.dp)
        ) {
            LayersButton(state, vm)
            RoundIconButton(Icons.Filled.MyLocation, "Minha posição", tint = if (state.userLocation != null) Sky.Cyan else Sky.Text, onClick = onLocate)
        }

        // Rodapé: legenda ou painel
        Box(Modifier.align(Alignment.BottomCenter).fillMaxWidth().onSizeChanged { bottomPx = it.height }) {
            AnimatedVisibility(
                !panelOpen,
                enter = fadeIn(),
                exit = fadeOut(),
                modifier = Modifier.align(Alignment.BottomStart)
            ) { Legend(Modifier.padding(12.dp)) }

            AnimatedVisibility(
                state.flight != null,
                enter = slideInVertically { it } + fadeIn(),
                exit = slideOutVertically { it } + fadeOut()
            ) {
                state.flight?.let {
                    FlightPanelView(
                        panel = it,
                        follow = state.follow,
                        audio = audio,
                        onClose = vm.clearSelection,
                        onFollow = vm.toggleFollow,
                        onOpenAirport = vm.openAirport
                    )
                }
            }
            AnimatedVisibility(
                state.airport != null,
                enter = slideInVertically { it } + fadeIn(),
                exit = slideOutVertically { it } + fadeOut()
            ) {
                state.airport?.let { p ->
                    AirportPanelView(
                        panel = p,
                        audio = audio,
                        onClose = vm.clearSelection,
                        onFavorite = { vm.toggleFavorite(p.airport.ident) },
                        onZoom = { vm.moveCamera(p.airport.lat, p.airport.lon, 13.0) },
                        onRemoveStream = vm.removeStream
                    )
                }
            }
        }

        if (!state.dbReady && state.dbMessage != null) {
            DbBanner(state, Modifier.align(Alignment.Center))
        }
    }
}

@Composable
private fun SearchPill(onClick: () -> Unit) {
    Row(
        Modifier
            .fillMaxWidth()
            .shadow(10.dp, RoundedCornerShape(28.dp), ambientColor = Color.Black, spotColor = Color.Black)
            .clip(RoundedCornerShape(28.dp))
            .background(Sky.Surface.copy(alpha = 0.97f))
            .border(1.dp, Sky.Outline, RoundedCornerShape(28.dp))
            .clickable(onClick = onClick)
            .padding(horizontal = 16.dp, vertical = 13.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        Icon(Icons.Filled.Search, null, tint = Sky.Cyan, modifier = Modifier.size(20.dp))
        Spacer(Modifier.width(12.dp))
        Text("Buscar voo, matrícula ou aeroporto", color = Sky.TextDim, style = MaterialTheme.typography.bodyLarge, modifier = Modifier.weight(1f))
        Box(Modifier.size(28.dp).clip(CircleShape).background(Sky.SurfaceHigher), contentAlignment = Alignment.Center) {
            TowerGlyph(Sky.Cyan, Modifier.size(16.dp))
        }
    }
}

@Composable
private fun StatusChip(state: UiState, onRefresh: () -> Unit) {
    var tick by remember { mutableLongStateOf(0L) }
    LaunchedEffect(Unit) { while (true) { delay(1000); tick++ } }
    @Suppress("UNUSED_EXPRESSION") tick
    val (dot, text) = when {
        state.feedStatus == FeedStatus.LOADING -> Sky.Amber to "Conectando ao ADS-B…"
        state.feedStatus == FeedStatus.ERROR -> Sky.Red to "Sem resposta das fontes · toque para tentar"
        else -> Sky.Green to "${state.traffic.size} aeronaves · ${state.feedSource} · ${Fmt.ago(state.lastUpdate)}"
    }
    Row(
        Modifier
            .clip(RoundedCornerShape(50))
            .background(Sky.Surface.copy(alpha = 0.92f))
            .border(1.dp, Sky.OutlineSoft, RoundedCornerShape(50))
            .clickable(onClick = onRefresh)
            .padding(horizontal = 12.dp, vertical = 6.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        Box(Modifier.size(7.dp).clip(CircleShape).background(dot))
        Spacer(Modifier.width(8.dp))
        Text(text, style = MaterialTheme.typography.labelMedium, color = Sky.Text)
        if (state.areaTooBig) {
            Text("  · aproxime para ver tudo", style = MaterialTheme.typography.labelMedium, color = Sky.TextDim)
        }
        if (state.feedStatus == FeedStatus.ERROR) {
            Spacer(Modifier.width(6.dp))
            Icon(Icons.Filled.Refresh, null, tint = Sky.TextDim, modifier = Modifier.size(14.dp))
        }
    }
}

@Composable
private fun LayersButton(state: UiState, vm: MapCallbacks) {
    var open by remember { mutableStateOf(false) }
    Box {
        RoundIconButton(Icons.Filled.Layers, "Camadas") { open = true }
        DropdownMenu(
            expanded = open,
            onDismissRequest = { open = false },
            modifier = Modifier.background(Sky.SurfaceHigh).width(220.dp)
        ) {
            Text("MAPA", style = MaterialTheme.typography.labelSmall, color = Sky.TextFaint, modifier = Modifier.padding(horizontal = 16.dp, vertical = 8.dp))
            BaseMap.entries.forEach { b ->
                MenuRow(b.label, state.baseMap == b) { vm.setBaseMap(b); open = false }
            }
            Box(Modifier.fillMaxWidth().padding(vertical = 6.dp).height(1.dp).background(Sky.OutlineSoft))
            Text("CAMADAS", style = MaterialTheme.typography.labelSmall, color = Sky.TextFaint, modifier = Modifier.padding(horizontal = 16.dp, vertical = 8.dp))
            MenuRow("Aeroportos e torres", state.showAirports) { vm.toggleAirports() }
            MenuRow("Rótulos", state.showLabels) { vm.toggleLabels() }
        }
    }
}

@Composable
private fun MenuRow(text: String, checked: Boolean, onClick: () -> Unit) {
    Row(
        Modifier.fillMaxWidth().clickable(onClick = onClick).padding(horizontal = 16.dp, vertical = 12.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        Text(text, color = Sky.Text, style = MaterialTheme.typography.bodyLarge, modifier = Modifier.weight(1f))
        if (checked) Icon(Icons.Filled.Check, null, tint = Sky.Cyan, modifier = Modifier.size(18.dp))
    }
}

@Composable
private fun Legend(modifier: Modifier = Modifier) {
    Row(
        modifier
            .clip(RoundedCornerShape(14.dp))
            .background(Sky.Surface.copy(alpha = 0.9f))
            .border(1.dp, Sky.OutlineSoft, RoundedCornerShape(14.dp))
            .padding(horizontal = 10.dp, vertical = 7.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(10.dp)
    ) {
        listOf(Facility.GROUND, Facility.TOWER, Facility.APPROACH, Facility.CENTER).forEach { f ->
            Row(verticalAlignment = Alignment.CenterVertically) {
                PlaneGlyph(Sky.facility(f), 45f, Modifier.size(13.dp))
                Spacer(Modifier.width(4.dp))
                Text(f.short, style = MaterialTheme.typography.labelSmall, color = Sky.TextDim, fontWeight = FontWeight.Bold)
            }
        }
        Row(verticalAlignment = Alignment.CenterVertically) {
            TowerGlyph(Sky.Cyan, Modifier.size(13.dp))
            Spacer(Modifier.width(4.dp))
            Text("TORRE", style = MaterialTheme.typography.labelSmall, color = Sky.TextDim, fontWeight = FontWeight.Bold)
        }
    }
}

@Composable
private fun DbBanner(state: UiState, modifier: Modifier) {
    Column(
        modifier
            .padding(32.dp)
            .clip(RoundedCornerShape(20.dp))
            .background(Sky.Surface.copy(alpha = 0.97f))
            .border(1.dp, Sky.Outline, RoundedCornerShape(20.dp))
            .padding(20.dp),
        horizontalAlignment = Alignment.CenterHorizontally
    ) {
        if (!state.dbFailed) CircularProgressIndicator(color = Sky.Cyan, strokeWidth = 3.dp, modifier = Modifier.size(32.dp))
        else TowerGlyph(Sky.Red, Modifier.size(32.dp))
        Spacer(Modifier.height(12.dp))
        Text(state.dbMessage.orEmpty(), color = Sky.Text, style = MaterialTheme.typography.titleSmall)
        Text(
            if (state.dbFailed) "O mapa de tráfego continua funcionando." else "Só na primeira abertura (~18 MB). Depois funciona offline.",
            color = Sky.TextDim, style = MaterialTheme.typography.bodySmall
        )
    }
}

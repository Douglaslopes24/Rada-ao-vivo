package br.sintonia.atc

import android.Manifest
import android.content.pm.PackageManager
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.SystemBarStyle
import androidx.activity.compose.BackHandler
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.expandVertically
import androidx.compose.animation.shrinkVertically
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Headphones
import androidx.compose.material.icons.filled.Map
import androidx.compose.material.icons.filled.Search
import androidx.compose.material.icons.filled.Stop
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.NavigationBar
import androidx.compose.material3.NavigationBarItem
import androidx.compose.material3.NavigationBarItemDefaults
import androidx.compose.material3.SnackbarHost
import androidx.compose.material3.SnackbarHostState
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.toArgb
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.lifecycle.viewmodel.compose.viewModel
import br.sintonia.atc.audio.AtcPlayer
import br.sintonia.atc.data.Airport
import br.sintonia.atc.ui.components.PlayingBars
import br.sintonia.atc.ui.listen.AddStreamDialog
import br.sintonia.atc.ui.listen.ListenScreen
import br.sintonia.atc.ui.listen.YouTubeDialog
import br.sintonia.atc.ui.listen.openExternal
import br.sintonia.atc.ui.map.MapScreen
import br.sintonia.atc.ui.panels.AudioActions
import br.sintonia.atc.ui.search.SearchCallbacks
import br.sintonia.atc.ui.search.SearchScreen
import br.sintonia.atc.ui.theme.SintoniaTheme
import br.sintonia.atc.ui.theme.Sky

class MainActivity : ComponentActivity() {

    private var vmRef: MainViewModel? = null

    private val askLocation = registerForActivityResult(
        ActivityResultContracts.RequestMultiplePermissions()
    ) { res -> vmRef?.onLocationPermission(res.values.any { it }) }

    private fun hasLocation() =
        checkSelfPermission(Manifest.permission.ACCESS_FINE_LOCATION) == PackageManager.PERMISSION_GRANTED ||
            checkSelfPermission(Manifest.permission.ACCESS_COARSE_LOCATION) == PackageManager.PERMISSION_GRANTED

    fun requestLocation() {
        if (hasLocation()) vmRef?.onLocationPermission(true)
        else askLocation.launch(
            arrayOf(Manifest.permission.ACCESS_FINE_LOCATION, Manifest.permission.ACCESS_COARSE_LOCATION)
        )
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        enableEdgeToEdge(
            statusBarStyle = SystemBarStyle.dark(android.graphics.Color.TRANSPARENT),
            navigationBarStyle = SystemBarStyle.dark(Sky.Surface.toArgb())
        )
        super.onCreate(savedInstanceState)

        setContent {
            val vm: MainViewModel = viewModel()
            vmRef = vm
            LaunchedEffect(Unit) {
                // Pedido opcional: só para centralizar o mapa em você. Negar não quebra nada.
                if (hasLocation()) vm.onLocationPermission(true) else requestLocation()
            }
            SintoniaTheme { App(vm, onLocate = { if (!vm.locateMe() && !hasLocation()) requestLocation() }) }
        }
    }

    override fun onStart() {
        super.onStart()
        vmRef?.setActive(true)
    }

    override fun onStop() {
        vmRef?.setActive(false)
        super.onStop()
    }
}

@Composable
private fun App(vm: MainViewModel, onLocate: () -> Unit) {
    val state by vm.state.collectAsStateWithLifecycle()
    val ctx = LocalContext.current
    val snackbar = remember { SnackbarHostState() }
    var addStreamFor by remember { mutableStateOf<Airport?>(null) }
    var addStreamOpen by remember { mutableStateOf(false) }

    LaunchedEffect(state.toast) {
        state.toast?.let { snackbar.showSnackbar(it); vm.consumeToast() }
    }

    val audio = AudioActions(
        audio = state.audio,
        play = vm::playStream,
        stop = vm::stopAudio,
        youtube = { vm.openYouTube(it) },
        openUrl = { openExternal(ctx, it) },
        addStream = { addStreamFor = it; addStreamOpen = true }
    )

    BackHandler(enabled = state.tab != Tab.MAP || state.flight != null || state.airport != null) {
        if (state.tab != Tab.MAP) vm.setTab(Tab.MAP) else vm.clearSelection()
    }

    Column(Modifier.fillMaxSize().background(Sky.Bg)) {
        Box(Modifier.weight(1f).fillMaxWidth()) {
            // O mapa fica sempre vivo por baixo, para não recarregar ao trocar de aba.
            MapScreen(state, vm.initialCamera, remember(vm) { br.sintonia.atc.ui.map.MapCallbacks.from(vm) }, audio, onOpenSearch = { vm.setTab(Tab.SEARCH) }, onLocate = onLocate)
            if (state.tab == Tab.SEARCH) {
                SearchScreen(
                    state,
                    SearchCallbacks(
                        onQuery = vm::onQuery,
                        onMode = vm::setSearchMode,
                        onSubmit = vm::submitSearch,
                        onFlight = vm::openFlightFromSearch,
                        onAirport = vm::openAirportFromSearch,
                        onQuick = vm::quickSearch,
                        onClearRecent = vm::clearRecent
                    ),
                    center = state.userLocation,
                    modifier = Modifier.imePadding()
                )
            }
            if (state.tab == Tab.LISTEN) {
                ListenScreen(
                    state, audio,
                    airportOf = vm::airportByIdent,
                    onOpenAirport = { vm.selectAirport(it.ident, moveTo = true) },
                    onRemoveStream = vm::removeStream
                )
            }
            SnackbarHost(snackbar, Modifier.align(Alignment.BottomCenter).padding(12.dp))
        }

        AnimatedVisibility(state.audio.now != null, enter = expandVertically(), exit = shrinkVertically()) {
            MiniPlayer(state.audio, onStop = vm::stopAudio, onOpen = { vm.setTab(Tab.LISTEN) })
        }

        NavigationBar(containerColor = Sky.Surface, tonalElevation = 0.dp) {
            val colors = NavigationBarItemDefaults.colors(
                selectedIconColor = Sky.Cyan, selectedTextColor = Sky.Cyan,
                indicatorColor = Sky.Cyan.copy(alpha = 0.14f),
                unselectedIconColor = Sky.TextDim, unselectedTextColor = Sky.TextDim
            )
            NavigationBarItem(state.tab == Tab.MAP, { vm.setTab(Tab.MAP) }, { Icon(Icons.Filled.Map, null) }, label = { Text("Mapa") }, colors = colors)
            NavigationBarItem(state.tab == Tab.SEARCH, { vm.setTab(Tab.SEARCH) }, { Icon(Icons.Filled.Search, null) }, label = { Text("Buscar") }, colors = colors)
            NavigationBarItem(state.tab == Tab.LISTEN, { vm.setTab(Tab.LISTEN) }, { Icon(Icons.Filled.Headphones, null) }, label = { Text("Ouvir") }, colors = colors)
        }
    }

    state.youtubeQuery?.let { q -> YouTubeDialog(q) { vm.openYouTube(null) } }
    if (addStreamOpen) {
        AddStreamDialog(addStreamFor, onDismiss = { addStreamOpen = false }) { n, u, a ->
            vm.addStream(n, u, a)
            addStreamOpen = false
        }
    }
}

@Composable
private fun MiniPlayer(audio: AudioUi, onStop: () -> Unit, onOpen: () -> Unit) {
    val now = audio.now ?: return
    Row(
        Modifier.fillMaxWidth().background(Sky.Surface).padding(horizontal = 12.dp, vertical = 6.dp)
            .clip(RoundedCornerShape(14.dp)).background(Sky.SurfaceHigh)
            .border(1.dp, Sky.Green.copy(alpha = 0.3f), RoundedCornerShape(14.dp))
            .clickable(onClick = onOpen).padding(horizontal = 12.dp, vertical = 8.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        when (audio.state) {
            AtcPlayer.State.BUFFERING -> CircularProgressIndicator(Modifier.size(18.dp), color = Sky.Green, strokeWidth = 2.dp)
            AtcPlayer.State.PLAYING -> PlayingBars(Sky.Green, Modifier.size(18.dp))
            AtcPlayer.State.ERROR -> Icon(Icons.Filled.Headphones, null, tint = Sky.Red, modifier = Modifier.size(18.dp))
            else -> Icon(Icons.Filled.Headphones, null, tint = Sky.TextDim, modifier = Modifier.size(18.dp))
        }
        Spacer(Modifier.width(12.dp))
        Column(Modifier.weight(1f)) {
            Text(now.title, color = Sky.Text, style = MaterialTheme.typography.titleSmall, maxLines = 1, overflow = TextOverflow.Ellipsis)
            Text(
                when (audio.state) {
                    AtcPlayer.State.BUFFERING -> "Conectando…"
                    AtcPlayer.State.ERROR -> "Stream fora do ar — tente outra fonte"
                    AtcPlayer.State.PLAYING -> "Ao vivo · ${now.subtitle}"
                    else -> now.subtitle
                },
                color = if (audio.state == AtcPlayer.State.ERROR) Sky.Red else Sky.TextDim,
                style = MaterialTheme.typography.bodySmall, maxLines = 1
            )
        }
        Box(Modifier.size(36.dp).clip(CircleShape).background(Sky.Green).clickable(onClick = onStop), contentAlignment = Alignment.Center) {
            Icon(Icons.Filled.Stop, "Parar", tint = Sky.Bg, modifier = Modifier.size(20.dp))
        }
    }
    Spacer(Modifier.height(0.dp))
}

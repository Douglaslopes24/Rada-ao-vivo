package br.sintonia.atc.ui.map

import android.content.Context
import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.Paint
import android.location.Location
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.remember
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.toArgb
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.viewinterop.AndroidView
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.LifecycleEventObserver
import androidx.lifecycle.compose.LocalLifecycleOwner
import br.sintonia.atc.BaseMap
import br.sintonia.atc.CameraRequest
import br.sintonia.atc.UiState
import br.sintonia.atc.Viewport
import br.sintonia.atc.data.Net
import br.sintonia.atc.ui.theme.Sky
import kotlinx.coroutines.delay
import org.osmdroid.config.Configuration
import org.osmdroid.events.DelayedMapListener
import org.osmdroid.events.MapEventsReceiver
import org.osmdroid.events.MapListener
import org.osmdroid.events.ScrollEvent
import org.osmdroid.events.ZoomEvent
import org.osmdroid.util.GeoPoint
import org.osmdroid.views.CustomZoomButtonsController
import org.osmdroid.views.MapView
import org.osmdroid.views.overlay.CopyrightOverlay
import org.osmdroid.views.overlay.MapEventsOverlay
import org.osmdroid.views.overlay.mylocation.GpsMyLocationProvider
import org.osmdroid.views.overlay.mylocation.MyLocationNewOverlay
import java.io.File

/** Segura o MapView e as camadas durante toda a vida da tela. */
class MapHolder(ctx: Context, initial: Triple<Double, Double, Double>) {
    val density = ctx.resources.displayMetrics.density
    val map: MapView
    private val board = LabelBoard(density)
    val airports = AirportOverlay(density, board)
    val track = TrackOverlay(density, board)
    val aircraft = AircraftOverlay(density, board)
    private val labels = LabelOverlay(board)
    var myLocation: MyLocationNewOverlay? = null
    var lastCameraId = 0L
    var base: BaseMap? = null
    var onViewport: ((Viewport) -> Unit)? = null
    var onTapEmpty: (() -> Unit)? = null
    var onUserLocation: ((Double, Double) -> Unit)? = null

    /** Faixas cobertas pela busca (topo) e pelo painel aberto (base), em px. */
    private var topInset = 0
    private var bottomInset = 0
    private var expectPanel = false
    private var pendingCam: CameraRequest? = null
    private var lastSelHex: String? = null
    private var ensureHex: String? = null
    private var selected: br.sintonia.atc.data.Aircraft? = null

    init {
        Configuration.getInstance().apply {
            userAgentValue = Net.USER_AGENT
            osmdroidBasePath = File(ctx.cacheDir, "osmdroid")
            osmdroidTileCache = File(ctx.cacheDir, "osmdroid/tiles")
            tileFileSystemCacheMaxBytes = 250L * 1024 * 1024
            tileFileSystemCacheTrimBytes = 200L * 1024 * 1024
        }
        map = MapView(ctx).apply {
            setMultiTouchControls(true)
            zoomController.setVisibility(CustomZoomButtonsController.Visibility.NEVER)
            minZoomLevel = 2.6
            maxZoomLevel = 18.0
            isTilesScaledToDpi = true
            isHorizontalMapRepetitionEnabled = true
            isVerticalMapRepetitionEnabled = false
            setScrollableAreaLimitLatitude(MapView.getTileSystem().maxLatitude, MapView.getTileSystem().minLatitude, 0)
            overlayManager.tilesOverlay.loadingBackgroundColor = Sky.Bg.toArgb()
            overlayManager.tilesOverlay.loadingLineColor = Sky.Bg.toArgb()
            setBackgroundColor(Sky.Bg.toArgb())
            controller.setZoom(initial.third)
            controller.setCenter(GeoPoint(initial.first, initial.second))
        }
        map.overlays.add(MapEventsOverlay(object : MapEventsReceiver {
            override fun singleTapConfirmedHelper(p: GeoPoint?): Boolean { onTapEmpty?.invoke(); return true }
            override fun longPressHelper(p: GeoPoint?) = false
        }))
        map.overlays.add(airports)
        map.overlays.add(track)
        map.overlays.add(aircraft)
        map.overlays.add(labels)
        map.overlays.add(CopyrightOverlay(ctx).apply {
            setTextSize(9)
            setTextColor(Sky.TextDim.toArgb())
            setAlignBottom(true)
            setAlignRight(true)
            setOffset(8, 6)
        })
        map.addMapListener(DelayedMapListener(object : MapListener {
            override fun onScroll(event: ScrollEvent?): Boolean { report(); return false }
            override fun onZoom(event: ZoomEvent?): Boolean { report(); return false }
        }, 350))
        map.post { report() }
    }

    fun report() {
        val bb = map.boundingBox
        val c = map.mapCenter
        if (map.width == 0) return
        onViewport?.invoke(
            Viewport(
                north = bb.latNorth, south = bb.latSouth, east = bb.lonEast, west = bb.lonWest,
                zoom = map.zoomLevelDouble, centerLat = c.latitude, centerLon = c.longitude
            )
        )
    }

    fun enableMyLocation(ctx: Context) {
        if (myLocation != null) return
        val provider = GpsMyLocationProvider(ctx).apply { locationUpdateMinTime = 5_000 }
        val ov = object : MyLocationNewOverlay(provider, map) {
            override fun onLocationChanged(location: Location?, source: org.osmdroid.views.overlay.mylocation.IMyLocationProvider?) {
                super.onLocationChanged(location, source)
                location?.let { l -> map.post { onUserLocation?.invoke(l.latitude, l.longitude) } }
            }
        }
        val dot = dotBitmap()
        ov.setDirectionIcon(dot)
        ov.setPersonIcon(dot)
        ov.setPersonAnchor(0.5f, 0.5f)
        ov.setDirectionAnchor(0.5f, 0.5f)
        ov.isDrawAccuracyEnabled = true
        ov.enableMyLocation()
        map.overlays.add(1, ov)
        myLocation = ov
    }

    private fun dotBitmap(): Bitmap {
        val size = (22 * density).toInt()
        val bmp = Bitmap.createBitmap(size, size, Bitmap.Config.ARGB_8888)
        val c = Canvas(bmp)
        val p = Paint(Paint.ANTI_ALIAS_FLAG)
        p.color = 0x5538D6FF
        c.drawCircle(size / 2f, size / 2f, size / 2f, p)
        p.color = 0xFFFFFFFF.toInt()
        c.drawCircle(size / 2f, size / 2f, size * 0.27f, p)
        p.color = Sky.Cyan.toArgb()
        c.drawCircle(size / 2f, size / 2f, size * 0.2f, p)
        return bmp
    }

    fun apply(state: UiState) {
        if (base != state.baseMap) {
            base = state.baseMap
            map.setTileSource(TileSources.of(state.baseMap))
        }
        airports.airports = state.airportsInView
        airports.runways = state.runwaysInView
        airports.selected = state.airport?.airport?.ident
        airports.visible = state.showAirports
        airports.showLabels = state.showLabels
        aircraft.aircraft = state.traffic
        aircraft.facilities = state.facilities
        aircraft.selectedHex = state.flight?.aircraft?.hex
        aircraft.showLabels = state.showLabels
        track.current = state.flight?.aircraft
        track.track = state.flight?.track.orEmpty()
        track.route = state.flight?.route
        // Origem/destino viram aeroportos destacados quando estão na camada; senão a trilha desenha o marcador.
        val route = state.flight?.route
        val ends = buildMap {
            route?.origin?.icao?.takeIf { it.isNotBlank() }?.let { put(it, Sky.Green) }
            route?.destination?.icao?.takeIf { it.isNotBlank() }?.let { put(it, Sky.Amber) }
        }
        val shown = if (state.showAirports) state.airportsInView.mapTo(HashSet()) { it.ident } else emptySet()
        airports.highlight = ends.filterKeys { it in shown }
        track.drawnByAirports = airports.highlight.keys

        expectPanel = state.flight != null || state.airport != null
        selected = state.flight?.aircraft
        val hex = selected?.hex
        if (hex != lastSelHex) { lastSelHex = hex; ensureHex = hex }
        state.camera?.let { if (it.id != lastCameraId) { lastCameraId = it.id; pendingCam = it } }
        frame()
        map.invalidate()
    }

    fun setInsets(top: Int, bottom: Int) {
        if (top == topInset && bottom == bottomInset) return
        topInset = top
        bottomInset = bottom
        labels.topBand = top
        labels.bottomBand = bottom
        frame()
        map.invalidate()
    }

    /** Enquadra câmera e avião selecionado na faixa livre entre a busca e o painel. */
    private fun frame() {
        if (map.width == 0 || map.height == 0) return
        // Painel abrindo mas ainda sem altura medida: espera para não centralizar atrás dele.
        if (expectPanel && bottomInset == 0) return
        pendingCam?.let { cam ->
            pendingCam = null
            ensureHex = null
            val target = centerFor(cam.lat, cam.lon, cam.zoom)
            if (cam.zoom != null) map.controller.animateTo(target, cam.zoom, 900L)
            else map.controller.animateTo(target)
            return
        }
        val ac = selected ?: return
        if (ensureHex != ac.hex) return
        ensureHex = null
        val (lat, lon) = predicted(ac)
        val p = map.projection.toPixels(GeoPoint(lat, lon), null)
        val m = 40 * density
        val inside = p.y > topInset + m && p.y < map.height - bottomInset - m && p.x > m && p.x < map.width - m
        if (!inside) map.controller.animateTo(centerFor(lat, lon, null))
    }

    /** Centro do mapa que deixa (lat, lon) no meio da faixa visível, no zoom de destino. */
    private fun centerFor(lat: Double, lon: Double, zoom: Double?): GeoPoint {
        val h = map.height
        val desiredY = (topInset + (h - bottomInset)) / 2.0
        val dy = h / 2.0 - desiredY
        if (kotlin.math.abs(dy) < 2) return GeoPoint(lat, lon)
        val scale = Math.pow(2.0, map.zoomLevelDouble - (zoom ?: map.zoomLevelDouble))
        val p = map.projection.toPixels(GeoPoint(lat, lon), null)
        val g = map.projection.fromPixels(p.x, (p.y + dy * scale).toInt())
        return GeoPoint(g.latitude.coerceIn(-84.0, 84.0), lon)
    }
}

@Composable
fun AtcMap(
    state: UiState,
    initial: Triple<Double, Double, Double>,
    onViewport: (Viewport) -> Unit,
    onTapAircraft: (String) -> Unit,
    onTapAirport: (String) -> Unit,
    onTapEmpty: () -> Unit,
    onUserLocation: (Double, Double) -> Unit,
    modifier: Modifier = Modifier,
    topInsetPx: Int = 0,
    bottomInsetPx: Int = 0
) {
    val ctx = LocalContext.current
    val holder = remember { MapHolder(ctx, initial) }
    holder.onViewport = onViewport
    holder.onTapEmpty = onTapEmpty
    holder.onUserLocation = onUserLocation
    holder.aircraft.onTap = onTapAircraft
    holder.airports.onTap = onTapAirport

    val lifecycle = LocalLifecycleOwner.current.lifecycle
    DisposableEffect(lifecycle) {
        val obs = LifecycleEventObserver { _, e ->
            when (e) {
                Lifecycle.Event.ON_RESUME -> { holder.map.onResume(); holder.myLocation?.enableMyLocation() }
                Lifecycle.Event.ON_PAUSE -> { holder.map.onPause(); holder.myLocation?.disableMyLocation() }
                else -> {}
            }
        }
        lifecycle.addObserver(obs)
        onDispose {
            lifecycle.removeObserver(obs)
            holder.map.onDetach()
        }
    }

    LaunchedEffect(state.locationGranted) {
        if (state.locationGranted) holder.enableMyLocation(ctx)
    }

    // Anima os aviões entre uma consulta e outra (estimativa por velocidade e rumo).
    LaunchedEffect(Unit) {
        while (true) {
            delay(1_000)
            holder.map.invalidate()
        }
    }

    AndroidView(factory = { holder.map }, modifier = modifier, update = {
        holder.apply(state)
        holder.setInsets(topInsetPx, bottomInsetPx)
    })
}

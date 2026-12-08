package br.sintonia.atc

import android.graphics.Bitmap
import android.graphics.Canvas
import android.view.View
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.runtime.Composable
import androidx.compose.runtime.SideEffect
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalView
import androidx.compose.ui.test.junit4.createComposeRule
import br.sintonia.atc.audio.AtcPlayer
import br.sintonia.atc.data.Aircraft
import br.sintonia.atc.data.Airport
import br.sintonia.atc.data.AirportFrequency
import br.sintonia.atc.data.AirportType
import br.sintonia.atc.data.Confidence
import br.sintonia.atc.data.CustomStream
import br.sintonia.atc.data.Facility
import br.sintonia.atc.data.FlightRoute
import br.sintonia.atc.data.RouteAirport
import br.sintonia.atc.data.Runway
import br.sintonia.atc.data.TrackPoint
import br.sintonia.atc.data.Tuning
import br.sintonia.atc.ui.listen.ListenScreen
import br.sintonia.atc.ui.map.MapCallbacks
import br.sintonia.atc.ui.map.MapScreen
import br.sintonia.atc.ui.panels.AirportPanelView
import br.sintonia.atc.ui.panels.AudioActions
import br.sintonia.atc.ui.panels.FlightPanelView
import br.sintonia.atc.ui.search.SearchCallbacks
import br.sintonia.atc.ui.search.SearchScreen
import br.sintonia.atc.ui.theme.SintoniaTheme
import br.sintonia.atc.ui.theme.Sky
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode
import java.io.File

/**
 * Renderiza as telas com dados de exemplo e salva PNGs em app/build/screens,
 * para revisar o layout sem precisar de um aparelho.
 */
@RunWith(RobolectricTestRunner::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = [34], qualifiers = "w400dp-h860dp-xxhdpi")
class ScreenshotTest {

    @get:Rule
    val compose = createComposeRule()

    private var root: View? = null

    private fun content(block: @Composable () -> Unit) {
        compose.mainClock.autoAdvance = false
        compose.setContent {
            val v = LocalView.current
            SideEffect { root = v }
            SintoniaTheme { block() }
        }
        compose.mainClock.advanceTimeBy(1500)
    }

    private fun shot(name: String) {
        compose.mainClock.advanceTimeBy(500)
        // Deixa terminar animações de câmera do mapa (rodam no looper principal).
        org.robolectric.Shadows.shadowOf(android.os.Looper.getMainLooper()).idleFor(java.time.Duration.ofSeconds(2))
        compose.mainClock.advanceTimeBy(500)
        val v = root!!.rootView
        val bmp = Bitmap.createBitmap(v.width, v.height, Bitmap.Config.ARGB_8888)
        v.draw(Canvas(bmp))
        val dir = File("build/screens").apply { mkdirs() }
        File(dir, "$name.png").outputStream().use { bmp.compress(Bitmap.CompressFormat.PNG, 100, it) }
    }

    private val now = System.currentTimeMillis()

    private val gru = Airport("SBGR", "São Paulo/Guarulhos–Governor André Franco Montoro International Airport", "São Paulo", -23.431274, -46.469954, 2461, AirportType.LARGE, "GRU", "BR", true)
    private val cgh = Airport("SBSP", "Congonhas–Deputado Freitas Nobre Airport", "São Paulo", -23.627657, -46.654601, 2631, AirportType.LARGE, "CGH", "BR", true)
    private val mte = Airport("SBMT", "Campo de Marte Airport", "São Paulo", -23.5091, -46.637798, 2371, AirportType.MEDIUM, "RTE", "BR", true)
    private val vcp = Airport("SBKP", "Viracopos International Airport", "Campinas", -23.007404, -47.134502, 2170, AirportType.LARGE, "VCP", "BR", true)
    private val jdi = Airport("SBJD", "Jundiaí State Airport", "Jundiaí", -23.180861, -46.943921, 2470, AirportType.SMALL, "QDV", "BR", false)

    private val ac = Aircraft(
        hex = "e48f08", callsign = "TAM3054", type = "A320", registration = "PR-MYA",
        lat = -23.47, lon = -46.62, altFt = 6200, onGround = false, groundSpeedKt = 214.0,
        trackDeg = 62.0, verticalRateFpm = -1150, squawk = "4521", category = "A3",
        typeDesc = "AIRBUS A-320", operator = "LATAM", fetchedAt = now
    )

    private val traffic = listOf(
        ac,
        ac.copy(hex = "e4a001", callsign = "GLO1702", type = "B38M", lat = -23.30, lon = -46.30, altFt = 14800, trackDeg = 230.0, verticalRateFpm = -900),
        ac.copy(hex = "e4a002", callsign = "AZU4471", type = "E295", lat = -23.62, lon = -46.66, altFt = null, onGround = true, groundSpeedKt = 12.0, trackDeg = 170.0),
        ac.copy(hex = "e4a003", callsign = "TAM8084", type = "B77W", lat = -23.43, lon = -46.40, altFt = 1500, trackDeg = 275.0, verticalRateFpm = 2200),
        ac.copy(hex = "e4a004", callsign = "AVA085", type = "B788", lat = -22.95, lon = -46.95, altFt = 24000, trackDeg = 120.0),
        ac.copy(hex = "e4a005", callsign = "PTZNE", type = "C172", category = "A1", lat = -23.52, lon = -46.80, altFt = 3500, trackDeg = 300.0),
        ac.copy(hex = "e4a006", callsign = "GLO1450", type = "B738", lat = -23.75, lon = -46.45, altFt = 9000, trackDeg = 20.0, squawk = "7700")
    )
    private val facilities = mapOf(
        "e48f08" to Facility.APPROACH, "e4a001" to Facility.CENTER, "e4a002" to Facility.GROUND,
        "e4a003" to Facility.TOWER, "e4a004" to Facility.CENTER, "e4a005" to Facility.APPROACH, "e4a006" to Facility.APPROACH
    )

    private val tuning = Tuning(
        Facility.APPROACH, "119.8", "SBGR Aproximação", Confidence.HIGH,
        "3.739 ft AGL · 14,3 NM · descendo", "SBGR", Facility.TOWER to "132.75"
    )
    private val route = FlightRoute(
        "TAM3054", "LA3054", "LATAM Airlines Brasil",
        RouteAirport("SBPA", "POA", "Salgado Filho International Airport", "Porto Alegre", "Brazil", -29.9939, -51.1711),
        RouteAirport("SBGR", "GRU", "Guarulhos", "São Paulo", "Brazil", -23.43194, -46.46778)
    )
    private val track = (0..30).map { i ->
        val f = i / 30.0
        TrackPoint(-24.6 + (ac.lat + 24.6) * f, -48.1 + (ac.lon + 48.1) * f, (30000 - 23800 * f).toInt(), now - (30 - i) * 60_000L)
    }
    private val panel = FlightPanel(
        aircraft = ac, tuning = tuning, route = route, routeLoaded = true, track = track,
        audioAirport = gru,
        streams = listOf(CustomStream("1", "SBGR Torre", "https://example.com/sbgr", "SBGR"))
    )
    private val freqs = listOf(
        AirportFrequency("SBGR", "ATIS", "ATIS", "127.75"),
        AirportFrequency("SBGR", "CLD", "CLNC DEL", "121"),
        AirportFrequency("SBGR", "GND", "GUARULHOS GROUND", "121.7"),
        AirportFrequency("SBGR", "TWR", "GUARULHOS TWR", "132.75"),
        AirportFrequency("SBGR", "APP", "SAO PAULO APP", "119.8")
    )
    private val runways = listOf(
        Runway("SBGR", "10L", "28R", 12139, "ASP", -23.434059, -46.482548, -23.425043, -46.449203),
        Runway("SBGR", "10R", "28L", 9843, "ASP", -23.438801, -46.487, -23.4312, -46.4589)
    )

    private fun audio(state: AudioUi = AudioUi()) = AudioActions(state, { _, _, _ -> }, {}, {}, {}, {})

    private val noop = MapCallbacks({}, {}, {}, {}, { _, _ -> }, {}, {}, {}, {}, { _, _, _ -> }, {}, {}, {}, {})

    private fun baseState() = UiState(
        dbReady = true, dbMessage = null,
        traffic = traffic, facilities = facilities, feedSource = "adsb.lol", feedStatus = FeedStatus.OK,
        lastUpdate = now - 3000,
        airportsInView = listOf(gru, cgh, vcp, mte, jdi), zoom = 9.0,
        nearby = listOf(gru to 9.8, cgh to 6.1, mte to 3.2, vcp to 42.0),
        favorites = listOf(gru)
    )

    @Test
    fun mapWithFlight() {
        content {
            MapScreen(baseState().copy(flight = panel), Triple(-23.5, -46.6, 9.0), noop, audio(), {}, {})
        }
        shot("01-mapa-voo")
    }

    @Test
    fun mapIdle() {
        content {
            MapScreen(baseState(), Triple(-23.5, -46.6, 9.0), noop, audio(), {}, {})
        }
        shot("02-mapa")
    }

    @Test
    fun flightPanelExpanded() {
        content {
            Box(Modifier.fillMaxSize().background(Sky.Bg)) {
                FlightPanelView(panel, false, audio(), {}, {}, {}, Modifier.align(Alignment.BottomCenter), startExpanded = true)
            }
        }
        shot("03-painel-voo")
    }

    @Test
    fun airportPanel() {
        content {
            Box(Modifier.fillMaxSize().background(Sky.Bg)) {
                AirportPanelView(
                    AirportPanel(gru, freqs, runways, emptyList(), listOf(CustomStream("1", "SBGR Torre", "https://x", "SBGR")), 37, true),
                    audio(AudioUi(AtcPlayer.State.PLAYING, AtcPlayer.NowPlaying("https://x", "SBGR Torre", "SBGR"))),
                    {}, {}, {}, {},
                    Modifier.align(Alignment.BottomCenter)
                )
            }
        }
        shot("04-painel-aeroporto")
    }

    private val searchCb = SearchCallbacks({}, {}, {}, {}, {}, { _, _ -> }, {})

    @Test
    fun searchEmpty() {
        content { SearchScreen(baseState().copy(search = SearchState(recent = listOf("TAM3054", "SBGR", "PR-MYA"))), searchCb, -23.5 to -46.6) }
        shot("05-busca")
    }

    @Test
    fun searchFlights() {
        content { SearchScreen(baseState().copy(search = SearchState(query = "GLO", flights = traffic.take(5))), searchCb, -23.5 to -46.6) }
        shot("06-busca-voos")
    }

    @Test
    fun searchAirports() {
        content {
            SearchScreen(
                baseState().copy(search = SearchState(query = "são paulo", mode = SearchMode.AIRPORTS, airports = listOf(gru, cgh, mte, vcp, jdi))),
                searchCb, -23.5 to -46.6
            )
        }
        shot("07-busca-aeroportos")
    }

    @Test
    fun listen() {
        content {
            Column(Modifier.fillMaxSize()) {
                ListenScreen(
                    baseState().copy(
                        streams = listOf(CustomStream("1", "SBGR Torre", "https://x", "SBGR"), CustomStream("2", "Meu RTL-SDR", "https://y", "SBSP")),
                        audio = AudioUi(AtcPlayer.State.PLAYING, AtcPlayer.NowPlaying("https://x", "SBGR Torre", "SBGR"))
                    ),
                    audio(AudioUi(AtcPlayer.State.PLAYING, AtcPlayer.NowPlaying("https://x", "SBGR Torre", "SBGR"))),
                    airportOf = { if (it == "SBGR") gru else cgh },
                    onOpenAirport = {}, onRemoveStream = {}
                )
            }
        }
        shot("08-ouvir")
    }
}

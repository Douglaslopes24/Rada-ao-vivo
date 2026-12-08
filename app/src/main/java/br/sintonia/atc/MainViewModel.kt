package br.sintonia.atc

import android.annotation.SuppressLint
import android.app.Application
import android.content.Context
import android.location.LocationManager
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import br.sintonia.atc.audio.AtcPlayer
import br.sintonia.atc.data.AdsbRepository
import br.sintonia.atc.data.Aircraft
import br.sintonia.atc.data.AircraftDetails
import br.sintonia.atc.data.Airport
import br.sintonia.atc.data.AirportFrequency
import br.sintonia.atc.data.AirportRepository
import br.sintonia.atc.data.AirportType
import br.sintonia.atc.data.CustomStream
import br.sintonia.atc.data.Facility
import br.sintonia.atc.data.FlightInfoRepository
import br.sintonia.atc.data.FlightRoute
import br.sintonia.atc.data.Geo
import br.sintonia.atc.data.Net
import br.sintonia.atc.data.RadioRepository
import br.sintonia.atc.data.RadioStation
import br.sintonia.atc.data.Runway
import br.sintonia.atc.data.StreamStore
import br.sintonia.atc.data.TrackPoint
import br.sintonia.atc.data.TrackStore
import br.sintonia.atc.data.Tuning
import br.sintonia.atc.logic.FacilityResolver
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.Job
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext

enum class Tab { MAP, SEARCH, LISTEN }
enum class BaseMap(val label: String) { DARK("Escuro"), LIGHT("Claro"), SATELLITE("Satélite") }
enum class SearchMode(val label: String) { FLIGHTS("Voos"), AIRPORTS("Aeroportos") }
enum class FeedStatus { LOADING, OK, ERROR }

data class Viewport(
    val north: Double, val south: Double, val east: Double, val west: Double,
    val zoom: Double, val centerLat: Double, val centerLon: Double
)

data class CameraRequest(val lat: Double, val lon: Double, val zoom: Double?, val id: Long = System.nanoTime())

data class FlightPanel(
    val aircraft: Aircraft,
    val tuning: Tuning? = null,
    val route: FlightRoute? = null,
    val routeLoaded: Boolean = false,
    val details: AircraftDetails? = null,
    val track: List<TrackPoint> = emptyList(),
    val trackFromOpenSky: Boolean = false,
    val audioAirport: Airport? = null,
    val station: RadioStation? = null,
    val streams: List<CustomStream> = emptyList(),
    val lost: Boolean = false
)

data class AirportPanel(
    val airport: Airport,
    val frequencies: List<AirportFrequency>,
    val runways: List<Runway>,
    val stations: List<RadioStation>,
    val streams: List<CustomStream>,
    val trafficNearby: Int,
    val favorite: Boolean
)

data class SearchState(
    val query: String = "",
    val mode: SearchMode = SearchMode.FLIGHTS,
    val loading: Boolean = false,
    val flights: List<Aircraft> = emptyList(),
    val airports: List<Airport> = emptyList(),
    val message: String? = null,
    val recent: List<String> = emptyList(),
    val title: String? = null
)

data class AudioUi(val state: AtcPlayer.State = AtcPlayer.State.IDLE, val now: AtcPlayer.NowPlaying? = null)

data class UiState(
    val tab: Tab = Tab.MAP,
    val dbReady: Boolean = false,
    val dbMessage: String? = "Carregando aeroportos…",
    val dbFailed: Boolean = false,
    val traffic: List<Aircraft> = emptyList(),
    val facilities: Map<String, Facility> = emptyMap(),
    val feedSource: String = "",
    val feedStatus: FeedStatus = FeedStatus.LOADING,
    val lastUpdate: Long = 0,
    val areaTooBig: Boolean = false,
    val airportsInView: List<Airport> = emptyList(),
    val runwaysInView: List<Runway> = emptyList(),
    val zoom: Double = 9.0,
    val flight: FlightPanel? = null,
    val airport: AirportPanel? = null,
    val follow: Boolean = false,
    val search: SearchState = SearchState(),
    val audio: AudioUi = AudioUi(),
    val baseMap: BaseMap = BaseMap.DARK,
    val showAirports: Boolean = true,
    val showLabels: Boolean = true,
    val camera: CameraRequest? = null,
    val streams: List<CustomStream> = emptyList(),
    val favorites: List<Airport> = emptyList(),
    val nearby: List<Pair<Airport, Double>> = emptyList(),
    val catalog: List<RadioStation> = emptyList(),
    val youtubeQuery: String? = null,
    val userLocation: Pair<Double, Double>? = null,
    val locationGranted: Boolean = false,
    val toast: String? = null
)

class MainViewModel(app: Application) : AndroidViewModel(app) {

    private val adsb = AdsbRepository()
    private val airports = AirportRepository(app)
    private val info = FlightInfoRepository()
    private val radios = RadioRepository()
    private val tracks = TrackStore()
    private val store = StreamStore(app)
    private val resolver = FacilityResolver(airports)
    val player = AtcPlayer(app)

    private val _state = MutableStateFlow(
        UiState(
            baseMap = runCatching { BaseMap.valueOf(store.baseMap) }.getOrDefault(BaseMap.DARK),
            streams = store.streams(),
            search = SearchState(recent = store.recentSearches())
        )
    )
    val state: StateFlow<UiState> = _state.asStateFlow()

    private var viewport: Viewport? = null
    private var active = true
    private var pollJob: Job? = null
    private var searchJob: Job? = null
    private var selectJob: Job? = null
    private var catalog: List<RadioStation> = emptyList()
    /** Aeronaves vindas da busca ou selecionadas fora da área visível. */
    private val pinned = LinkedHashMap<String, Aircraft>()

    val initialCamera: Triple<Double, Double, Double> =
        store.lastCamera ?: Triple(-23.4356, -46.4731, 9.0) // SBGR até saber onde você está

    init {
        player.onChange = { s, now -> _state.update { it.copy(audio = AudioUi(s, now)) } }
        viewModelScope.launch {
            val ok = airports.load { msg -> _state.update { it.copy(dbMessage = msg) } }
            _state.update {
                it.copy(
                    dbReady = ok,
                    dbFailed = !ok,
                    dbMessage = if (ok) null else "Não deu para baixar a base de aeroportos. Verifique a conexão."
                )
            }
            if (ok) {
                refreshAirportsInView()
                refreshFavorites()
                refreshNearby()
                _state.value.flight?.let { retune(it.aircraft) }
            }
        }
        viewModelScope.launch {
            catalog = radios.atcStations()
            _state.update { it.copy(catalog = catalog) }
        }
        startPolling()
    }

    // ---------------------------------------------------------------- ciclo de vida

    fun setActive(on: Boolean) {
        active = on
        if (on) startPolling()
    }

    private fun startPolling() {
        if (pollJob?.isActive == true) return
        pollJob = viewModelScope.launch {
            while (active) {
                pollOnce()
                delay(5_000) // adsb.lol e adsb.fi pedem no máximo 1 consulta/s; 5 s é educado
            }
        }
    }

    private suspend fun pollOnce() {
        val vp = viewport ?: return
        val radius = Geo.distanceNm(vp.centerLat, vp.centerLon, vp.north, vp.east)
        val tooBig = radius > 260
        val result = adsb.area(vp.centerLat, vp.centerLon, radius.toInt().coerceIn(10, 250))
        // Aeronave selecionada fora da área: busca ela direto pelo hex.
        val sel = _state.value.flight?.aircraft
        var list = result?.aircraft.orEmpty()
        val extra = ArrayList<Aircraft>()
        if (sel != null && list.none { it.hex == sel.hex }) adsb.byHex(sel.hex)?.let { extra.add(it) }
        pinned.keys.toList().forEach { hex ->
            if (list.none { it.hex == hex } && extra.none { it.hex == hex } && hex != sel?.hex) {
                // Atualiza só a selecionada; as demais fixadas expiram.
                pinned.remove(hex)
            }
        }
        list = (list + extra).take(2000)
        if (result == null && extra.isEmpty()) {
            _state.update { it.copy(feedStatus = FeedStatus.ERROR, areaTooBig = tooBig) }
            return
        }
        tracks.add(list)
        val facilities = withContext(Dispatchers.Default) {
            if (airports.ready) list.associate { it.hex to resolver.quickFacility(it) } else emptyMap()
        }
        _state.update {
            it.copy(
                traffic = list,
                facilities = facilities,
                feedSource = result?.source ?: it.feedSource,
                feedStatus = FeedStatus.OK,
                lastUpdate = System.currentTimeMillis(),
                areaTooBig = tooBig,
                airport = it.airport?.let { p -> p.copy(trafficNearby = countNear(list, p.airport)) }
            )
        }
        // Mantém o painel do voo vivo.
        _state.value.flight?.let { panel ->
            val fresh = list.firstOrNull { it.hex == panel.aircraft.hex }
            if (fresh != null) {
                val merged = mergeTrack(panel, fresh)
                _state.update { s ->
                    s.copy(flight = s.flight?.copy(aircraft = fresh, track = merged, lost = false))
                }
                retune(fresh)
                if (_state.value.follow && _state.value.tab == Tab.MAP) {
                    _state.update { s -> s.copy(camera = CameraRequest(fresh.lat, fresh.lon, null)) }
                }
            } else {
                _state.update { s -> s.copy(flight = s.flight?.copy(lost = true)) }
            }
        }
    }

    private fun countNear(list: List<Aircraft>, apt: Airport) =
        list.count { Geo.distanceNm(it.lat, it.lon, apt.lat, apt.lon) < 40 }

    // ---------------------------------------------------------------- mapa

    fun onViewport(vp: Viewport) {
        val first = viewport == null
        viewport = vp
        store.lastCamera = Triple(vp.centerLat, vp.centerLon, vp.zoom)
        _state.update { it.copy(zoom = vp.zoom) }
        refreshAirportsInView()
        refreshNearby()
        if (first) viewModelScope.launch { pollOnce() }
    }

    fun refreshNow() {
        viewModelScope.launch { pollOnce() }
    }

    private fun refreshAirportsInView() {
        val vp = viewport ?: return
        if (!airports.ready) return
        viewModelScope.launch(Dispatchers.Default) {
            val minRank = when {
                vp.zoom < 4.5 -> AirportType.LARGE.rank
                vp.zoom < 7 -> AirportType.MEDIUM.rank
                vp.zoom < 8.5 -> AirportType.SMALL.rank
                else -> AirportType.OTHER.rank
            }
            // Margem para não "piscar" ao arrastar.
            val padLat = (vp.north - vp.south) * 0.15
            val padLon = ((vp.east - vp.west).let { if (it < 0) it + 360 else it }) * 0.15
            val list = airports.inBox(
                (vp.south - padLat).coerceAtLeast(-90.0), vp.west - padLon,
                (vp.north + padLat).coerceAtMost(90.0), vp.east + padLon,
                minRank, limit = if (vp.zoom < 5) 400 else 900
            )
            val rwys = if (vp.zoom >= 10.5) list.flatMap { airports.runwaysOf(it.ident) } else emptyList()
            _state.update { it.copy(airportsInView = list, runwaysInView = rwys) }
        }
    }

    private fun refreshNearby() {
        val vp = viewport ?: return
        if (!airports.ready) return
        val (lat, lon) = _state.value.userLocation ?: (vp.centerLat to vp.centerLon)
        viewModelScope.launch(Dispatchers.Default) {
            val list = airports.nearby(lat, lon, 120.0, limit = 8)
            _state.update { it.copy(nearby = list) }
        }
    }

    fun setBaseMap(b: BaseMap) {
        store.baseMap = b.name
        _state.update { it.copy(baseMap = b) }
    }

    fun toggleAirports() = _state.update { it.copy(showAirports = !it.showAirports) }
    fun toggleLabels() = _state.update { it.copy(showLabels = !it.showLabels) }
    fun setTab(t: Tab) = _state.update { it.copy(tab = t) }
    fun consumeToast() = _state.update { it.copy(toast = null) }
    fun toggleFollow() {
        val f = !_state.value.follow
        _state.update { it.copy(follow = f) }
        if (f) _state.value.flight?.aircraft?.let { a -> moveCamera(a.lat, a.lon, null) }
    }

    fun moveCamera(lat: Double, lon: Double, zoom: Double?) =
        _state.update { it.copy(camera = CameraRequest(lat, lon, zoom)) }

    fun clearSelection() {
        selectJob?.cancel()
        _state.update { it.copy(flight = null, airport = null, follow = false) }
    }

    // ---------------------------------------------------------------- aeronave

    fun selectAircraft(hex: String) {
        val ac = _state.value.traffic.firstOrNull { it.hex == hex } ?: pinned[hex] ?: return
        selectAircraft(ac)
    }

    fun selectAircraft(ac: Aircraft, moveTo: Boolean = false) {
        selectJob?.cancel()
        tracks.add(ac)
        _state.update {
            it.copy(
                flight = FlightPanel(aircraft = ac, track = tracks.trail(ac.hex), streams = emptyList()),
                airport = null,
                tab = Tab.MAP,
                follow = false,
                traffic = if (it.traffic.none { t -> t.hex == ac.hex }) it.traffic + ac else it.traffic,
                camera = if (moveTo) CameraRequest(ac.lat, ac.lon, maxOf(it.zoom, 7.5)) else it.camera
            )
        }
        retune(ac)
        selectJob = viewModelScope.launch {
            launch {
                val route = if (ac.callsign.isNotBlank()) info.route(ac.callsign) else null
                update(ac.hex) { it.copy(route = route, routeLoaded = true) }
            }
            launch {
                val d = info.aircraft(ac.hex)
                update(ac.hex) { it.copy(details = d) }
            }
            launch {
                val path = info.openSkyTrack(ac.hex)
                if (path.size >= 2) {
                    update(ac.hex) { p ->
                        val local = tracks.trail(ac.hex)
                        val cut = local.firstOrNull()?.time ?: Long.MAX_VALUE
                        p.copy(track = path.filter { it.time < cut } + local, trackFromOpenSky = true)
                    }
                }
            }
        }
    }

    private fun update(hex: String, f: (FlightPanel) -> FlightPanel) =
        _state.update { s -> if (s.flight?.aircraft?.hex == hex) s.copy(flight = f(s.flight)) else s }

    private fun mergeTrack(panel: FlightPanel, fresh: Aircraft): List<TrackPoint> {
        val local = tracks.trail(fresh.hex)
        if (!panel.trackFromOpenSky) return local
        val cut = local.firstOrNull()?.time ?: Long.MAX_VALUE
        return panel.track.filter { it.time < cut } + local
    }

    private fun retune(ac: Aircraft) {
        if (!airports.ready) return
        viewModelScope.launch(Dispatchers.Default) {
            val tuning = resolver.resolve(ac)
            val apt = tuning.airportIdent?.let { airports.airport(it) }
                ?: airports.nearest(ac.lat, ac.lon, 120.0) { it.hasTower && it.type.rank >= AirportType.MEDIUM.rank }
            val station = radios.match(catalog, apt, tuning.facility)
            val streams = apt?.let { a -> _state.value.streams.filter { it.airportIdent.equals(a.ident, true) } }.orEmpty()
            update(ac.hex) { it.copy(tuning = tuning, audioAirport = apt, station = station, streams = streams) }
        }
    }

    // ---------------------------------------------------------------- aeroporto

    fun selectAirport(ident: String, moveTo: Boolean = false) {
        val apt = airports.airport(ident) ?: return
        selectJob?.cancel()
        _state.update {
            it.copy(
                airport = buildAirportPanel(apt),
                flight = null,
                follow = false,
                tab = Tab.MAP,
                camera = if (moveTo) CameraRequest(apt.lat, apt.lon, maxOf(it.zoom, 10.5)) else it.camera
            )
        }
    }

    private fun buildAirportPanel(apt: Airport) = AirportPanel(
        airport = apt,
        frequencies = airports.frequenciesOf(apt.ident).sortedBy { freqOrder(it.type) },
        runways = airports.runwaysOf(apt.ident),
        stations = radios.forAirport(catalog, apt),
        streams = _state.value.streams.filter { it.airportIdent.equals(apt.ident, true) },
        trafficNearby = countNear(_state.value.traffic, apt),
        favorite = apt.ident in store.favorites()
    )

    private fun freqOrder(t: String) = when (t) {
        "ATIS" -> 0; "CLD", "DEL" -> 1; "GND" -> 2; "TWR" -> 3; "APP", "A/D", "ARR" -> 4; "DEP" -> 5
        "CNTR", "ACC" -> 6; "CTAF", "AFIS", "RDO", "UNIC" -> 7; else -> 9
    }

    fun toggleFavorite(ident: String) {
        store.toggleFavorite(ident)
        refreshFavorites()
        _state.update { s -> s.copy(airport = s.airport?.let { if (it.airport.ident == ident) buildAirportPanel(it.airport) else it }) }
    }

    private fun refreshFavorites() {
        val favs = store.favorites().mapNotNull { airports.airport(it) }.sortedBy { it.ident }
        _state.update { it.copy(favorites = favs) }
    }

    // ---------------------------------------------------------------- busca

    fun setSearchMode(m: SearchMode) {
        _state.update { it.copy(search = it.search.copy(mode = m)) }
        onQuery(_state.value.search.query)
    }

    fun onQuery(q: String) {
        _state.update { it.copy(search = it.search.copy(query = q, message = null, title = null)) }
        searchJob?.cancel()
        val query = q.trim()
        if (query.length < 2) {
            _state.update { it.copy(search = it.search.copy(flights = emptyList(), airports = emptyList(), loading = false)) }
            return
        }
        searchJob = viewModelScope.launch {
            if (_state.value.search.mode == SearchMode.AIRPORTS) {
                delay(150)
                val res = withContext(Dispatchers.Default) { airports.search(query) }
                _state.update {
                    it.copy(search = it.search.copy(
                        airports = res, loading = false,
                        message = if (res.isEmpty()) {
                            if (airports.ready) "Nenhum aeroporto com \"$query\"." else "A base de aeroportos ainda está carregando."
                        } else null
                    ))
                }
            } else {
                // Primeiro o que já está na tela, na hora; depois a busca global.
                val up = query.uppercase().replace(" ", "")
                val local = _state.value.traffic.filter {
                    it.callsign.startsWith(up) || it.registration.replace("-", "").startsWith(up.replace("-", "")) ||
                        it.hex.equals(up, true)
                }
                _state.update { it.copy(search = it.search.copy(flights = local, loading = true)) }
                delay(600)
                searchFlights(query, local)
            }
        }
    }

    fun submitSearch() {
        val q = _state.value.search.query.trim()
        if (q.length >= 2) {
            _state.update { it.copy(search = it.search.copy(recent = store.pushRecent(q))) }
        }
    }

    fun clearRecent() {
        store.clearRecent()
        _state.update { it.copy(search = it.search.copy(recent = emptyList())) }
    }

    private suspend fun searchFlights(query: String, local: List<Aircraft>) {
        val up = query.uppercase().replace(" ", "")
        val found = LinkedHashMap<String, Aircraft>()
        local.forEach { found[it.hex] = it }
        adsb.search(up).forEach { found[it.hex] = it }
        // Matrícula sem hífen: PRMYA -> PR-MYA, GEUUA -> G-EUUA.
        if (found.isEmpty() && up.matches(Regex("[A-Z]{4,6}"))) {
            listOf(up.substring(0, 2) + "-" + up.substring(2), up.substring(0, 1) + "-" + up.substring(1))
                .forEach { v -> adsb.search(v).forEach { found[it.hex] = it } }
        }
        // Número de voo comercial (LA3054) -> indicativo ICAO (TAM3054).
        if (found.isEmpty() && up.matches(Regex("[A-Z0-9]{2}\\d{1,4}[A-Z]?"))) {
            info.callsignVariants(up).forEach { v -> adsb.search(v).forEach { found[it.hex] = it } }
        }
        val list = found.values.toList()
        list.forEach { pinned[it.hex] = it }
        _state.update {
            it.copy(search = it.search.copy(
                flights = list,
                loading = false,
                message = if (list.isEmpty())
                    "Nenhum voo no ar com \"$query\" agora. Dá para buscar pelo indicativo (TAM3054), número do voo (LA3054), matrícula (PR-XYZ), código hex ou modelo (A320, B738)."
                else null
            ))
        }
    }

    /** Atalhos: emergências, militares, modelos especiais. */
    fun quickSearch(title: String, path: String) {
        searchJob?.cancel()
        _state.update { it.copy(search = it.search.copy(mode = SearchMode.FLIGHTS, loading = true, title = title, query = "", message = null)) }
        searchJob = viewModelScope.launch(Dispatchers.IO) {
            val list = Net.get("https://api.adsb.lol/v2/$path")?.let { runCatching { adsb.parse(it) }.getOrNull() }.orEmpty()
            list.forEach { pinned[it.hex] = it }
            _state.update {
                it.copy(search = it.search.copy(
                    flights = list.sortedBy { a -> a.callsign.ifBlank { "~" } }, loading = false,
                    message = if (list.isEmpty()) "Nada no ar agora em \"$title\"." else null
                ))
            }
        }
    }

    fun openFlightFromSearch(ac: Aircraft) {
        pinned[ac.hex] = ac
        submitSearch()
        selectAircraft(ac, moveTo = true)
    }

    fun openAirportFromSearch(apt: Airport) {
        submitSearch()
        selectAirport(apt.ident, moveTo = true)
    }

    // ---------------------------------------------------------------- áudio

    fun playStream(url: String, title: String, subtitle: String) = player.toggle(url, title, subtitle)
    fun stopAudio() = player.stop()
    fun openYouTube(query: String?) = _state.update { it.copy(youtubeQuery = query) }

    fun addStream(name: String, url: String, airportIdent: String) {
        val u = url.trim()
        if (!u.startsWith("http://") && !u.startsWith("https://")) {
            _state.update { it.copy(toast = "O endereço precisa começar com http:// ou https://") }
            return
        }
        val list = store.addStream(name.trim().ifBlank { airportIdent.uppercase().ifBlank { "Minha escuta" } }, u, airportIdent.trim().uppercase())
        _state.update { s ->
            s.copy(
                streams = list,
                toast = "Escuta salva",
                airport = s.airport?.let { buildAirportPanel(it.airport).copy(streams = list.filter { st -> st.airportIdent.equals(it.airport.ident, true) }) }
            )
        }
        _state.value.flight?.aircraft?.let { retune(it) }
    }

    fun removeStream(id: String) {
        val list = store.removeStream(id)
        _state.update { s ->
            s.copy(
                streams = list,
                airport = s.airport?.copy(streams = list.filter { st -> st.airportIdent.equals(s.airport.airport.ident, true) })
            )
        }
    }

    fun airportByIdent(ident: String): Airport? = airports.airport(ident)

    // ---------------------------------------------------------------- localização

    fun onLocationPermission(granted: Boolean) {
        _state.update { it.copy(locationGranted = granted) }
        if (granted) {
            val loc = lastKnownLocation()
            if (loc != null) {
                _state.update { it.copy(userLocation = loc) }
                // Primeira abertura (sem câmera salva): vai para onde você está.
                if (store.lastCamera == null || viewport == null) moveCamera(loc.first, loc.second, 9.0)
                refreshNearby()
            }
        }
    }

    fun onUserLocation(lat: Double, lon: Double) {
        val first = _state.value.userLocation == null
        _state.update { it.copy(userLocation = lat to lon) }
        if (first) refreshNearby()
    }

    fun locateMe(): Boolean {
        val loc = _state.value.userLocation ?: lastKnownLocation()
        if (loc == null) {
            _state.update { it.copy(toast = if (_state.value.locationGranted) "Procurando sua posição…" else "Permita a localização para centralizar em você") }
            return false
        }
        _state.update { it.copy(userLocation = loc) }
        moveCamera(loc.first, loc.second, maxOf(_state.value.zoom, 9.0))
        return true
    }

    @SuppressLint("MissingPermission")
    private fun lastKnownLocation(): Pair<Double, Double>? {
        val ctx: Context = getApplication()
        return try {
            val lm = ctx.getSystemService(Context.LOCATION_SERVICE) as? LocationManager ?: return null
            lm.getProviders(true)
                .mapNotNull { runCatching { lm.getLastKnownLocation(it) }.getOrNull() }
                .maxByOrNull { it.time }
                ?.let { it.latitude to it.longitude }
        } catch (e: SecurityException) {
            null
        }
    }

    override fun onCleared() {
        player.release()
        super.onCleared()
    }
}

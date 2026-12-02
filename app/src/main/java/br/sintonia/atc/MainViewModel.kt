package br.sintonia.atc

import android.annotation.SuppressLint
import android.app.Application
import android.content.Context
import android.location.LocationManager
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import br.sintonia.atc.audio.AtcPlayer
import br.sintonia.atc.data.Aircraft
import br.sintonia.atc.data.AdsbRepository
import br.sintonia.atc.data.FrequencyRepository
import br.sintonia.atc.data.RadioRepository
import br.sintonia.atc.data.RadioStation
import br.sintonia.atc.data.Tuning
import br.sintonia.atc.logic.FacilityResolver
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch

data class UiState(
    val center: Pair<Double, Double> = -23.4356 to -46.4731, // SBGR, até saber onde você está
    val centerLabel: String = "SBGR · Guarulhos",
    val traffic: List<Aircraft> = emptyList(),
    val selected: Aircraft? = null,
    val tuning: Tuning? = null,
    val station: RadioStation? = null,
    val audio: AtcPlayer.State = AtcPlayer.State.IDLE,
    val status: String = "Iniciando…",
    val freqsReady: Boolean = false
)

class MainViewModel(app: Application) : AndroidViewModel(app) {

    private val adsb = AdsbRepository()
    private val freqs = FrequencyRepository(app)
    private val radios = RadioRepository()
    private val resolver = FacilityResolver(freqs)
    val player = AtcPlayer(app)

    private var stations: List<RadioStation> = emptyList()

    private val _state = MutableStateFlow(UiState())
    val state: StateFlow<UiState> = _state.asStateFlow()

    init {
        player.onStateChange = { s -> _state.value = _state.value.copy(audio = s) }
        useDeviceLocation()
        viewModelScope.launch {
            val ok = freqs.load { msg -> _state.value = _state.value.copy(status = msg) }
            _state.value = _state.value.copy(
                freqsReady = ok,
                status = if (ok) "Pronto" else "Sem frequências: verifique a conexão"
            )
        }
        viewModelScope.launch { stations = radios.atcStations("BR") }
        viewModelScope.launch { pollLoop() }
    }

    /** adsb.lol e airplanes.live pedem no máximo uma consulta por segundo. 5 s é educado. */
    private suspend fun pollLoop() {
        while (true) {
            val (lat, lon) = _state.value.center
            val list = adsb.nearby(lat, lon, radiusNm = 40)
            if (list.isNotEmpty()) {
                val keep = _state.value.selected?.hex
                val refreshed = list.firstOrNull { it.hex == keep }
                _state.value = _state.value.copy(
                    traffic = list.sortedBy { it.callsign },
                    selected = refreshed ?: _state.value.selected,
                    status = "${list.size} tráfegos"
                )
                refreshed?.let { retune(it) }
            } else {
                _state.value = _state.value.copy(status = "Sem retorno das fontes de ADS-B")
            }
            delay(5_000)
        }
    }

    fun select(ac: Aircraft) {
        _state.value = _state.value.copy(selected = ac)
        retune(ac)
    }

    private fun retune(ac: Aircraft) {
        if (!freqs.ready) return
        val tuning = resolver.resolve(ac)
        val station = radios.match(stations, tuning.airportIdent, tuning.facility)
        _state.value = _state.value.copy(tuning = tuning, station = station)
    }

    fun toggleAudio() {
        val url = _state.value.station?.streamUrl ?: return
        if (player.currentUrl == url && player.state == AtcPlayer.State.PLAYING) player.stop()
        else player.play(url)
    }

    @SuppressLint("MissingPermission")
    private fun useDeviceLocation() {
        val ctx: Context = getApplication()
        try {
            val lm = ctx.getSystemService(Context.LOCATION_SERVICE) as? LocationManager ?: return
            val last = lm.getProviders(true)
                .mapNotNull { runCatching { lm.getLastKnownLocation(it) }.getOrNull() }
                .maxByOrNull { it.time } ?: return
            _state.value = _state.value.copy(
                center = last.latitude to last.longitude,
                centerLabel = "Sua posição"
            )
        } catch (e: SecurityException) {
            // Sem permissão: segue com SBGR. O app não depende disso.
        }
    }

    override fun onCleared() {
        player.release()
        super.onCleared()
    }
}

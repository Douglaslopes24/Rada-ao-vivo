package br.sintonia.atc.audio

import android.content.ComponentName
import android.content.Context
import androidx.core.content.ContextCompat
import androidx.media3.common.MediaItem
import androidx.media3.common.MediaMetadata
import androidx.media3.common.PlaybackException
import androidx.media3.common.Player
import androidx.media3.session.MediaController
import androidx.media3.session.SessionToken

/**
 * Lado do app do player: conversa com o [PlaybackService] por um
 * MediaController. As escutas são de voluntários e caem com frequência, então
 * o estado de erro faz parte da operação normal e aparece na tela.
 */
class AtcPlayer(context: Context) {

    enum class State { IDLE, BUFFERING, PLAYING, ERROR }

    data class NowPlaying(val url: String, val title: String, val subtitle: String)

    var state: State = State.IDLE
        private set
    var now: NowPlaying? = null
        private set
    val currentUrl: String? get() = now?.url

    var onChange: ((State, NowPlaying?) -> Unit)? = null

    private var controller: MediaController? = null
    private var pending: NowPlaying? = null

    private val future = MediaController.Builder(
        context,
        SessionToken(context, ComponentName(context, PlaybackService::class.java))
    ).buildAsync()

    private val listener = object : Player.Listener {
        override fun onPlaybackStateChanged(playbackState: Int) = sync()
        override fun onIsPlayingChanged(isPlaying: Boolean) = sync()
        override fun onPlayerError(error: PlaybackException) {
            set(State.ERROR)
        }
    }

    init {
        future.addListener({
            val c = runCatching { future.get() }.getOrNull() ?: return@addListener
            controller = c
            c.addListener(listener)
            // Se o serviço já estava tocando (app reaberto), recupera o que era.
            c.currentMediaItem?.let { item ->
                now = NowPlaying(
                    item.mediaId,
                    item.mediaMetadata.title?.toString().orEmpty(),
                    item.mediaMetadata.artist?.toString().orEmpty()
                )
            }
            sync()
            pending?.let { play(it.url, it.title, it.subtitle) }
            pending = null
        }, ContextCompat.getMainExecutor(context))
    }

    private fun sync() {
        val c = controller ?: return
        if (state == State.ERROR && c.playbackState == Player.STATE_IDLE) return
        set(
            when {
                c.isPlaying -> State.PLAYING
                c.playbackState == Player.STATE_BUFFERING && c.playWhenReady -> State.BUFFERING
                else -> State.IDLE
            }
        )
    }

    private fun set(s: State) {
        state = s
        onChange?.invoke(s, now)
    }

    fun play(url: String, title: String, subtitle: String = "Escuta ao vivo") {
        val np = NowPlaying(url, title, subtitle)
        now = np
        val c = controller
        if (c == null) {
            pending = np
            set(State.BUFFERING)
            return
        }
        val item = MediaItem.Builder()
            .setUri(url)
            .setMediaId(url)
            .setMediaMetadata(
                MediaMetadata.Builder()
                    .setTitle(title)
                    .setArtist(subtitle)
                    .setStation(title)
                    .build()
            )
            .build()
        state = State.BUFFERING
        c.setMediaItem(item)
        c.prepare()
        c.play()
        set(State.BUFFERING)
    }

    fun toggle(url: String, title: String, subtitle: String = "Escuta ao vivo") {
        if (now?.url == url && (state == State.PLAYING || state == State.BUFFERING)) stop()
        else play(url, title, subtitle)
    }

    fun stop() {
        controller?.run {
            stop()
            clearMediaItems()
        }
        pending = null
        now = null
        set(State.IDLE)
    }

    fun release() {
        controller?.removeListener(listener)
        MediaController.releaseFuture(future)
    }
}

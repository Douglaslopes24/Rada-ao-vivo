package br.sintonia.atc.audio

import android.content.Context
import androidx.annotation.OptIn
import androidx.media3.common.util.UnstableApi
import androidx.media3.common.MediaItem
import androidx.media3.common.PlaybackException
import androidx.media3.common.Player
import androidx.media3.exoplayer.ExoPlayer

/**
 * Toca o stream de uma escuta. São streams de Icecast ou Shoutcast comuns, de
 * voluntários, então caem com frequência: o estado de erro faz parte da
 * operação normal e precisa aparecer na tela.
 */
@OptIn(UnstableApi::class)
class AtcPlayer(context: Context) {

    enum class State { IDLE, BUFFERING, PLAYING, ERROR }

    private val player = ExoPlayer.Builder(context).build()
    var state: State = State.IDLE
        private set
    var currentUrl: String? = null
        private set
    var onStateChange: ((State) -> Unit)? = null

    init {
        player.addListener(object : Player.Listener {
            override fun onPlaybackStateChanged(playbackState: Int) {
                state = when (playbackState) {
                    Player.STATE_BUFFERING -> State.BUFFERING
                    Player.STATE_READY -> if (player.playWhenReady) State.PLAYING else State.IDLE
                    Player.STATE_IDLE, Player.STATE_ENDED -> State.IDLE
                    else -> state
                }
                onStateChange?.invoke(state)
            }

            override fun onPlayerError(error: PlaybackException) {
                state = State.ERROR
                onStateChange?.invoke(state)
            }
        })
    }

    fun play(url: String) {
        if (currentUrl == url && state == State.PLAYING) return
        currentUrl = url
        player.setMediaItem(MediaItem.fromUri(url))
        player.prepare()
        player.playWhenReady = true
    }

    fun stop() {
        player.stop()
        player.clearMediaItems()
        currentUrl = null
        state = State.IDLE
        onStateChange?.invoke(state)
    }

    fun release() = player.release()
}

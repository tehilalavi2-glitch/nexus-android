package com.nexus.mydigitalworld.data

import android.content.Context
import android.media.AudioAttributes
import android.media.AudioFormat
import android.media.AudioTrack
import android.media.MediaPlayer
import android.media.ToneGenerator
import android.media.AudioManager
import android.net.Uri
import kotlin.math.PI
import kotlin.math.sin

data class TrackItem(
    val id: String,
    val title: String,
    val artist: String,
    val uriString: String = "",
    val isAmbient: Boolean = false,
    val baseFreqHz: Double = 220.0
)

class NexusAudioPlayer(private val context: Context) {
    private var mediaPlayer: MediaPlayer? = null
    private var ambientTrack: AudioTrack? = null
    private var ambientThread: Thread? = null

    @Volatile
    private var playingAmbient = false

    fun playToneBeep(kind: String = "tap") {
        try {
            val tg = ToneGenerator(AudioManager.STREAM_NOTIFICATION, 40)
            val tone = when (kind) {
                "alarm" -> ToneGenerator.TONE_CDMA_ALERT_CALL_GUARD
                "success" -> ToneGenerator.TONE_PROP_ACK
                else -> ToneGenerator.TONE_PROP_BEEP
            }
            tg.startTone(tone, if (kind == "alarm") 800 else 70)
        } catch (_: Exception) {
        }
    }

    fun playTrack(track: TrackItem, volume: Float, onComplete: () -> Unit) {
        stop()
        if (track.isAmbient) {
            startAmbientLoop(track.baseFreqHz, volume)
            return
        }
        if (track.uriString.isBlank()) return
        try {
            val mp = MediaPlayer().apply {
                setAudioAttributes(
                    AudioAttributes.Builder()
                        .setUsage(AudioAttributes.USAGE_MEDIA)
                        .setContentType(AudioAttributes.CONTENT_TYPE_MUSIC)
                        .build()
                )
                setDataSource(context, Uri.parse(track.uriString))
                setVolume(volume, volume)
                setOnCompletionListener { onComplete() }
                prepare()
                start()
            }
            mediaPlayer = mp
        } catch (_: Exception) {
        }
    }

    private fun startAmbientLoop(freq: Double, volume: Float) {
        playingAmbient = true
        val sampleRate = 22050
        val bufferSize = AudioTrack.getMinBufferSize(
            sampleRate,
            AudioFormat.CHANNEL_OUT_MONO,
            AudioFormat.ENCODING_PCM_16BIT
        ).coerceAtLeast(2048)

        val track = AudioTrack.Builder()
            .setAudioAttributes(
                AudioAttributes.Builder()
                    .setUsage(AudioAttributes.USAGE_MEDIA)
                    .setContentType(AudioAttributes.CONTENT_TYPE_MUSIC)
                    .build()
            )
            .setAudioFormat(
                AudioFormat.Builder()
                    .setEncoding(AudioFormat.ENCODING_PCM_16BIT)
                    .setSampleRate(sampleRate)
                    .setChannelMask(AudioFormat.CHANNEL_OUT_MONO)
                    .build()
            )
            .setBufferSizeInBytes(bufferSize)
            .setTransferMode(AudioTrack.MODE_STREAM)
            .build()

        track.setVolume(volume * 0.25f)
        track.play()
        ambientTrack = track

        ambientThread = Thread {
            val buf = ShortArray(1024)
            var phase = 0.0
            var lfoPhase = 0.0
            while (playingAmbient) {
                for (i in buf.indices) {
                    val env = 0.55 + 0.45 * sin(lfoPhase)
                    val s = sin(phase) * 0.6 + sin(phase * 1.5) * 0.25 + sin(phase * 2.0) * 0.15
                    buf[i] = (s * env * 12000.0).toInt().toShort()
                    phase += 2.0 * PI * freq / sampleRate
                    lfoPhase += 2.0 * PI * 0.18 / sampleRate
                }
                try {
                    track.write(buf, 0, buf.size)
                } catch (_: Exception) {
                    break
                }
            }
        }.also { it.start() }
    }

    fun setVolume(v: Float) {
        val clamped = v.coerceIn(0f, 1f)
        try {
            mediaPlayer?.setVolume(clamped, clamped)
            ambientTrack?.setVolume(clamped * 0.25f)
        } catch (_: Exception) {
        }
    }

    fun pause() {
        try {
            mediaPlayer?.pause()
            if (playingAmbient) stop()
        } catch (_: Exception) {
        }
    }

    fun resume() {
        try {
            mediaPlayer?.start()
        } catch (_: Exception) {
        }
    }

    fun currentPositionMs(): Int = try { mediaPlayer?.currentPosition ?: 0 } catch (_: Exception) { 0 }
    fun durationMs(): Int = try { mediaPlayer?.duration ?: 0 } catch (_: Exception) { 0 }
    fun seekToMs(ms: Int) {
        try { mediaPlayer?.seekTo(ms) } catch (_: Exception) {}
    }

    fun stop() {
        playingAmbient = false
        try {
            ambientThread?.join(120)
        } catch (_: Exception) {
        }
        ambientThread = null
        try {
            ambientTrack?.stop()
            ambientTrack?.release()
        } catch (_: Exception) {
        }
        ambientTrack = null
        try {
            mediaPlayer?.stop()
            mediaPlayer?.release()
        } catch (_: Exception) {
        }
        mediaPlayer = null
    }
}

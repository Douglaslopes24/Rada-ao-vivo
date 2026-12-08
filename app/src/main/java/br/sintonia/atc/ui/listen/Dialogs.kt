package br.sintonia.atc.ui.listen

import android.annotation.SuppressLint
import android.content.Intent
import android.net.Uri
import android.webkit.WebChromeClient
import android.webkit.WebResourceRequest
import android.webkit.WebView
import android.webkit.WebViewClient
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
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.automirrored.filled.OpenInNew
import androidx.compose.material.icons.filled.Close
import androidx.compose.material.icons.filled.LiveTv
import androidx.compose.material3.Icon
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.input.KeyboardCapitalization
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.viewinterop.AndroidView
import androidx.compose.ui.window.Dialog
import androidx.compose.ui.window.DialogProperties
import br.sintonia.atc.data.Airport
import br.sintonia.atc.data.AudioLinks
import br.sintonia.atc.ui.theme.Sky

/** Abre um link fora do app (navegador ou app do YouTube). */
fun openExternal(ctx: android.content.Context, url: String) {
    runCatching {
        ctx.startActivity(Intent(Intent.ACTION_VIEW, Uri.parse(url)).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
    }
}

/**
 * Lives do YouTube dentro do app, sem chave de API: a própria busca mobile do
 * YouTube, já filtrada para "ao vivo", num WebView. Dá para abrir no app do
 * YouTube para ouvir com a tela apagada (o WebView para quando sai do app).
 */
@SuppressLint("SetJavaScriptEnabled")
@Composable
fun YouTubeDialog(query: String, onClose: () -> Unit) {
    val ctx = LocalContext.current
    var progress by remember { mutableIntStateOf(0) }
    var web by remember { mutableStateOf<WebView?>(null) }
    Dialog(
        onDismissRequest = { if (web?.canGoBack() == true) web?.goBack() else onClose() },
        properties = DialogProperties(usePlatformDefaultWidth = false, decorFitsSystemWindows = false)
    ) {
        Column(Modifier.fillMaxSize().background(Sky.Bg).statusBarsPadding()) {
            Row(
                Modifier.fillMaxWidth().padding(horizontal = 8.dp, vertical = 6.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                Box(Modifier.size(40.dp).clip(CircleShape).clickable {
                    if (web?.canGoBack() == true) web?.goBack() else onClose()
                }, contentAlignment = Alignment.Center) {
                    Icon(Icons.AutoMirrored.Filled.ArrowBack, "Voltar", tint = Sky.Text)
                }
                Icon(Icons.Filled.LiveTv, null, tint = Sky.Red, modifier = Modifier.padding(start = 4.dp).size(20.dp))
                Spacer(Modifier.width(8.dp))
                Column(Modifier.weight(1f)) {
                    Text("Ao vivo no YouTube", color = Sky.Text, style = MaterialTheme.typography.titleSmall)
                    Text(query, color = Sky.TextDim, style = MaterialTheme.typography.bodySmall, maxLines = 1, overflow = TextOverflow.Ellipsis)
                }
                TextButton(onClick = {
                    val current = web?.url
                    openExternal(ctx, if (current != null && current.contains("watch")) current else AudioLinks.youTubeAppSearch(query))
                }) {
                    Icon(Icons.AutoMirrored.Filled.OpenInNew, null, tint = Sky.Cyan, modifier = Modifier.size(16.dp))
                    Spacer(Modifier.width(6.dp))
                    Text("App", color = Sky.Cyan)
                }
                Box(Modifier.size(40.dp).clip(CircleShape).clickable(onClick = onClose), contentAlignment = Alignment.Center) {
                    Icon(Icons.Filled.Close, "Fechar", tint = Sky.TextDim)
                }
            }
            if (progress in 1..99) LinearProgressIndicator(progress = { progress / 100f }, color = Sky.Red, trackColor = Sky.Surface, modifier = Modifier.fillMaxWidth().height(2.dp))
            AndroidView(
                factory = { c ->
                    WebView(c).apply {
                        settings.javaScriptEnabled = true
                        settings.domStorageEnabled = true
                        settings.mediaPlaybackRequiresUserGesture = false
                        setBackgroundColor(android.graphics.Color.BLACK)
                        webChromeClient = object : WebChromeClient() {
                            override fun onProgressChanged(view: WebView?, newProgress: Int) { progress = newProgress }
                        }
                        webViewClient = object : WebViewClient() {
                            override fun shouldOverrideUrlLoading(view: WebView, request: WebResourceRequest): Boolean {
                                val u = request.url.toString()
                                val host = request.url.host.orEmpty()
                                if (u.startsWith("intent:") || u.startsWith("vnd.youtube")) {
                                    openExternal(c, u.replaceFirst("intent:", "https:")); return true
                                }
                                // Mantém só o YouTube dentro; o resto abre fora.
                                if (!host.endsWith("youtube.com") && !host.endsWith("google.com") && !host.endsWith("youtu.be")) {
                                    openExternal(c, u); return true
                                }
                                return false
                            }
                        }
                        loadUrl(AudioLinks.youTubeLiveSearch(query))
                        web = this
                    }
                },
                onRelease = { it.destroy() },
                modifier = Modifier.fillMaxSize()
            )
        }
    }
}

@Composable
fun AddStreamDialog(preset: Airport?, onDismiss: () -> Unit, onSave: (name: String, url: String, airport: String) -> Unit) {
    var name by remember { mutableStateOf(preset?.let { "${it.ident} Torre" } ?: "") }
    var url by remember { mutableStateOf("") }
    var apt by remember { mutableStateOf(preset?.ident ?: "") }
    Dialog(onDismissRequest = onDismiss) {
        Column(
            Modifier.fillMaxWidth().clip(RoundedCornerShape(24.dp)).background(Sky.Surface)
                .border(1.dp, Sky.Outline, RoundedCornerShape(24.dp)).padding(20.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            Text("Adicionar escuta", style = MaterialTheme.typography.titleLarge, color = Sky.Text)
            Text(
                "Endereço de um stream de áudio ao vivo (Icecast, Shoutcast, MP3/AAC ou HLS .m3u8). Fica salvo só no seu aparelho.",
                style = MaterialTheme.typography.bodySmall, color = Sky.TextDim
            )
            val colors = OutlinedTextFieldDefaults.colors(
                focusedBorderColor = Sky.Cyan, unfocusedBorderColor = Sky.Outline,
                focusedLabelColor = Sky.Cyan, unfocusedLabelColor = Sky.TextDim,
                cursorColor = Sky.Cyan, focusedTextColor = Sky.Text, unfocusedTextColor = Sky.Text
            )
            OutlinedTextField(
                url, { url = it }, label = { Text("URL do stream") }, singleLine = true, colors = colors,
                placeholder = { Text("https://…/stream", color = Sky.TextFaint) },
                keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Uri, autoCorrectEnabled = false),
                modifier = Modifier.fillMaxWidth()
            )
            OutlinedTextField(name, { name = it }, label = { Text("Nome") }, singleLine = true, colors = colors, modifier = Modifier.fillMaxWidth())
            OutlinedTextField(
                apt, { apt = it.uppercase().take(6) }, label = { Text("Aeroporto (ICAO, opcional)") }, singleLine = true, colors = colors,
                keyboardOptions = KeyboardOptions(capitalization = KeyboardCapitalization.Characters, autoCorrectEnabled = false),
                modifier = Modifier.fillMaxWidth()
            )
            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.End) {
                TextButton(onClick = onDismiss) { Text("Cancelar", color = Sky.TextDim) }
                Spacer(Modifier.width(8.dp))
                TextButton(onClick = { onSave(name, url, apt) }, enabled = url.isNotBlank()) {
                    Text("Salvar", color = if (url.isNotBlank()) Sky.Cyan else Sky.TextFaint)
                }
            }
        }
    }
}

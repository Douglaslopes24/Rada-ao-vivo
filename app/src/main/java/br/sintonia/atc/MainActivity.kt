package br.sintonia.atc

import android.Manifest
import android.content.pm.PackageManager
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.runtime.getValue
import androidx.compose.ui.graphics.Color
import androidx.core.view.WindowCompat
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.lifecycle.viewmodel.compose.viewModel
import br.sintonia.atc.ui.RadarScreen

class MainActivity : ComponentActivity() {

    private val askLocation =
        registerForActivityResult(ActivityResultContracts.RequestPermission()) { }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        WindowCompat.setDecorFitsSystemWindows(window, true)

        // Só para centralizar o radar onde você está. Negar não quebra nada:
        // o app cai para Guarulhos e segue funcionando.
        if (checkSelfPermission(Manifest.permission.ACCESS_COARSE_LOCATION)
            != PackageManager.PERMISSION_GRANTED
        ) askLocation.launch(Manifest.permission.ACCESS_COARSE_LOCATION)

        setContent {
            val vm: MainViewModel = viewModel()
            val state by vm.state.collectAsStateWithLifecycle()
            RadarScreen(
                state = state,
                onSelect = vm::select,
                onToggleAudio = vm::toggleAudio
            )
        }
    }
}

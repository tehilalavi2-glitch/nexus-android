package com.nexus.mydigitalworld

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.BackHandler
import androidx.activity.compose.setContent
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.platform.LocalLayoutDirection
import androidx.compose.ui.unit.LayoutDirection
import androidx.lifecycle.viewmodel.compose.viewModel
import com.nexus.mydigitalworld.ui.NexusApp
import com.nexus.mydigitalworld.ui.NexusViewModel
import com.nexus.mydigitalworld.ui.theme.NexusTheme

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContent {
            val vm: NexusViewModel = viewModel()
            val prefs by vm.prefs.collectAsState()

            BackHandler(enabled = vm.activeRoute != "home" || vm.searchOpen) {
                if (vm.searchOpen) vm.searchOpen = false else vm.goBack()
            }

            CompositionLocalProvider(LocalLayoutDirection provides LayoutDirection.Rtl) {
                NexusTheme(accentKey = prefs.accent, fontScaleMode = prefs.fontScale) {
                    NexusApp(vm = vm)
                }
            }
        }
    }
}

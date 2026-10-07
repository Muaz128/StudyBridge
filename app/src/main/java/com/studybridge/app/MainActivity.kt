package com.studybridge.app

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.activity.viewModels
import com.studybridge.app.ui.StudyBridgeApp
import com.studybridge.app.ui.theme.StudyBridgeTheme
import com.studybridge.app.data.StudyBridgeRoom
import androidx.lifecycle.ViewModel
import androidx.lifecycle.ViewModelProvider

class MainActivity : ComponentActivity() {
    private val viewModel by viewModels<StudyBridgeViewModel> {
        object : ViewModelProvider.Factory {
            @Suppress("UNCHECKED_CAST")
            override fun <T : ViewModel> create(modelClass: Class<T>): T =
                StudyBridgeViewModel(applicationContext, StudyBridgeRoom.create(applicationContext)) as T
        }
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        setContent {
            StudyBridgeTheme(darkTheme = viewModel.darkMode) {
                StudyBridgeApp(viewModel)
            }
        }
    }
}

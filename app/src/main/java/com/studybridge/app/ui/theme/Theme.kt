package com.studybridge.app.ui.theme

import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color

private val LightColors = lightColorScheme(
    primary = Color(0xFF1E5A78),
    onPrimary = Color.White,
    secondary = Color(0xFFB06B36),
    background = Color(0xFFF8F7F3),
    surface = Color(0xFFFFFEFB),
    surfaceVariant = Color(0xFFE8E9E4),
    onBackground = Color(0xFF1A2021),
    onSurface = Color(0xFF1A2021)
)

private val DarkColors = darkColorScheme(
    primary = Color(0xFF8FC9E6),
    secondary = Color(0xFFE5A979),
    background = Color(0xFF121719),
    surface = Color(0xFF1B2224),
    surfaceVariant = Color(0xFF303B3D),
    onBackground = Color(0xFFE5EBEA),
    onSurface = Color(0xFFE5EBEA)
)

@Composable
fun StudyBridgeTheme(darkTheme: Boolean = isSystemInDarkTheme(), content: @Composable () -> Unit) {
    MaterialTheme(colorScheme = if (darkTheme) DarkColors else LightColors, content = content)
}

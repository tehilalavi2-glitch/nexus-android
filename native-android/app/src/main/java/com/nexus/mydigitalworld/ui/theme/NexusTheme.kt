package com.nexus.mydigitalworld.ui.theme

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Typography
import androidx.compose.material3.darkColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.sp

val NexusBg = Color(0xFF06090C)
val NexusSurface = Color(0xFF0C1116)
val NexusSurfaceElevated = Color(0xFF121A22)
val NexusBorder = Color(0x1FC0CCD6)
val NexusSilver = Color(0xFFC8D3DC)
val NexusText = Color(0xFFEEF2F5)
val NexusMuted = Color(0xFF93A4B4)

val AccentTurquoise = Color(0xFF00D4C8)
val AccentSilver = Color(0xFFCBD5E1)
val AccentSapphire = Color(0xFF38BDF8)
val AccentEmerald = Color(0xFF10B981)
val DangerRed = Color(0xFFF43F5E)
val WarmAmber = Color(0xFFF59E0B)

fun accentColorFor(key: String): Color = when (key) {
    "silver" -> AccentSilver
    "sapphire" -> AccentSapphire
    "emerald" -> AccentEmerald
    else -> AccentTurquoise
}

@Composable
fun NexusTheme(
    accentKey: String = "turquoise",
    fontScaleMode: String = "normal",
    content: @Composable () -> Unit
) {
    val accent = accentColorFor(accentKey)
    val scale = when (fontScaleMode) {
        "small" -> 0.90f
        "large" -> 1.12f
        else -> 1.0f
    }

    val colorScheme = darkColorScheme(
        primary = accent,
        onPrimary = Color(0xFF05080B),
        secondary = NexusSilver,
        onSecondary = NexusBg,
        background = NexusBg,
        onBackground = NexusText,
        surface = NexusSurface,
        onSurface = NexusText,
        surfaceVariant = NexusSurfaceElevated,
        onSurfaceVariant = NexusMuted,
        outline = NexusBorder,
        error = DangerRed
    )

    val typography = Typography(
        displayLarge = TextStyle(fontSize = (46 * scale).sp, fontWeight = FontWeight.SemiBold, color = NexusText),
        headlineMedium = TextStyle(fontSize = (24 * scale).sp, fontWeight = FontWeight.SemiBold, color = NexusText),
        headlineSmall = TextStyle(fontSize = (20 * scale).sp, fontWeight = FontWeight.SemiBold, color = NexusText),
        titleMedium = TextStyle(fontSize = (16 * scale).sp, fontWeight = FontWeight.SemiBold, color = NexusText),
        titleSmall = TextStyle(fontSize = (14 * scale).sp, fontWeight = FontWeight.SemiBold, color = NexusText),
        bodyLarge = TextStyle(fontSize = (15 * scale).sp, fontWeight = FontWeight.Normal, color = NexusText),
        bodyMedium = TextStyle(fontSize = (14 * scale).sp, fontWeight = FontWeight.Normal, color = NexusSilver),
        bodySmall = TextStyle(fontSize = (12 * scale).sp, fontWeight = FontWeight.Normal, color = NexusMuted),
        labelLarge = TextStyle(fontSize = (13 * scale).sp, fontWeight = FontWeight.SemiBold, color = NexusText),
        labelSmall = TextStyle(fontSize = (11 * scale).sp, fontWeight = FontWeight.Medium, color = NexusMuted)
    )

    MaterialTheme(
        colorScheme = colorScheme,
        typography = typography,
        content = content
    )
}

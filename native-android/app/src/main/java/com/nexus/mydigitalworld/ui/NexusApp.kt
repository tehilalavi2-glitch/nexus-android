package com.nexus.mydigitalworld.ui

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.lazy.grid.LazyVerticalGrid
import androidx.compose.foundation.lazy.grid.items
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowForward
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.window.Dialog
import com.nexus.mydigitalworld.ui.screens.*
import com.nexus.mydigitalworld.ui.theme.*
import java.text.SimpleDateFormat
import java.util.Calendar
import java.util.Date
import java.util.Locale

data class NexusModuleDef(
    val route: String,
    val num: String,
    val titleHe: String,
    val titleEn: String,
    val subtitleHe: String,
    val category: String,
    val icon: ImageVector
)

val NEXUS_MODULES = listOf(
    NexusModuleDef("clock", "01", "שעון מתקדם", "Clock", "דיגיטלי, אנלוגי, מעורר, טיימר וסטופר", "daily", Icons.Filled.Schedule),
    NexusModuleDef("calculator", "02", "מחשבון", "Calculator", "סוגריים, אחוזים והיסטוריית חישובים", "daily", Icons.Filled.Calculate),
    NexusModuleDef("notes", "03", "פתקים מהירים", "Quick Notes", "קטגוריות, חיפוש, מועדפים ושמירה אוטומטית", "daily", Icons.Filled.EditNote),
    NexusModuleDef("calendar", "04", "יומן אישי", "Calendar", "חודשי ושבועי, אירועים, משימות ותזכורות", "daily", Icons.Filled.CalendarMonth),
    NexusModuleDef("music", "05", "נגן מוזיקה", "Music Player", "מוזיקה מקומית, רשימות השמעה ורקע", "media", Icons.Filled.MusicNote),
    NexusModuleDef("recorder", "06", "מקליט קול", "Voice Recorder", "הקלטה מקומית, השהיה, שינוי שם והשמעה", "media", Icons.Filled.Mic),
    NexusModuleDef("gallery", "07", "גלריה", "Gallery", "תמונות מקומיות, מסך מלא ומועדפים", "media", Icons.Filled.PhotoLibrary),
    NexusModuleDef("files", "08", "מנהל קבצים", "File Manager", "תיקיות, יצירה, העברה, שינוי שם וחיפוש", "media", Icons.Filled.Folder),
    NexusModuleDef("ebooks", "09", "ספרייה דיגיטלית", "E-Books", "קריאת PDF וטקסט מקומי עם סימניות", "learning", Icons.Filled.MenuBook),
    NexusModuleDef("words", "10", "אוצר מילים", "Word Master", "אנגלית-עברית, כרטיסיות ומבחנים", "learning", Icons.Filled.Translate),
    NexusModuleDef("brain", "11", "אימון מוח", "Brain Training", "זוגות, רצפים ומספרים עם שיאים", "learning", Icons.Filled.Psychology),
    NexusModuleDef("quiz", "12", "מרכז חידונים", "Quiz Center", "יצירת מבחנים אישיים וניקוד אוטומטי", "learning", Icons.Filled.Quiz),
    NexusModuleDef("arcade", "13", "ארקייד", "Arcade", "נחש הטורקיז, לוח זיכרון ותגובת בזק", "creative", Icons.Filled.SportsEsports),
    NexusModuleDef("drawing", "14", "לוח ציור", "Drawing Pad", "צבעים, מכחול, מחק, ביטול ושמירה", "creative", Icons.Filled.Brush),
    NexusModuleDef("habits", "15", "מעקב הרגלים", "Habit Tracker", "סימון יומי, רצף ימים וסטטיסטיקה", "creative", Icons.Filled.CheckBox),
    NexusModuleDef("wallpapers", "16", "מעבדת רקעים", "Wallpaper Lab", "רקעים מובנים והגדרת רקע למכשיר", "creative", Icons.Filled.Wallpaper),
    NexusModuleDef("device", "17", "מידע מכשיר", "Device Info", "חומרה אמיתית, סוללה, אחסון ו-RAM", "system", Icons.Filled.Memory),
    NexusModuleDef("settings", "18", "הגדרות NEXUS", "Settings", "צבעים, גודל טקסט, גיבוי ושחזור", "system", Icons.Filled.Settings),
    NexusModuleDef("vault", "T1", "הכספת שלי", "My Vault", "הצפנת AES-256 מקומית ונעילת PIN", "tools", Icons.Filled.Shield),
    NexusModuleDef("space", "T2", "המרחב שלי", "My Space", "פרופיל מקומי וקיצורי דרך מוצמדים", "tools", Icons.Filled.Person),
    NexusModuleDef("voice", "T3", "פקודות קוליות", "Nexus Voice", "פקודות מקומיות להפעלה מהירה", "tools", Icons.Filled.GraphicEq),
    NexusModuleDef("achievements", "T4", "הישגים", "Achievements", "נקודות, תגים והתקדמות אמיתית", "tools", Icons.Filled.EmojiEvents)
)

@Composable
fun NexusApp(vm: NexusViewModel) {
    val activeDef = NEXUS_MODULES.find { it.route == vm.activeRoute }
    val hasMini = vm.currentTrack != null && vm.activeRoute != "music"

    Scaffold(
        containerColor = NexusBg,
        topBar = {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .background(NexusBg)
                    .border(width = 0.5.dp, color = NexusBorder)
                    .padding(horizontal = 12.dp, vertical = 8.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.SpaceBetween
            ) {
                Row(verticalAlignment = Alignment.CenterVertically, modifier = Modifier.weight(1f)) {
                    if (vm.activeRoute != "home") {
                        IconButton(onClick = { vm.goBack() }) {
                            Icon(Icons.AutoMirrored.Filled.ArrowForward, contentDescription = "חזרה", tint = NexusText)
                        }
                        Spacer(Modifier.width(4.dp))
                        Column {
                            Text(activeDef?.titleHe ?: "", style = MaterialTheme.typography.titleSmall, maxLines = 1, overflow = TextOverflow.Ellipsis)
                            Text(activeDef?.titleEn ?: "", style = MaterialTheme.typography.labelSmall)
                        }
                    } else {
                        Text(
                            "NEXUS",
                            fontSize = 20.sp,
                            fontWeight = FontWeight.Bold,
                            letterSpacing = 3.sp,
                            color = MaterialTheme.colorScheme.primary,
                            modifier = Modifier.padding(horizontal = 6.dp)
                        )
                    }
                }
                Row(verticalAlignment = Alignment.CenterVertically) {
                    IconButton(onClick = { vm.searchOpen = true }) {
                        Icon(Icons.Filled.Search, contentDescription = "חיפוש", tint = NexusSilver)
                    }
                    if (vm.activeRoute != "home") {
                        IconButton(onClick = { vm.goHome() }) {
                            Icon(Icons.Filled.Home, contentDescription = "בית", tint = NexusSilver)
                        }
                    }
                    IconButton(onClick = { vm.navigate("settings") }) {
                        Icon(Icons.Filled.Settings, contentDescription = "הגדרות", tint = NexusSilver)
                    }
                }
            }
        },
        bottomBar = {
            Column(modifier = Modifier.fillMaxWidth().background(NexusBg)) {
                if (hasMini) {
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .background(NexusSurfaceElevated)
                            .clickable { vm.navigate("music") }
                            .padding(horizontal = 12.dp, vertical = 6.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        Column(modifier = Modifier.weight(1f)) {
                            Text(vm.currentTrack?.title ?: "", style = MaterialTheme.typography.titleSmall, maxLines = 1, overflow = TextOverflow.Ellipsis)
                            Text(vm.currentTrack?.artist ?: "", style = MaterialTheme.typography.labelSmall, maxLines = 1)
                        }
                        Row {
                            IconButton(onClick = { vm.playPrev() }) { Icon(Icons.Filled.SkipNext, "קודם", tint = NexusSilver) }
                            IconButton(onClick = { vm.togglePlayPause() }) {
                                Icon(if (vm.isPlaying) Icons.Filled.Pause else Icons.Filled.PlayArrow, "נגן/השהה", tint = MaterialTheme.colorScheme.primary)
                            }
                            IconButton(onClick = { vm.playNext() }) { Icon(Icons.Filled.SkipPrevious, "הבא", tint = NexusSilver) }
                        }
                    }
                }
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .border(width = 0.5.dp, color = NexusBorder)
                        .padding(vertical = 6.dp),
                    horizontalArrangement = Arrangement.SpaceEvenly
                ) {
                    NavTab("בית", Icons.Filled.Home, vm.activeRoute == "home") { vm.goHome() }
                    NavTab("חיפוש", Icons.Filled.Search, false) { vm.searchOpen = true }
                    NavTab("מרחב", Icons.Filled.Person, vm.activeRoute == "space") { vm.navigate("space") }
                    NavTab("כספת", Icons.Filled.Shield, vm.activeRoute == "vault") { vm.navigate("vault") }
                    NavTab("הגדרות", Icons.Filled.Settings, vm.activeRoute == "settings") { vm.navigate("settings") }
                }
            }
        }
    ) { padding ->
        Box(modifier = Modifier.fillMaxSize().padding(padding)) {
            when (vm.activeRoute) {
                "clock" -> ClockScreen(vm)
                "calculator" -> CalculatorScreen(vm)
                "notes" -> QuickNotesScreen(vm)
                "calendar" -> CalendarScreen(vm)
                "music" -> MusicPlayerScreen(vm)
                "recorder" -> VoiceRecorderScreen(vm)
                "gallery" -> GalleryScreen(vm)
                "files" -> FileManagerScreen(vm)
                "ebooks" -> EBooksScreen(vm)
                "words" -> WordMasterScreen(vm)
                "brain" -> BrainTrainingScreen(vm)
                "quiz" -> QuizCenterScreen(vm)
                "arcade" -> ArcadeScreen(vm)
                "drawing" -> DrawingPadScreen(vm)
                "habits" -> HabitTrackerScreen(vm)
                "wallpapers" -> WallpaperLabScreen(vm)
                "device" -> DeviceInfoScreen(vm)
                "settings" -> SettingsScreen(vm)
                "vault" -> MyVaultScreen(vm)
                "space" -> MySpaceScreen(vm)
                "voice" -> NexusVoiceScreen(vm)
                "achievements" -> AchievementsScreen(vm)
                else -> NexusHomeScreen(vm)
            }

            vm.toastText?.let { msg ->
                Box(
                    modifier = Modifier
                        .align(Alignment.TopCenter)
                        .padding(top = 12.dp, start = 16.dp, end = 16.dp)
                        .clip(RoundedCornerShape(14.dp))
                        .background(NexusSurfaceElevated)
                        .border(1.dp, MaterialTheme.colorScheme.primary.copy(alpha = 0.5f), RoundedCornerShape(14.dp))
                        .padding(horizontal = 16.dp, vertical = 10.dp)
                ) {
                    Text(msg, style = MaterialTheme.typography.bodySmall, color = NexusText)
                }
            }
        }
    }

    if (vm.searchOpen) {
        SearchDialog(vm)
    }

    vm.ringingAlarm?.let { al ->
        AlertDialog(
            onDismissRequest = { vm.dismissAlarm() },
            containerColor = NexusSurfaceElevated,
            title = { Text("שעון מעורר · ${al.time}", color = NexusText) },
            text = { Text(al.label, color = NexusSilver) },
            confirmButton = {
                Button(onClick = { vm.dismissAlarm() }) { Text("עצור") }
            }
        )
    }
}

@Composable
private fun NavTab(label: String, icon: ImageVector, active: Boolean, onClick: () -> Unit) {
    val tint = if (active) MaterialTheme.colorScheme.primary else NexusMuted
    Column(
        horizontalAlignment = Alignment.CenterHorizontally,
        modifier = Modifier.clip(RoundedCornerShape(10.dp)).clickable { onClick() }.padding(horizontal = 12.dp, vertical = 4.dp)
    ) {
        Icon(icon, contentDescription = label, tint = tint, modifier = Modifier.size(22.dp))
        Text(label, fontSize = 10.sp, color = tint)
    }
}

@Composable
fun NexusHomeScreen(vm: NexusViewModel) {
    val prefs by vm.prefs.collectAsState()
    var selectedCat by remember { mutableStateOf("all") }
    val accent = MaterialTheme.colorScheme.primary

    val timeStr = remember(vm.nowMillis) { SimpleDateFormat("HH:mm", Locale.getDefault()).format(Date(vm.nowMillis)) }
    val secStr = remember(vm.nowMillis) { SimpleDateFormat("ss", Locale.getDefault()).format(Date(vm.nowMillis)) }
    val dateStr = remember(vm.nowMillis) { SimpleDateFormat("EEEE, d MMMM yyyy", Locale("he", "IL")).format(Date(vm.nowMillis)) }
    val greeting = remember(vm.nowMillis) {
        val h = Calendar.getInstance().get(Calendar.HOUR_OF_DAY)
        when {
            h < 12 -> "בוקר טוב"
            h < 17 -> "צהריים טובים"
            h < 21 -> "ערב טוב"
            else -> "לילה טוב"
        }
    }

    val categories = listOf(
        "all" to "הכל",
        "daily" to "יומיים",
        "media" to "מדיה",
        "learning" to "למידה",
        "creative" to "יצירה",
        "system" to "מערכת",
        "tools" to "כלים"
    )

    val filtered = remember(selectedCat) {
        if (selectedCat == "all") NEXUS_MODULES else NEXUS_MODULES.filter { it.category == selectedCat }
    }
    val pinned = remember(prefs.pinnedAppsCsv) {
        prefs.pinnedAppsCsv.split(",").mapNotNull { id -> NEXUS_MODULES.find { it.route == id } }
    }
    val recent = remember(prefs.recentAppsCsv) {
        prefs.recentAppsCsv.split(",").mapNotNull { id -> NEXUS_MODULES.find { it.route == id } }
    }

    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(14.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        // Hero card with procedural luxury backdrop
        item {
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .clip(RoundedCornerShape(22.dp))
                    .background(Brush.verticalGradient(listOf(Color(0xFF0A1016), Color(0xFF06090C))))
                    .border(1.dp, NexusBorder, RoundedCornerShape(22.dp))
            ) {
                Canvas(modifier = Modifier.matchParentSize()) {
                    val glowColor = accent.copy(alpha = 0.22f)
                    drawCircle(
                        brush = Brush.radialGradient(listOf(glowColor, Color.Transparent), center = Offset(size.width * 0.5f, size.height * 0.95f), radius = size.width * 0.65f),
                        radius = size.width * 0.65f,
                        center = Offset(size.width * 0.5f, size.height * 0.95f)
                    )
                    drawLine(
                        brush = Brush.horizontalGradient(listOf(Color.Transparent, accent.copy(alpha = 0.7f), Color.Transparent)),
                        start = Offset(0f, size.height * 0.88f),
                        end = Offset(size.width, size.height * 0.88f),
                        strokeWidth = 2f
                    )
                }
                Column(modifier = Modifier.padding(18.dp)) {
                    Text("YOUR PERSONAL DIGITAL UNIVERSE", fontSize = 10.sp, letterSpacing = 2.sp, color = NexusSilver)
                    Spacer(Modifier.height(6.dp))
                    Row(verticalAlignment = Alignment.Bottom) {
                        Text(timeStr, fontSize = 48.sp, fontWeight = FontWeight.SemiBold, color = NexusText)
                        Spacer(Modifier.width(4.dp))
                        Text(":$secStr", fontSize = 20.sp, color = accent, modifier = Modifier.padding(bottom = 8.dp))
                    }
                    Text(dateStr, style = MaterialTheme.typography.bodySmall)
                    Spacer(Modifier.height(10.dp))
                    Text("$greeting, ${prefs.displayName}", style = MaterialTheme.typography.titleMedium)
                    Text(prefs.greeting, style = MaterialTheme.typography.bodySmall)
                    Spacer(Modifier.height(12.dp))
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        QuickChip("חיפוש", Icons.Filled.Search) { vm.searchOpen = true }
                        QuickChip("קוליות", Icons.Filled.GraphicEq) { vm.navigate("voice") }
                        QuickChip("כספת", Icons.Filled.Shield) { vm.navigate("vault") }
                    }
                }
            }
        }

        // Pinned shortcuts
        if (pinned.isNotEmpty()) {
            item {
                Text("קיצורי דרך מועדפים", style = MaterialTheme.typography.titleSmall)
                Spacer(Modifier.height(6.dp))
                LazyRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    items(pinned) { m ->
                        Row(
                            modifier = Modifier
                                .clip(RoundedCornerShape(14.dp))
                                .background(NexusSurface)
                                .border(1.dp, NexusBorder, RoundedCornerShape(14.dp))
                                .clickable { vm.navigate(m.route) }
                                .padding(horizontal = 12.dp, vertical = 10.dp),
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Icon(m.icon, m.titleHe, tint = accent, modifier = Modifier.size(18.dp))
                            Spacer(Modifier.width(6.dp))
                            Text(m.titleHe, style = MaterialTheme.typography.labelLarge)
                        }
                    }
                }
            }
        }

        // Recent
        if (recent.isNotEmpty()) {
            item {
                Text("נפתחו לאחרונה", style = MaterialTheme.typography.titleSmall)
                Spacer(Modifier.height(6.dp))
                LazyRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    items(recent) { m ->
                        Text(
                            m.titleHe,
                            style = MaterialTheme.typography.labelLarge,
                            color = NexusSilver,
                            modifier = Modifier
                                .clip(RoundedCornerShape(10.dp))
                                .background(NexusSurface)
                                .border(1.dp, NexusBorder, RoundedCornerShape(10.dp))
                                .clickable { vm.navigate(m.route) }
                                .padding(horizontal = 12.dp, vertical = 7.dp)
                        )
                    }
                }
            }
        }

        // Category tabs
        item {
            LazyRow(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                items(categories) { (key, label) ->
                    val active = selectedCat == key
                    Box(
                        modifier = Modifier
                            .clip(RoundedCornerShape(10.dp))
                            .background(if (active) accent else NexusSurface)
                            .border(1.dp, if (active) Color.Transparent else NexusBorder, RoundedCornerShape(10.dp))
                            .clickable { selectedCat = key }
                            .padding(horizontal = 12.dp, vertical = 8.dp)
                    ) {
                        Text(
                            label,
                            fontSize = 12.sp,
                            fontWeight = FontWeight.Medium,
                            color = if (active) Color(0xFF05080B) else NexusSilver
                        )
                    }
                }
            }
        }

        // Apps grid in chunked rows for smooth single LazyColumn scroll
        val rows = filtered.chunked(2)
        items(rows) { row ->
            Row(horizontalArrangement = Arrangement.spacedBy(10.dp), modifier = Modifier.fillMaxWidth()) {
                row.forEach { mod ->
                    Box(
                        modifier = Modifier
                            .weight(1f)
                            .clip(RoundedCornerShape(16.dp))
                            .background(NexusSurface)
                            .border(1.dp, NexusBorder, RoundedCornerShape(16.dp))
                            .clickable { vm.navigate(mod.route) }
                            .padding(14.dp)
                    ) {
                        Column {
                            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                                Box(
                                    modifier = Modifier.size(38.dp).clip(RoundedCornerShape(11.dp)).background(accent.copy(alpha = 0.14f)),
                                    contentAlignment = Alignment.Center
                                ) {
                                    Icon(mod.icon, mod.titleHe, tint = accent, modifier = Modifier.size(20.dp))
                                }
                                Text(mod.num, fontSize = 11.sp, color = NexusMuted)
                            }
                            Spacer(Modifier.height(10.dp))
                            Text(mod.titleHe, style = MaterialTheme.typography.titleSmall, maxLines = 1, overflow = TextOverflow.Ellipsis)
                            Text(mod.titleEn, fontSize = 11.sp, color = NexusMuted, maxLines = 1)
                            Spacer(Modifier.height(2.dp))
                            Text(mod.subtitleHe, fontSize = 11.sp, color = NexusMuted, maxLines = 2, overflow = TextOverflow.Ellipsis)
                        }
                    }
                }
                if (row.size == 1) Spacer(Modifier.weight(1f))
            }
        }
    }
}

@Composable
private fun QuickChip(label: String, icon: ImageVector, onClick: () -> Unit) {
    Row(
        modifier = Modifier
            .clip(RoundedCornerShape(10.dp))
            .background(Color(0xFF101820))
            .border(1.dp, NexusBorder, RoundedCornerShape(10.dp))
            .clickable { onClick() }
            .padding(horizontal = 10.dp, vertical = 7.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        Icon(icon, label, tint = MaterialTheme.colorScheme.primary, modifier = Modifier.size(16.dp))
        Spacer(Modifier.width(5.dp))
        Text(label, fontSize = 12.sp, color = NexusText)
    }
}

@Composable
private fun SearchDialog(vm: NexusViewModel) {
    var query by remember { mutableStateOf("") }
    val results = remember(query) {
        val q = query.trim().lowercase()
        if (q.isEmpty()) NEXUS_MODULES else NEXUS_MODULES.filter {
            it.titleHe.lowercase().contains(q) || it.titleEn.lowercase().contains(q) || it.subtitleHe.lowercase().contains(q)
        }
    }

    Dialog(onDismissRequest = { vm.searchOpen = false }) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .heightIn(max = 460.dp)
                .clip(RoundedCornerShape(20.dp))
                .background(NexusSurfaceElevated)
                .border(1.dp, NexusBorder, RoundedCornerShape(20.dp))
                .padding(14.dp)
        ) {
            OutlinedTextField(
                value = query,
                onValueChange = { query = it },
                placeholder = { Text("חפש אפליקציה או כלי...") },
                singleLine = true,
                modifier = Modifier.fillMaxWidth()
            )
            Spacer(Modifier.height(10.dp))
            LazyColumn(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                items(results) { mod ->
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .clip(RoundedCornerShape(12.dp))
                            .background(NexusSurface)
                            .clickable {
                                vm.searchOpen = false
                                vm.navigate(mod.route)
                            }
                            .padding(12.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Icon(mod.icon, mod.titleHe, tint = MaterialTheme.colorScheme.primary)
                        Spacer(Modifier.width(10.dp))
                        Column {
                            Text(mod.titleHe, style = MaterialTheme.typography.titleSmall)
                            Text(mod.titleEn, style = MaterialTheme.typography.labelSmall)
                        }
                    }
                }
            }
        }
    }
}

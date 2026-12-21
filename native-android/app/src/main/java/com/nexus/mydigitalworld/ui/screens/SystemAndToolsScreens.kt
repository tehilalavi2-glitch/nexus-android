package com.nexus.mydigitalworld.ui.screens

import android.app.ActivityManager
import android.content.Context
import android.content.Intent
import android.os.BatteryManager
import android.os.Build
import android.os.Environment
import android.os.StatFs
import android.speech.RecognizerIntent
import android.speech.SpeechRecognizer
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.nexus.mydigitalworld.ui.NEXUS_MODULES
import com.nexus.mydigitalworld.ui.NexusViewModel
import com.nexus.mydigitalworld.ui.theme.*
import kotlinx.coroutines.launch

// ==================== 17. DEVICE INFO ====================
@Composable
fun DeviceInfoScreen(vm: NexusViewModel) {
    val ctx = LocalContext.current
    val bm = ctx.getSystemService(Context.BATTERY_SERVICE) as BatteryManager
    val batteryPct = bm.getIntProperty(BatteryManager.BATTERY_PROPERTY_CAPACITY)
    val am = ctx.getSystemService(Context.ACTIVITY_SERVICE) as ActivityManager
    val memInfo = ActivityManager.MemoryInfo().also { am.getMemoryInfo(it) }
    val stat = StatFs(Environment.getDataDirectory().path)
    val freeGb = String.format("%.1f GB", stat.availableBytes / (1024.0 * 1024.0 * 1024.0))
    val totalGb = String.format("%.1f GB", stat.totalBytes / (1024.0 * 1024.0 * 1024.0))

    val rows = listOf(
        "יצרן ודגם" to "${Build.MANUFACTURER} ${Build.MODEL}",
        "גרסת Android" to "Android ${Build.VERSION.RELEASE} (API ${Build.VERSION.SDK_INT})",
        "אחוז סוללה" to if (batteryPct in 0..100) "$batteryPct%" else "לא זמין",
        "זיכרון RAM זמין" to "${memInfo.availMem / (1024 * 1024)} MB / ${memInfo.totalMem / (1024 * 1024)} MB",
        "אחסון פנימי פנוי" to "$freeGb / $totalGb",
        "מעבד / ארכיטקטורה" to Build.SUPPORTED_ABIS.joinToString(", "),
        "מזהה חבילה" to "com.nexus.mydigitalworld",
        "גרסת NEXUS" to "2.0.0 Native (ללא WebView / ללא אינטרנט)"
    )

    LazyColumn(modifier = Modifier.fillMaxSize().padding(14.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
        item { Text("נתוני מכשיר אמיתיים", style = MaterialTheme.typography.headlineSmall) }
        items(rows) { (k, v) ->
            Column(modifier = Modifier.fillMaxWidth().clip(RoundedCornerShape(14.dp)).background(NexusSurface).border(1.dp, NexusBorder, RoundedCornerShape(14.dp)).padding(14.dp)) {
                Text(k, style = MaterialTheme.typography.labelSmall)
                Spacer(Modifier.height(2.dp))
                Text(v, style = MaterialTheme.typography.titleSmall)
            }
        }
    }
}

// ==================== 18. SETTINGS ====================
@Composable
fun SettingsScreen(vm: NexusViewModel) {
    val ctx = LocalContext.current
    val prefs by vm.prefs.collectAsState()
    val scope = rememberCoroutineScope()

    val saveBackup = rememberLauncherForActivityResult(ActivityResultContracts.CreateDocument("application/json")) { uri ->
        if (uri != null) {
            try {
                ctx.contentResolver.openOutputStream(uri)?.use { it.write(vm.buildBackupJson().toByteArray(Charsets.UTF_8)) }
                vm.showToast("קובץ הגיבוי נשמר!")
            } catch (_: Exception) { vm.showToast("שגיאה בשמירת הגיבוי") }
        }
    }
    val openBackup = rememberLauncherForActivityResult(ActivityResultContracts.OpenDocument()) { uri ->
        if (uri != null) {
            try {
                val txt = ctx.contentResolver.openInputStream(uri)?.bufferedReader()?.use { it.readText() } ?: ""
                vm.restoreBackupJson(txt)
            } catch (_: Exception) { vm.showToast("שגיאה בקריאת הקובץ") }
        }
    }

    LazyColumn(modifier = Modifier.fillMaxSize().padding(14.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
        item {
            Column(modifier = Modifier.fillMaxWidth().clip(RoundedCornerShape(18.dp)).background(NexusSurface).padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                Text("ערכת צבע דגש", style = MaterialTheme.typography.titleSmall)
                Row(horizontalArrangement = Arrangement.spacedBy(6.dp), modifier = Modifier.fillMaxWidth()) {
                    listOf("turquoise" to "טורקיז", "silver" to "כסף", "sapphire" to "תכלת", "emerald" to "ירקן").forEach { (k, label) ->
                        FilterChip(selected = prefs.accent == k, onClick = { scope.launch { vm.store.setAccent(k) } }, label = { Text(label) })
                    }
                }
                Text("גודל טקסט", style = MaterialTheme.typography.titleSmall)
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    listOf("small" to "קטן", "normal" to "רגיל", "large" to "גדול").forEach { (k, label) ->
                        FilterChip(selected = prefs.fontScale == k, onClick = { scope.launch { vm.store.setFontScale(k) } }, label = { Text(label) })
                    }
                }
                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                    Text("צלילי ממשק", style = MaterialTheme.typography.bodyLarge)
                    Switch(checked = prefs.soundsEnabled, onCheckedChange = { scope.launch { vm.store.setSounds(it) } })
                }
            }
        }

        item {
            Column(modifier = Modifier.fillMaxWidth().clip(RoundedCornerShape(18.dp)).background(NexusSurface).padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Text("גיבוי ושחזור מקומי", style = MaterialTheme.typography.titleSmall)
                Button(onClick = { saveBackup.launch("nexus-backup.json") }, modifier = Modifier.fillMaxWidth()) { Text("ייצא גיבוי JSON") }
                OutlinedButton(onClick = { openBackup.launch(arrayOf("application/json", "text/plain")) }, modifier = Modifier.fillMaxWidth()) { Text("שחזר מקובץ גיבוי") }
                OutlinedButton(onClick = { scope.launch { vm.store.resetAppearance(); vm.showToast("ההגדרות אופסו.") } }, modifier = Modifier.fillMaxWidth()) { Text("איפוס הגדרות") }
            }
        }

        item {
            Column(modifier = Modifier.fillMaxWidth().clip(RoundedCornerShape(18.dp)).background(NexusSurface).padding(16.dp)) {
                Text("NEXUS — Your Personal Digital Universe", style = MaterialTheme.typography.titleSmall)
                Text("גרסה 2.0.0 Native · com.nexus.mydigitalworld", style = MaterialTheme.typography.bodySmall)
                Text("עובד במצב Offline מלא ללא WebView וללא הרשאת אינטרנט.", style = MaterialTheme.typography.bodySmall)
            }
        }
    }
}

// ==================== T1. MY VAULT (AES-256-GCM) ====================
@Composable
fun MyVaultScreen(vm: NexusViewModel) {
    val prefs by vm.prefs.collectAsState()
    val entries by vm.vaultEntries.collectAsState()
    val scope = rememberCoroutineScope()
    var unlockedPin by remember { mutableStateOf<String?>(null) }
    var pinInput by remember { mutableStateOf("") }
    var pinConfirm by remember { mutableStateOf("") }
    var newTitle by remember { mutableStateOf("") }
    var newBody by remember { mutableStateOf("") }

    DisposableEffect(Unit) {
        onDispose { unlockedPin = null } // Auto-lock on exit
    }

    if (prefs.vaultPinHash.isBlank()) {
        Column(modifier = Modifier.fillMaxSize().padding(20.dp), horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(12.dp)) {
            Icon(Icons.Filled.Shield, null, tint = MaterialTheme.colorScheme.primary, modifier = Modifier.size(48.dp))
            Text("הגדרת הכספת האישית", style = MaterialTheme.typography.headlineSmall)
            Text("הנתונים מוצפנים מקומית באמצעות AES-256-GCM.", style = MaterialTheme.typography.bodySmall)
            OutlinedTextField(value = pinInput, onValueChange = { pinInput = it.filter(Char::isDigit).take(8) }, label = { Text("קוד PIN (4+ ספרות)") }, visualTransformation = PasswordVisualTransformation())
            OutlinedTextField(value = pinConfirm, onValueChange = { pinConfirm = it.filter(Char::isDigit).take(8) }, label = { Text("אישור PIN") }, visualTransformation = PasswordVisualTransformation())
            Button(onClick = {
                if (pinInput.length >= 4 && pinInput == pinConfirm) {
                    vm.setupVaultPin(pinInput); unlockedPin = pinInput; pinInput = ""; pinConfirm = ""
                } else vm.showToast("הזן קוד תואם של לפחות 4 ספרות")
            }) { Text("צור כספת") }
        }
        return
    }

    if (unlockedPin == null) {
        Column(modifier = Modifier.fillMaxSize().padding(20.dp), horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(12.dp)) {
            Icon(Icons.Filled.Lock, null, tint = MaterialTheme.colorScheme.primary, modifier = Modifier.size(48.dp))
            Text("הכספת נעולה", style = MaterialTheme.typography.headlineSmall)
            OutlinedTextField(value = pinInput, onValueChange = { pinInput = it.filter(Char::isDigit).take(8) }, label = { Text("הזן קוד PIN") }, visualTransformation = PasswordVisualTransformation())
            Button(onClick = {
                if (vm.verifyVaultPin(pinInput)) { unlockedPin = pinInput; pinInput = "" }
                else { vm.showToast("קוד PIN שגוי"); pinInput = "" }
            }) { Text("פתח כספת") }
        }
        return
    }

    val pin = unlockedPin!!
    Column(modifier = Modifier.fillMaxSize().padding(14.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
        Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
            Text("פתוח · מוצפן AES-256", color = AccentEmerald, style = MaterialTheme.typography.labelLarge)
            OutlinedButton(onClick = { unlockedPin = null }) { Text("נעל") }
        }
        OutlinedTextField(value = newTitle, onValueChange = { newTitle = it }, label = { Text("כותרת סודית") }, modifier = Modifier.fillMaxWidth(), singleLine = true)
        OutlinedTextField(value = newBody, onValueChange = { newBody = it }, label = { Text("תוכן פרטי") }, modifier = Modifier.fillMaxWidth())
        Button(onClick = {
            if (newTitle.isNotBlank() || newBody.isNotBlank()) {
                vm.saveVaultEntry(pin, newTitle.ifBlank { "פתק פרטי" }, newBody)
                newTitle = ""; newBody = ""
                vm.showToast("נשמר והוצפן!")
            }
        }, modifier = Modifier.fillMaxWidth()) { Text("שמור בכספת") }

        LazyColumn(verticalArrangement = Arrangement.spacedBy(8.dp)) {
            items(entries) { e ->
                val decrypted = remember(e.id, e.encryptedBody) { vm.decryptVaultBody(pin, e) }
                Column(modifier = Modifier.fillMaxWidth().clip(RoundedCornerShape(14.dp)).background(NexusSurface).padding(12.dp)) {
                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                        Text(e.title, style = MaterialTheme.typography.titleSmall)
                        IconButton(onClick = { scope.launch { vm.dao.deleteVaultEntry(e) } }) { Icon(Icons.Filled.Delete, null, tint = DangerRed) }
                    }
                    Text(decrypted, style = MaterialTheme.typography.bodySmall)
                }
            }
        }
    }
}

// ==================== T2. MY SPACE ====================
@Composable
fun MySpaceScreen(vm: NexusViewModel) {
    val prefs by vm.prefs.collectAsState()
    val scope = rememberCoroutineScope()
    var name by remember(prefs.displayName) { mutableStateOf(prefs.displayName) }
    var greeting by remember(prefs.greeting) { mutableStateOf(prefs.greeting) }
    var bio by remember(prefs.bio) { mutableStateOf(prefs.bio) }
    val pinned = remember(prefs.pinnedAppsCsv) { prefs.pinnedAppsCsv.split(",").filter { it.isNotBlank() }.toSet() }

    LazyColumn(modifier = Modifier.fillMaxSize().padding(14.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
        item {
            Column(modifier = Modifier.fillMaxWidth().clip(RoundedCornerShape(18.dp)).background(NexusSurface).padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Text("פרופיל מקומי", style = MaterialTheme.typography.titleMedium)
                OutlinedTextField(value = name, onValueChange = { name = it }, label = { Text("שם תצוגה") }, modifier = Modifier.fillMaxWidth(), singleLine = true)
                OutlinedTextField(value = greeting, onValueChange = { greeting = it }, label = { Text("ברכה אישית") }, modifier = Modifier.fillMaxWidth(), singleLine = true)
                OutlinedTextField(value = bio, onValueChange = { bio = it }, label = { Text("תיאור") }, modifier = Modifier.fillMaxWidth(), singleLine = true)
                Button(onClick = { scope.launch { vm.store.setProfile(name, greeting, bio); vm.showToast("הפרופיל עודכן!") } }) { Text("שמור פרופיל") }
            }
        }
        item { Text("קיצורי דרך מוצמדים למסך הבית", style = MaterialTheme.typography.titleSmall) }
        items(NEXUS_MODULES) { mod ->
            val isPinned = mod.route in pinned
            Row(
                modifier = Modifier.fillMaxWidth().clip(RoundedCornerShape(12.dp)).background(NexusSurface).clickable {
                    val next = if (isPinned) pinned - mod.route else (pinned + mod.route).take(6).toSet()
                    scope.launch { vm.store.setPinned(next.joinToString(",")) }
                }.padding(12.dp),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(mod.titleHe, style = MaterialTheme.typography.bodyLarge)
                Checkbox(checked = isPinned, onCheckedChange = {
                    val next = if (isPinned) pinned - mod.route else (pinned + mod.route).take(6).toSet()
                    scope.launch { vm.store.setPinned(next.joinToString(",")) }
                })
            }
        }
    }
}

// ==================== T3. NEXUS VOICE ====================
@Composable
fun NexusVoiceScreen(vm: NexusViewModel) {
    val ctx = LocalContext.current
    var cmd by remember { mutableStateOf("") }
    val available = remember { SpeechRecognizer.isRecognitionAvailable(ctx) }

    fun execute(raw: String) {
        val low = raw.trim().lowercase()
        val match = NEXUS_MODULES.find { low.contains(it.titleHe.lowercase()) || low.contains(it.titleEn.lowercase()) }
        when {
            low.contains("טיימר") || low.contains("timer") -> {
                val mins = Regex("\\d+").find(low)?.value?.toIntOrNull() ?: 5
                vm.startTimer(mins * 60)
                vm.navigate("clock")
                vm.showToast("הופעל טיימר של $mins דקות")
            }
            match != null -> vm.navigate(match.route)
            else -> vm.showToast("לא זוהתה פקודה. נסה: פתח מוזיקה / פתח פתקים / טיימר 5")
        }
    }

    val speechLauncher = rememberLauncherForActivityResult(ActivityResultContracts.StartActivityForResult()) { res ->
        val txt = res.data?.getStringArrayListExtra(RecognizerIntent.EXTRA_RESULTS)?.firstOrNull()
        if (!txt.isNullOrBlank()) { cmd = txt; execute(txt) }
    }

    Column(modifier = Modifier.fillMaxSize().padding(14.dp), verticalArrangement = Arrangement.spacedBy(12.dp), horizontalAlignment = Alignment.CenterHorizontally) {
        Icon(Icons.Filled.GraphicEq, null, tint = MaterialTheme.colorScheme.primary, modifier = Modifier.size(48.dp))
        Text("פקודות מהירות (Offline)", style = MaterialTheme.typography.headlineSmall)
        Text(
            if (available) "זיהוי דיבור זמין במכשיר, וכן חלופת פקודות טקסט מלאה."
            else "אין שירות דיבור מקומי בנגן — השתמש בפקודות הטקסט למטה.",
            style = MaterialTheme.typography.bodySmall
        )
        OutlinedTextField(value = cmd, onValueChange = { cmd = it }, label = { Text("לדוגמה: פתח פתקים / טיימר 5") }, modifier = Modifier.fillMaxWidth(), singleLine = true)
        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            Button(onClick = { execute(cmd) }) { Text("הפעל פקודה") }
            if (available) {
                OutlinedButton(onClick = {
                    val i = Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH).apply { putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM) }
                    try { speechLauncher.launch(i) } catch (_: Exception) { vm.showToast("זיהוי דיבור לא זמין כעת.") }
                }) { Text("דבר") }
            }
        }
        listOf("פתח מוזיקה", "פתח פתקים", "טיימר 5", "פתח אוצר מילים", "פתח מחשבון").forEach { ex ->
            OutlinedButton(onClick = { cmd = ex; execute(ex) }, modifier = Modifier.fillMaxWidth()) { Text(ex) }
        }
    }
}

// ==================== T4. ACHIEVEMENTS ====================
@Composable
fun AchievementsScreen(vm: NexusViewModel) {
    val prefs by vm.prefs.collectAsState()
    val opened = prefs.openedAppsCsv.split(",").filter { it.isNotBlank() }.size
    val defs = listOf(
        Triple("מגלה עולמות", opened to 5, 50),
        Triple("שליטה מלאה", opened to 18, 200),
        Triple("כותב מתמיד", prefs.totalNotesCreated to 3, 60),
        Triple("חוקר מילים", prefs.totalWordsReviewed to 10, 80),
        Triple("בניית רצף", prefs.totalHabitsChecked to 5, 75),
        Triple("יוצר חזותי", prefs.totalDrawingsSaved to 1, 60),
        Triple("שחקן הארקייד", vm.getScore("snake") to 5, 100),
        Triple("אלוף החידונים", prefs.totalQuizzesDone to 1, 70),
        Triple("שומר הסודות", (if (prefs.vaultPinHash.isNotBlank()) 1 else 0) to 1, 90),
        Triple("אספן קולות", prefs.totalRecordingsSaved to 1, 70)
    )
    val pts = defs.filter { it.second.first >= it.second.second }.sumOf { it.third }

    LazyColumn(modifier = Modifier.fillMaxSize().padding(14.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
        item {
            Column(modifier = Modifier.fillMaxWidth().clip(RoundedCornerShape(18.dp)).background(NexusSurface).padding(16.dp)) {
                Text("$pts נקודות", fontSize = 32.sp, fontWeight = FontWeight.Bold, color = MaterialTheme.colorScheme.primary)
                Text("אפליקציות שפתחת: $opened / 22", style = MaterialTheme.typography.bodySmall)
            }
        }
        items(defs) { (title, prog, reward) ->
            val unlocked = prog.first >= prog.second
            Column(modifier = Modifier.fillMaxWidth().clip(RoundedCornerShape(14.dp)).background(NexusSurface).border(1.dp, if (unlocked) MaterialTheme.colorScheme.primary else NexusBorder, RoundedCornerShape(14.dp)).padding(14.dp)) {
                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                    Text(title, style = MaterialTheme.typography.titleSmall)
                    Text("$reward נק׳", color = if (unlocked) MaterialTheme.colorScheme.primary else NexusMuted, fontSize = 12.sp)
                }
                Spacer(Modifier.height(6.dp))
                LinearProgressIndicator(
                    progress = { (prog.first.toFloat() / prog.second.toFloat()).coerceIn(0f, 1f) },
                    modifier = Modifier.fillMaxWidth().height(5.dp)
                )
            }
        }
    }
}

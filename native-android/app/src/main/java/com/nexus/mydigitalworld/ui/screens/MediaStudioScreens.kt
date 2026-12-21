package com.nexus.mydigitalworld.ui.screens

import android.Manifest
import android.content.Intent
import android.content.pm.PackageManager
import android.graphics.BitmapFactory
import android.media.MediaPlayer
import android.media.MediaRecorder
import android.net.Uri
import android.os.Build
import android.provider.OpenableColumns
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.Image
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
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.window.Dialog
import androidx.core.content.ContextCompat
import com.nexus.mydigitalworld.ui.NexusViewModel
import com.nexus.mydigitalworld.ui.theme.*
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import java.io.File
import java.util.Locale

// ==================== 05. MUSIC PLAYER ====================
@Composable
fun MusicPlayerScreen(vm: NexusViewModel) {
    val ctx = LocalContext.current
    val accent = MaterialTheme.colorScheme.primary

    val permLauncher = rememberLauncherForActivityResult(ActivityResultContracts.RequestPermission()) { granted ->
        if (granted) vm.scanDeviceMusic() else vm.showToast("הרשאת גישה לשמע נדחתה.")
    }
    val audioPicker = rememberLauncherForActivityResult(ActivityResultContracts.OpenDocument()) { uri ->
        if (uri != null) {
            try { ctx.contentResolver.takePersistableUriPermission(uri, Intent.FLAG_GRANT_READ_URI_PERMISSION) } catch (_: Exception) {}
            var name = "שיר מקומי"
            ctx.contentResolver.query(uri, arrayOf(OpenableColumns.DISPLAY_NAME), null, null, null)?.use { c ->
                if (c.moveToFirst()) name = c.getString(0)?.substringBeforeLast('.') ?: name
            }
            vm.addPickedTrack(name, uri.toString())
        }
    }

    Column(modifier = Modifier.fillMaxSize().padding(14.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
        // Player Deck
        Column(
            modifier = Modifier.fillMaxWidth().clip(RoundedCornerShape(20.dp)).background(NexusSurface).border(1.dp, NexusBorder, RoundedCornerShape(20.dp)).padding(16.dp),
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            Box(
                modifier = Modifier.size(64.dp).clip(RoundedCornerShape(16.dp)).background(accent.copy(alpha = 0.14f)),
                contentAlignment = Alignment.Center
            ) {
                Icon(Icons.Filled.MusicNote, null, tint = accent, modifier = Modifier.size(34.dp))
            }
            Spacer(Modifier.height(8.dp))
            Text(vm.currentTrack?.title ?: "בחר שיר לניגון", style = MaterialTheme.typography.titleMedium, maxLines = 1, overflow = TextOverflow.Ellipsis)
            Text(vm.currentTrack?.artist ?: "מוזיקה מקומית · Offline", style = MaterialTheme.typography.bodySmall)

            if (vm.currentTrack?.isAmbient == false && vm.playbackDurMs > 0) {
                Slider(
                    value = vm.playbackPosMs.toFloat().coerceIn(0f, vm.playbackDurMs.toFloat()),
                    onValueChange = { vm.seekAudio(it.toInt()) },
                    valueRange = 0f..vm.playbackDurMs.toFloat(),
                    modifier = Modifier.fillMaxWidth()
                )
            }

            Spacer(Modifier.height(6.dp))
            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                IconButton(onClick = { vm.shuffle = !vm.shuffle }) {
                    Icon(Icons.Filled.Shuffle, "ערבוב", tint = if (vm.shuffle) accent else NexusMuted)
                }
                IconButton(onClick = { vm.playPrev() }) {
                    Icon(Icons.Filled.SkipNext, "קודם", tint = NexusText)
                }
                FilledIconButton(
                    onClick = { vm.togglePlayPause() },
                    colors = IconButtonDefaults.filledIconButtonColors(containerColor = accent, contentColor = Color(0xFF05080B)),
                    modifier = Modifier.size(54.dp)
                ) {
                    Icon(if (vm.isPlaying) Icons.Filled.Pause else Icons.Filled.PlayArrow, "נגן/השהה")
                }
                IconButton(onClick = { vm.playNext() }) {
                    Icon(Icons.Filled.SkipPrevious, "הבא", tint = NexusText)
                }
                IconButton(onClick = { vm.repeatOne = !vm.repeatOne }) {
                    Icon(if (vm.repeatOne) Icons.Filled.RepeatOne else Icons.Filled.Repeat, "חזרה", tint = if (vm.repeatOne) accent else NexusMuted)
                }
            }
            Row(verticalAlignment = Alignment.CenterVertically, modifier = Modifier.fillMaxWidth()) {
                Icon(Icons.Filled.VolumeUp, null, tint = NexusMuted, modifier = Modifier.size(18.dp))
                Slider(value = vm.volume, onValueChange = { vm.changeVolume(it) }, modifier = Modifier.weight(1f).padding(horizontal = 8.dp))
            }
        }

        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            Button(onClick = {
                val perm = if (Build.VERSION.SDK_INT >= 33) Manifest.permission.READ_MEDIA_AUDIO else Manifest.permission.READ_EXTERNAL_STORAGE
                if (ContextCompat.checkSelfPermission(ctx, perm) == PackageManager.PERMISSION_GRANTED) vm.scanDeviceMusic()
                else permLauncher.launch(perm)
            }, modifier = Modifier.weight(1f)) { Text("סרוק מוזיקה בנגן") }
            OutlinedButton(onClick = { audioPicker.launch(arrayOf("audio/*")) }, modifier = Modifier.weight(1f)) { Text("בחר קובץ") }
        }

        LazyColumn(verticalArrangement = Arrangement.spacedBy(6.dp)) {
            items(vm.tracks) { tr ->
                val active = tr.id == vm.currentTrack?.id
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clip(RoundedCornerShape(14.dp))
                        .background(if (active) accent.copy(alpha = 0.14f) else NexusSurface)
                        .border(1.dp, if (active) accent else NexusBorder, RoundedCornerShape(14.dp))
                        .clickable { vm.playTrack(tr) }
                        .padding(12.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.SpaceBetween
                ) {
                    Column(modifier = Modifier.weight(1f)) {
                        Text(tr.title, style = MaterialTheme.typography.titleSmall, maxLines = 1, overflow = TextOverflow.Ellipsis)
                        Text("${tr.artist}${if (tr.isAmbient) " · צליל מובנה Offline" else ""}", style = MaterialTheme.typography.labelSmall)
                    }
                    Icon(if (active && vm.isPlaying) Icons.Filled.Pause else Icons.Filled.PlayArrow, null, tint = accent)
                }
            }
        }
    }
}

// ==================== 06. VOICE RECORDER ====================
@Composable
fun VoiceRecorderScreen(vm: NexusViewModel) {
    val ctx = LocalContext.current
    val scope = rememberCoroutineScope()
    val recDir = remember { File(ctx.filesDir, "recordings").apply { mkdirs() } }
    var files by remember { mutableStateOf(recDir.listFiles()?.sortedByDescending { it.lastModified() }?.toList() ?: emptyList()) }
    var status by remember { mutableStateOf("idle") } // idle, recording, paused
    var sec by remember { mutableIntStateOf(0) }
    var recorder by remember { mutableStateOf<MediaRecorder?>(null) }
    var currentFile by remember { mutableStateOf<File?>(null) }
    var playingPath by remember { mutableStateOf<String?>(null) }
    var player by remember { mutableStateOf<MediaPlayer?>(null) }
    var renamingFile by remember { mutableStateOf<File?>(null) }
    var renameText by remember { mutableStateOf("") }

    fun refresh() { files = recDir.listFiles()?.sortedByDescending { it.lastModified() }?.toList() ?: emptyList() }

    LaunchedEffect(status) {
        while (status == "recording") {
            delay(1000)
            sec += 1
        }
    }

    DisposableEffect(Unit) {
        onDispose {
            try { recorder?.stop(); recorder?.release() } catch (_: Exception) {}
            try { player?.release() } catch (_: Exception) {}
        }
    }

    fun beginRecord() {
        try {
            val out = File(recDir, "REC_${System.currentTimeMillis()}.m4a")
            @Suppress("DEPRECATION")
            val r = MediaRecorder().apply {
                setAudioSource(MediaRecorder.AudioSource.MIC)
                setOutputFormat(MediaRecorder.OutputFormat.MPEG_4)
                setAudioEncoder(MediaRecorder.AudioEncoder.AAC)
                setOutputFile(out.absolutePath)
                prepare()
                start()
            }
            recorder = r
            currentFile = out
            sec = 0
            status = "recording"
        } catch (_: Exception) {
            vm.showToast("לא ניתן להפעיל את המיקרופון במכשיר.")
        }
    }

    val permLauncher = rememberLauncherForActivityResult(ActivityResultContracts.RequestPermission()) { granted ->
        if (granted) beginRecord() else vm.showToast("יש לאשר הרשאת מיקרופון להקלטה.")
    }

    Column(modifier = Modifier.fillMaxSize().padding(14.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
        Column(
            modifier = Modifier.fillMaxWidth().clip(RoundedCornerShape(20.dp)).background(NexusSurface).border(1.dp, NexusBorder, RoundedCornerShape(20.dp)).padding(20.dp),
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            Icon(Icons.Filled.Mic, null, tint = if (status == "recording") DangerRed else MaterialTheme.colorScheme.primary, modifier = Modifier.size(44.dp))
            Spacer(Modifier.height(8.dp))
            Text(String.format(Locale.US, "%02d:%02d", sec / 60, sec % 60), fontSize = 38.sp, fontWeight = FontWeight.SemiBold, color = NexusText)
            Text(when (status) { "recording" -> "מקליט..."; "paused" -> "מושהה"; else -> "מוכן להקלטה מקומית" }, style = MaterialTheme.typography.bodySmall)
            Spacer(Modifier.height(14.dp))
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                if (status == "idle") {
                    Button(onClick = {
                        if (ContextCompat.checkSelfPermission(ctx, Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED) beginRecord()
                        else permLauncher.launch(Manifest.permission.RECORD_AUDIO)
                    }) { Text("התחל הקלטה") }
                } else {
                    OutlinedButton(onClick = {
                        if (status == "recording") { recorder?.pause(); status = "paused" }
                        else { recorder?.resume(); status = "recording" }
                    }) { Text(if (status == "recording") "השהה" else "המשך") }
                    Button(
                        colors = ButtonDefaults.buttonColors(containerColor = DangerRed),
                        onClick = {
                            try { recorder?.stop(); recorder?.release() } catch (_: Exception) {}
                            recorder = null; currentFile = null; status = "idle"
                            scope.launch { vm.store.bumpCounter("recordings") }
                            refresh()
                            vm.showToast("ההקלטה נשמרה!")
                        }
                    ) { Text("עצור ושמור") }
                }
            }
        }

        LazyColumn(verticalArrangement = Arrangement.spacedBy(8.dp)) {
            if (files.isEmpty()) item { Text("אין הקלטות שמורות עדיין.", color = NexusMuted) }
            items(files) { f ->
                val isPlayingThis = playingPath == f.absolutePath
                Row(
                    modifier = Modifier.fillMaxWidth().clip(RoundedCornerShape(14.dp)).background(NexusSurface).padding(12.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.SpaceBetween
                ) {
                    Row(verticalAlignment = Alignment.CenterVertically, modifier = Modifier.weight(1f)) {
                        IconButton(onClick = {
                            if (isPlayingThis) {
                                player?.stop(); player?.release(); player = null; playingPath = null
                            } else {
                                try {
                                    player?.release()
                                    player = MediaPlayer().apply {
                                        setDataSource(f.absolutePath)
                                        setOnCompletionListener { playingPath = null }
                                        prepare()
                                        start()
                                    }
                                    playingPath = f.absolutePath
                                } catch (_: Exception) { vm.showToast("שגיאה בהשמעת ההקלטה") }
                            }
                        }) {
                            Icon(if (isPlayingThis) Icons.Filled.Pause else Icons.Filled.PlayArrow, null, tint = MaterialTheme.colorScheme.primary)
                        }
                        Column {
                            Text(f.nameWithoutExtension, style = MaterialTheme.typography.titleSmall, maxLines = 1)
                            Text("${f.length() / 1024} KB", style = MaterialTheme.typography.labelSmall)
                        }
                    }
                    Row {
                        IconButton(onClick = { renamingFile = f; renameText = f.nameWithoutExtension }) { Icon(Icons.Filled.Edit, "שנה שם", tint = NexusSilver) }
                        IconButton(onClick = { f.delete(); refresh() }) { Icon(Icons.Filled.Delete, "מחק", tint = DangerRed) }
                    }
                }
            }
        }
    }

    renamingFile?.let { target ->
        AlertDialog(
            onDismissRequest = { renamingFile = null },
            containerColor = NexusSurfaceElevated,
            title = { Text("שינוי שם הקלטה") },
            text = { OutlinedTextField(value = renameText, onValueChange = { renameText = it }, singleLine = true) },
            confirmButton = {
                Button(onClick = {
                    if (renameText.isNotBlank()) target.renameTo(File(recDir, "${renameText.trim()}.m4a"))
                    renamingFile = null; refresh()
                }) { Text("שמור") }
            },
            dismissButton = { TextButton(onClick = { renamingFile = null }) { Text("ביטול") } }
        )
    }
}

// ==================== 07. GALLERY ====================
@Composable
fun GalleryScreen(vm: NexusViewModel) {
    val ctx = LocalContext.current
    val galDir = remember { File(ctx.filesDir, "gallery").apply { mkdirs() } }
    var files by remember { mutableStateOf(galDir.listFiles()?.sortedByDescending { it.lastModified() }?.toList() ?: emptyList()) }
    var search by remember { mutableStateOf("") }
    var viewerFile by remember { mutableStateOf<File?>(null) }

    fun refresh() { files = galDir.listFiles()?.sortedByDescending { it.lastModified() }?.toList() ?: emptyList() }

    val picker = rememberLauncherForActivityResult(ActivityResultContracts.OpenMultipleDocuments()) { uris ->
        uris.forEach { uri ->
            try {
                ctx.contentResolver.openInputStream(uri)?.use { input ->
                    val out = File(galDir, "IMG_${System.currentTimeMillis()}_${(100..999).random()}.png")
                    out.outputStream().use { input.copyTo(it) }
                }
            } catch (_: Exception) {}
        }
        refresh()
        if (uris.isNotEmpty()) vm.showToast("נוספו ${uris.size} תמונות לגלריה.")
    }

    val filtered = files.filter { search.isBlank() || it.name.contains(search, true) }

    Column(modifier = Modifier.fillMaxSize().padding(14.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
        Row(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalAlignment = Alignment.CenterVertically) {
            OutlinedTextField(value = search, onValueChange = { search = it }, placeholder = { Text("חפש תמונה...") }, modifier = Modifier.weight(1f), singleLine = true)
            Button(onClick = { picker.launch(arrayOf("image/*")) }) { Text("ייבא") }
        }
        if (filtered.isEmpty()) {
            Box(modifier = Modifier.fillMaxSize(), contentAlignment = Alignment.Center) {
                Text("הגלריה ריקה. ייבא תמונות או שמור ציור מלוח הציור.", color = NexusMuted)
            }
        } else {
            LazyColumn(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                items(filtered.chunked(2)) { row ->
                    Row(horizontalArrangement = Arrangement.spacedBy(10.dp), modifier = Modifier.fillMaxWidth()) {
                        row.forEach { f ->
                            val bmp = remember(f.absolutePath) { BitmapFactory.decodeFile(f.absolutePath) }
                            Box(
                                modifier = Modifier.weight(1f).aspectRatio(1f).clip(RoundedCornerShape(14.dp)).background(NexusSurface).clickable { viewerFile = f }
                            ) {
                                if (bmp != null) Image(bmp.asImageBitmap(), f.name, contentScale = ContentScale.Crop, modifier = Modifier.fillMaxSize())
                                Text(f.name, fontSize = 10.sp, color = Color.White, maxLines = 1, modifier = Modifier.align(Alignment.BottomStart).fillMaxWidth().background(Color.Black.copy(alpha = 0.6f)).padding(6.dp))
                            }
                        }
                        if (row.size == 1) Spacer(Modifier.weight(1f))
                    }
                }
            }
        }
    }

    viewerFile?.let { f ->
        val bmp = remember(f.absolutePath) { BitmapFactory.decodeFile(f.absolutePath) }
        Dialog(onDismissRequest = { viewerFile = null }) {
            Column(modifier = Modifier.fillMaxWidth().clip(RoundedCornerShape(18.dp)).background(NexusBg).padding(12.dp), horizontalAlignment = Alignment.CenterHorizontally) {
                if (bmp != null) Image(bmp.asImageBitmap(), f.name, modifier = Modifier.fillMaxWidth().heightIn(max = 360.dp))
                Spacer(Modifier.height(8.dp))
                Text("${f.name} · ${f.length() / 1024} KB", style = MaterialTheme.typography.bodySmall)
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    TextButton(onClick = { f.delete(); viewerFile = null; refresh() }) { Text("מחק", color = DangerRed) }
                    Button(onClick = { viewerFile = null }) { Text("סגור") }
                }
            }
        }
    }
}

// ==================== 08. FILE MANAGER ====================
@Composable
fun FileManagerScreen(vm: NexusViewModel) {
    val ctx = LocalContext.current
    val rootDir = remember { File(ctx.filesDir, "nexus_files").apply { mkdirs() } }
    var currentDir by remember { mutableStateOf(rootDir) }
    var itemsList by remember(currentDir) { mutableStateOf(currentDir.listFiles()?.sortedWith(compareBy({ !it.isDirectory }, { it.name })) ?: emptyList()) }
    var search by remember { mutableStateOf("") }
    var newFolderName by remember { mutableStateOf("") }
    var previewText by remember { mutableStateOf<Pair<String, String>?>(null) }

    fun refresh() { itemsList = currentDir.listFiles()?.sortedWith(compareBy({ !it.isDirectory }, { it.name })) ?: emptyList() }

    val filePicker = rememberLauncherForActivityResult(ActivityResultContracts.OpenDocument()) { uri ->
        if (uri != null) {
            var name = "file_${System.currentTimeMillis()}"
            ctx.contentResolver.query(uri, arrayOf(OpenableColumns.DISPLAY_NAME), null, null, null)?.use { c ->
                if (c.moveToFirst()) name = c.getString(0) ?: name
            }
            try {
                ctx.contentResolver.openInputStream(uri)?.use { input ->
                    File(currentDir, name).outputStream().use { input.copyTo(it) }
                }
                refresh()
                vm.showToast("הקובץ נשמר: $name")
            } catch (_: Exception) { vm.showToast("שגיאה בהעתקת הקובץ") }
        }
    }

    val filtered = itemsList.filter { search.isBlank() || it.name.contains(search, true) }

    Column(modifier = Modifier.fillMaxSize().padding(14.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
        Row(horizontalArrangement = Arrangement.spacedBy(6.dp), verticalAlignment = Alignment.CenterVertically) {
            if (currentDir != rootDir) {
                OutlinedButton(onClick = { currentDir = currentDir.parentFile ?: rootDir }) { Text("למעלה") }
            }
            OutlinedTextField(value = search, onValueChange = { search = it }, placeholder = { Text("חפש קובץ...") }, modifier = Modifier.weight(1f), singleLine = true)
            Button(onClick = { filePicker.launch(arrayOf("*/*")) }) { Text("הוסף") }
        }

        Row(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalAlignment = Alignment.CenterVertically) {
            OutlinedTextField(value = newFolderName, onValueChange = { newFolderName = it }, placeholder = { Text("שם תיקייה חדשה") }, modifier = Modifier.weight(1f), singleLine = true)
            OutlinedButton(onClick = {
                if (newFolderName.isNotBlank()) {
                    File(currentDir, newFolderName.trim()).mkdirs()
                    newFolderName = ""
                    refresh()
                }
            }) { Text("+ תיקייה") }
        }

        Text("תיקייה: /${currentDir.relativeTo(rootDir).path.ifBlank { "ראשי" }}", style = MaterialTheme.typography.labelSmall)

        LazyColumn(verticalArrangement = Arrangement.spacedBy(6.dp)) {
            if (filtered.isEmpty()) item { Text("התיקייה ריקה.", color = NexusMuted, modifier = Modifier.padding(12.dp)) }
            items(filtered) { f ->
                Row(
                    modifier = Modifier.fillMaxWidth().clip(RoundedCornerShape(12.dp)).background(NexusSurface).clickable {
                        if (f.isDirectory) currentDir = f
                        else if (f.extension.lowercase() in listOf("txt", "md", "json", "csv")) previewText = f.name to f.readText().take(4000)
                        else vm.showToast("${f.name} (${f.length() / 1024} KB)")
                    }.padding(12.dp),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Row(verticalAlignment = Alignment.CenterVertically, modifier = Modifier.weight(1f)) {
                        Icon(if (f.isDirectory) Icons.Filled.Folder else Icons.Filled.Description, null, tint = if (f.isDirectory) MaterialTheme.colorScheme.primary else NexusSilver)
                        Spacer(Modifier.width(10.dp))
                        Column {
                            Text(f.name, style = MaterialTheme.typography.titleSmall, maxLines = 1, overflow = TextOverflow.Ellipsis)
                            Text(if (f.isDirectory) "תיקייה" else "${f.length() / 1024} KB", style = MaterialTheme.typography.labelSmall)
                        }
                    }
                    IconButton(onClick = { f.deleteRecursively(); refresh() }) { Icon(Icons.Filled.Delete, "מחק", tint = DangerRed) }
                }
            }
        }
    }

    previewText?.let { (name, content) ->
        AlertDialog(
            onDismissRequest = { previewText = null },
            containerColor = NexusSurfaceElevated,
            title = { Text(name) },
            text = { Text(content, style = MaterialTheme.typography.bodySmall) },
            confirmButton = { Button(onClick = { previewText = null }) { Text("סגור") } }
        )
    }
}

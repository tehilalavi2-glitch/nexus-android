package com.nexus.mydigitalworld.ui.screens

import android.app.WallpaperManager
import android.graphics.Bitmap
import android.graphics.Canvas as AndroidCanvas
import android.graphics.LinearGradient
import android.graphics.Paint
import android.graphics.Shader
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.gestures.detectDragGestures
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.toArgb
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.nexus.mydigitalworld.data.HabitEntity
import com.nexus.mydigitalworld.ui.NexusViewModel
import com.nexus.mydigitalworld.ui.theme.*
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import java.io.File
import java.text.SimpleDateFormat
import java.util.Calendar
import java.util.Date
import java.util.Locale
import kotlin.random.Random

// ==================== 13. ARCADE (3 PLAYABLE GAMES) ====================
@Composable
fun ArcadeScreen(vm: NexusViewModel) {
    var game by remember { mutableStateOf("menu") }
    Column(modifier = Modifier.fillMaxSize().padding(14.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
        if (game != "menu") OutlinedButton(onClick = { game = "menu" }) { Text("חזרה למשחקים") }
        when (game) {
            "menu" -> {
                GameCard("נחש הטורקיז", "שיא: ${vm.getScore("snake")}") { game = "snake" }
                GameCard("לוח הזיכרון", "שיא שלב: ${vm.getScore("matrix")}") { game = "matrix" }
                GameCard("תגובת בזק", "שיא: ${if (vm.getScore("reflex") > 0) "${vm.getScore("reflex")}ms" else "--"}") { game = "reflex" }
            }
            "snake" -> SnakeGameView(vm)
            "matrix" -> MatrixGameView(vm)
            "reflex" -> ReflexGameView(vm)
        }
    }
}

@Composable
private fun GameCard(title: String, meta: String, onClick: () -> Unit) {
    Row(
        modifier = Modifier.fillMaxWidth().clip(RoundedCornerShape(18.dp)).background(NexusSurface).border(1.dp, NexusBorder, RoundedCornerShape(18.dp)).clickable { onClick() }.padding(18.dp),
        horizontalArrangement = Arrangement.SpaceBetween,
        verticalAlignment = Alignment.CenterVertically
    ) {
        Column {
            Text(title, style = MaterialTheme.typography.titleMedium)
            Text(meta, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.primary)
        }
        Icon(Icons.Filled.PlayArrow, null, tint = MaterialTheme.colorScheme.primary)
    }
}

@Composable
private fun SnakeGameView(vm: NexusViewModel) {
    val grid = 14
    var running by remember { mutableStateOf(false) }
    var snake by remember { mutableStateOf(listOf(Pair(7, 7), Pair(6, 7))) }
    var food by remember { mutableStateOf(Pair(10, 4)) }
    var dir by remember { mutableStateOf(Pair(1, 0)) }
    var score by remember { mutableIntStateOf(0) }
    val accent = MaterialTheme.colorScheme.primary

    LaunchedEffect(running) {
        while (running) {
            delay(175)
            val head = Pair(snake.first().first + dir.first, snake.first().second + dir.second)
            if (head.first !in 0 until grid || head.second !in 0 until grid || snake.contains(head)) {
                running = false
                vm.saveHighScore("snake", score)
                vm.showToast("סוף משחק! ניקוד: $score")
            } else {
                val next = listOf(head) + snake
                if (head == food) {
                    score += 1
                    vm.saveHighScore("snake", score)
                    snake = next
                    food = Pair(Random.nextInt(grid), Random.nextInt(grid))
                } else snake = next.dropLast(1)
            }
        }
    }

    Column(horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(10.dp), modifier = Modifier.fillMaxWidth()) {
        Text("ניקוד: $score · שיא: ${vm.getScore("snake")}", style = MaterialTheme.typography.titleSmall)
        Canvas(modifier = Modifier.size(260.dp).clip(RoundedCornerShape(14.dp)).background(Color(0xFF040608)).border(1.dp, NexusBorder, RoundedCornerShape(14.dp))) {
            val cell = size.width / grid
            drawCircle(WarmAmber, radius = cell * 0.38f, center = Offset((food.first + 0.5f) * cell, (food.second + 0.5f) * cell))
            snake.forEachIndexed { idx, p ->
                drawRect(color = if (idx == 0) accent else NexusSilver, topLeft = Offset(p.first * cell + 2f, p.second * cell + 2f), size = androidx.compose.ui.geometry.Size(cell - 4f, cell - 4f))
            }
        }
        if (!running) {
            Button(onClick = { snake = listOf(Pair(7, 7), Pair(6, 7)); dir = Pair(1, 0); score = 0; running = true }) { Text("התחל משחק") }
        }
        Column(horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(6.dp)) {
            Button(onClick = { if (dir.second != 1) dir = Pair(0, -1) }) { Text("▲") }
            Row(horizontalArrangement = Arrangement.spacedBy(14.dp)) {
                Button(onClick = { if (dir.first != 1) dir = Pair(-1, 0) }) { Text("◄") }
                Button(onClick = { if (dir.second != -1) dir = Pair(0, 1) }) { Text("▼") }
                Button(onClick = { if (dir.first != -1) dir = Pair(1, 0) }) { Text("►") }
            }
        }
    }
}

@Composable
private fun MatrixGameView(vm: NexusViewModel) {
    var level by remember { mutableIntStateOf(1) }
    var pattern by remember { mutableStateOf(setOf<Int>()) }
    var picked by remember { mutableStateOf(setOf<Int>()) }
    var phase by remember { mutableStateOf("idle") }

    LaunchedEffect(phase, level) {
        if (phase == "show") {
            delay(1100L + level * 180L)
            phase = "guess"
        }
    }

    fun start(lvl: Int) {
        val count = (2 + lvl).coerceAtMost(9)
        val set = mutableSetOf<Int>()
        while (set.size < count) set.add(Random.nextInt(16))
        pattern = set; picked = emptySet(); level = lvl; phase = "show"
    }

    Column(horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(12.dp), modifier = Modifier.fillMaxWidth()) {
        Text("שלב: $level · שיא: ${vm.getScore("matrix")}", style = MaterialTheme.typography.titleSmall)
        Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
            for (r in 0 until 4) {
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    for (c in 0 until 4) {
                        val i = r * 4 + c
                        val lit = (phase == "show" && i in pattern) || i in picked
                        Box(
                            modifier = Modifier.size(60.dp).clip(RoundedCornerShape(12.dp))
                                .background(if (lit) MaterialTheme.colorScheme.primary else NexusSurface)
                                .border(1.dp, NexusBorder, RoundedCornerShape(12.dp))
                                .clickable {
                                    if (phase != "guess" || i in picked) return@clickable
                                    if (i !in pattern) { phase = "fail"; vm.showToast("טעית באריח!") }
                                    else {
                                        picked = picked + i
                                        if (picked.size == pattern.size) {
                                            vm.saveHighScore("matrix", level)
                                            start(level + 1)
                                        }
                                    }
                                }
                        )
                    }
                }
            }
        }
        if (phase == "idle" || phase == "fail") Button(onClick = { start(1) }) { Text(if (phase == "fail") "נסה שוב" else "התחל") }
    }
}

@Composable
private fun ReflexGameView(vm: NexusViewModel) {
    var phase by remember { mutableStateOf("idle") }
    var startMs by remember { mutableLongStateOf(0L) }
    var result by remember { mutableLongStateOf(0L) }

    LaunchedEffect(phase) {
        if (phase == "wait") {
            delay(Random.nextLong(1400L, 3800L))
            startMs = System.currentTimeMillis()
            phase = "go"
        }
    }

    val bg = when (phase) {
        "go" -> AccentEmerald.copy(alpha = 0.35f)
        "wait" -> WarmAmber.copy(alpha = 0.2f)
        "early" -> DangerRed.copy(alpha = 0.25f)
        else -> NexusSurface
    }
    Box(
        modifier = Modifier.fillMaxWidth().height(260.dp).clip(RoundedCornerShape(22.dp)).background(bg).border(1.dp, NexusBorder, RoundedCornerShape(22.dp)).clickable {
            when (phase) {
                "idle", "done", "early" -> phase = "wait"
                "wait" -> phase = "early"
                "go" -> {
                    result = System.currentTimeMillis() - startMs
                    vm.saveHighScore("reflex", result.toInt(), lowerIsBetter = true)
                    phase = "done"
                }
            }
        },
        contentAlignment = Alignment.Center
    ) {
        Text(
            when (phase) {
                "wait" -> "המתן לירוק..."
                "go" -> "לחץ עכשיו!"
                "early" -> "מוקדם מדי! לחץ שוב"
                "done" -> "${result}ms — לחץ לסיבוב נוסף"
                else -> "לחץ כדי להתחיל"
            },
            style = MaterialTheme.typography.headlineSmall
        )
    }
}

// ==================== 14. DRAWING PAD ====================
private data class StrokeData(val points: List<Offset>, val color: Color, val width: Float)

@Composable
fun DrawingPadScreen(vm: NexusViewModel) {
    val ctx = LocalContext.current
    val scope = rememberCoroutineScope()
    var strokes by remember { mutableStateOf(listOf<StrokeData>()) }
    var activePoints by remember { mutableStateOf(listOf<Offset>()) }
    var brushColor by remember { mutableStateOf(AccentTurquoise) }
    var brushWidth by remember { mutableFloatStateOf(10f) }
    var isEraser by remember { mutableStateOf(false) }

    val palette = listOf(AccentTurquoise, NexusText, AccentSapphire, AccentEmerald, WarmAmber, DangerRed)

    Column(modifier = Modifier.fillMaxSize().padding(14.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
        Row(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalAlignment = Alignment.CenterVertically) {
            palette.forEach { c ->
                Box(
                    modifier = Modifier.size(30.dp).clip(CircleShape).background(c)
                        .border(if (!isEraser && brushColor == c) 2.dp else 0.dp, Color.White, CircleShape)
                        .clickable { brushColor = c; isEraser = false }
                )
            }
            Spacer(Modifier.weight(1f))
            FilterChip(selected = isEraser, onClick = { isEraser = !isEraser }, label = { Text("מחק") })
        }

        Row(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalAlignment = Alignment.CenterVertically) {
            OutlinedButton(enabled = strokes.isNotEmpty(), onClick = { strokes = strokes.dropLast(1) }) { Text("ביטול") }
            OutlinedButton(onClick = { strokes = emptyList() }) { Text("נקה") }
            Button(onClick = {
                val bmp = Bitmap.createBitmap(800, 600, Bitmap.Config.ARGB_8888)
                val c = AndroidCanvas(bmp)
                c.drawColor(android.graphics.Color.rgb(8, 12, 16))
                val paint = Paint().apply { isAntiAlias = true; style = Paint.Style.STROKE; strokeCap = Paint.Cap.ROUND }
                strokes.forEach { s ->
                    paint.color = s.color.toArgb()
                    paint.strokeWidth = s.width
                    for (i in 1 until s.points.size) {
                        c.drawLine(s.points[i - 1].x, s.points[i - 1].y, s.points[i].x, s.points[i].y, paint)
                    }
                }
                val dir = File(ctx.filesDir, "gallery").apply { mkdirs() }
                File(dir, "DRAW_${System.currentTimeMillis()}.png").outputStream().use { bmp.compress(Bitmap.CompressFormat.PNG, 95, it) }
                scope.launch { vm.store.bumpCounter("drawings") }
                vm.showToast("הציור נשמר בגלריה!")
            }) { Text("שמור לגלריה") }
        }

        Box(
            modifier = Modifier.fillMaxWidth().weight(1f).clip(RoundedCornerShape(18.dp)).background(Color(0xFF080C10)).border(1.dp, NexusBorder, RoundedCornerShape(18.dp))
                .pointerInput(brushColor, brushWidth, isEraser) {
                    detectDragGestures(
                        onDragStart = { offset -> activePoints = listOf(offset) },
                        onDrag = { change, _ -> change.consume(); activePoints = activePoints + change.position },
                        onDragEnd = {
                            if (activePoints.isNotEmpty()) {
                                strokes = strokes + StrokeData(activePoints, if (isEraser) Color(0xFF080C10) else brushColor, if (isEraser) brushWidth * 2.5f else brushWidth)
                                activePoints = emptyList()
                            }
                        }
                    )
                }
        ) {
            Canvas(modifier = Modifier.fillMaxSize()) {
                (strokes + StrokeData(activePoints, if (isEraser) Color(0xFF080C10) else brushColor, if (isEraser) brushWidth * 2.5f else brushWidth)).forEach { st ->
                    if (st.points.size > 1) {
                        val p = Path().apply {
                            moveTo(st.points.first().x, st.points.first().y)
                            st.points.drop(1).forEach { lineTo(it.x, it.y) }
                        }
                        drawPath(p, st.color, style = Stroke(width = st.width, cap = StrokeCap.Round))
                    }
                }
            }
        }
    }
}

// ==================== 15. HABIT TRACKER ====================
@Composable
fun HabitTrackerScreen(vm: NexusViewModel) {
    val habits by vm.habits.collectAsState()
    val scope = rememberCoroutineScope()
    var name by remember { mutableStateOf("") }
    val last7 = remember {
        (6 downTo 0).map { offset ->
            val cal = Calendar.getInstance().apply { add(Calendar.DAY_OF_YEAR, -offset) }
            SimpleDateFormat("yyyy-MM-dd", Locale.US).format(cal.time) to SimpleDateFormat("EEEEE", Locale("he", "IL")).format(cal.time)
        }
    }

    Column(modifier = Modifier.fillMaxSize().padding(14.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
        Row(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalAlignment = Alignment.CenterVertically) {
            OutlinedTextField(value = name, onValueChange = { name = it }, label = { Text("הרגל חדש") }, modifier = Modifier.weight(1f), singleLine = true)
            Button(onClick = {
                if (name.isNotBlank()) {
                    scope.launch { vm.dao.upsertHabit(HabitEntity(name = name.trim())) }
                    name = ""
                }
            }) { Text("הוסף") }
        }

        LazyColumn(verticalArrangement = Arrangement.spacedBy(10.dp)) {
            items(habits) { h ->
                val doneSet = h.completedDatesCsv.split(",").filter { it.isNotBlank() }.toSet()
                Column(modifier = Modifier.fillMaxWidth().clip(RoundedCornerShape(16.dp)).background(NexusSurface).border(1.dp, NexusBorder, RoundedCornerShape(16.dp)).padding(14.dp)) {
                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                        Column {
                            Text(h.name, style = MaterialTheme.typography.titleSmall)
                            Text("בוצעו: ${doneSet.size} ימים · יעד שבועי ${h.goalPerWeek}", style = MaterialTheme.typography.labelSmall)
                        }
                        IconButton(onClick = { scope.launch { vm.dao.deleteHabit(h) } }) { Icon(Icons.Filled.Delete, null, tint = DangerRed) }
                    }
                    Spacer(Modifier.height(8.dp))
                    Row(horizontalArrangement = Arrangement.spacedBy(6.dp), modifier = Modifier.fillMaxWidth()) {
                        last7.forEach { (iso, dayLabel) ->
                            val done = iso in doneSet
                            Box(
                                modifier = Modifier.weight(1f).clip(RoundedCornerShape(10.dp))
                                    .background(if (done) MaterialTheme.colorScheme.primary else NexusSurfaceElevated)
                                    .clickable {
                                        val next = if (done) doneSet - iso else doneSet + iso
                                        scope.launch {
                                            vm.dao.upsertHabit(h.copy(completedDatesCsv = next.joinToString(",")))
                                            if (!done) vm.store.bumpCounter("habits")
                                        }
                                    }
                                    .padding(vertical = 8.dp),
                                contentAlignment = Alignment.Center
                            ) {
                                Text(dayLabel, fontSize = 12.sp, color = if (done) Color(0xFF05080B) else NexusSilver, fontWeight = FontWeight.SemiBold)
                            }
                        }
                    }
                }
            }
        }
    }
}

// ==================== 16. WALLPAPER LAB ====================
@Composable
fun WallpaperLabScreen(vm: NexusViewModel) {
    val ctx = LocalContext.current
    val presets = listOf(
        Triple("אופסידיאן אופק", android.graphics.Color.rgb(5, 8, 12), android.graphics.Color.rgb(0, 120, 118)),
        Triple("חצות כסופה", android.graphics.Color.rgb(8, 11, 16), android.graphics.Color.rgb(70, 88, 108)),
        Triple("אוקיינוס עמוק", android.graphics.Color.rgb(5, 10, 22), android.graphics.Color.rgb(20, 110, 165)),
        Triple("ירקן לילי", android.graphics.Color.rgb(5, 12, 10), android.graphics.Color.rgb(16, 110, 78))
    )

    LazyColumn(modifier = Modifier.fillMaxSize().padding(14.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
        item { Text("לחץ על רקע להגדרה ישירה כרקע הנגן", style = MaterialTheme.typography.bodySmall) }
        items(presets) { (title, c1, c2) ->
            Box(
                modifier = Modifier.fillMaxWidth().height(130.dp).clip(RoundedCornerShape(18.dp))
                    .background(Brush.linearGradient(listOf(Color(c1), Color(c2))))
                    .border(1.dp, NexusBorder, RoundedCornerShape(18.dp))
                    .clickable {
                        try {
                            val bmp = Bitmap.createBitmap(720, 1280, Bitmap.Config.ARGB_8888)
                            val c = AndroidCanvas(bmp)
                            val paint = Paint().apply {
                                shader = LinearGradient(0f, 0f, 720f, 1280f, c1, c2, Shader.TileMode.CLAMP)
                            }
                            c.drawRect(0f, 0f, 720f, 1280f, paint)
                            WallpaperManager.getInstance(ctx).setBitmap(bmp)
                            vm.showToast("רקע המכשיר הוחלף ל-$title!")
                        } catch (_: Exception) {
                            vm.showToast("לא ניתן להחליף רקע במכשיר זה.")
                        }
                    }
                    .padding(16.dp),
                contentAlignment = Alignment.BottomStart
            ) {
                Text(title, style = MaterialTheme.typography.titleMedium, color = Color.White)
            }
        }
    }
}

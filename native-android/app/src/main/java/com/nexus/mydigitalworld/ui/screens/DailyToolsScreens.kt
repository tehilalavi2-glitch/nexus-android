package com.nexus.mydigitalworld.ui.screens

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.window.Dialog
import com.nexus.mydigitalworld.data.AlarmEntity
import com.nexus.mydigitalworld.data.CalcHistoryEntity
import com.nexus.mydigitalworld.data.CalendarEventEntity
import com.nexus.mydigitalworld.data.NoteEntity
import com.nexus.mydigitalworld.ui.NexusViewModel
import com.nexus.mydigitalworld.ui.theme.*
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import java.text.SimpleDateFormat
import java.util.Calendar
import java.util.Date
import java.util.Locale
import java.util.TimeZone
import kotlin.math.cos
import kotlin.math.sin

// ==================== 01. CLOCK ====================
@Composable
fun ClockScreen(vm: NexusViewModel) {
    var tab by remember { mutableStateOf("clock") }
    var analog by remember { mutableStateOf(false) }
    var fullscreen by remember { mutableStateOf(false) }
    val alarms by vm.alarms.collectAsState()
    val scope = rememberCoroutineScope()
    val accent = MaterialTheme.colorScheme.primary

    var alarmTime by remember { mutableStateOf("07:30") }
    var alarmLabel by remember { mutableStateOf("") }
    var swRunning by remember { mutableStateOf(false) }
    var swMs by remember { mutableLongStateOf(0L) }
    var laps by remember { mutableStateOf(listOf<Long>()) }
    var timerMinInput by remember { mutableStateOf("5") }

    LaunchedEffect(swRunning) {
        if (!swRunning) return@LaunchedEffect
        val start = System.currentTimeMillis() - swMs
        while (swRunning) {
            swMs = System.currentTimeMillis() - start
            delay(50)
        }
    }

    val timeMain = remember(vm.nowMillis) { SimpleDateFormat("HH:mm:ss", Locale.getDefault()).format(Date(vm.nowMillis)) }
    val dateStr = remember(vm.nowMillis) { SimpleDateFormat("EEEE, d MMMM yyyy", Locale("he", "IL")).format(Date(vm.nowMillis)) }

    if (fullscreen) {
        Dialog(onDismissRequest = { fullscreen = false }) {
            Column(
                modifier = Modifier.fillMaxSize().background(Color(0xFF040608)).clickable { fullscreen = false },
                verticalArrangement = Arrangement.Center,
                horizontalAlignment = Alignment.CenterHorizontally
            ) {
                Text(timeMain, fontSize = 54.sp, fontWeight = FontWeight.Bold, color = NexusText)
                Spacer(Modifier.height(8.dp))
                Text(dateStr, color = NexusMuted)
                Spacer(Modifier.height(16.dp))
                Text("לחץ לחזרה", fontSize = 12.sp, color = accent)
            }
        }
    }

    Column(modifier = Modifier.fillMaxSize().padding(14.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
        LazyRow(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
            val tabs = listOf("clock" to "שעון", "alarm" to "מעורר", "timer" to "טיימר", "sw" to "סטופר", "world" to "עולמי")
            items(tabs) { (k, label) ->
                FilterChip(selected = tab == k, onClick = { tab = k }, label = { Text(label) })
            }
        }

        when (tab) {
            "clock" -> {
                Column(
                    modifier = Modifier.fillMaxWidth().clip(RoundedCornerShape(20.dp)).background(NexusSurface).border(1.dp, NexusBorder, RoundedCornerShape(20.dp)).padding(20.dp),
                    horizontalAlignment = Alignment.CenterHorizontally
                ) {
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        OutlinedButton(onClick = { analog = !analog }) { Text(if (analog) "דיגיטלי" else "אנלוגי") }
                        OutlinedButton(onClick = { fullscreen = true }) { Text("מסך מלא") }
                    }
                    Spacer(Modifier.height(20.dp))
                    if (!analog) {
                        Text(timeMain, fontSize = 48.sp, fontWeight = FontWeight.SemiBold, color = NexusText)
                    } else {
                        val cal = Calendar.getInstance().apply { timeInMillis = vm.nowMillis }
                        val sec = cal.get(Calendar.SECOND)
                        val min = cal.get(Calendar.MINUTE)
                        val hr = cal.get(Calendar.HOUR)
                        Canvas(modifier = Modifier.size(200.dp)) {
                            val r = size.minDimension / 2f
                            val c = Offset(r, r)
                            drawCircle(color = NexusSilver.copy(alpha = 0.25f), radius = r - 4f, style = Stroke(3f))
                            for (i in 0 until 12) {
                                val a = Math.toRadians((i * 30 - 90).toDouble())
                                drawLine(NexusMuted, Offset(c.x + cos(a).toFloat() * (r - 22f), c.y + sin(a).toFloat() * (r - 22f)), Offset(c.x + cos(a).toFloat() * (r - 8f), c.y + sin(a).toFloat() * (r - 8f)), strokeWidth = if (i % 3 == 0) 4f else 2f)
                            }
                            val hA = Math.toRadians(((hr + min / 60f) * 30 - 90).toDouble())
                            val mA = Math.toRadians((min * 6 - 90).toDouble())
                            val sA = Math.toRadians((sec * 6 - 90).toDouble())
                            drawLine(NexusText, c, Offset(c.x + cos(hA).toFloat() * (r * 0.5f), c.y + sin(hA).toFloat() * (r * 0.5f)), strokeWidth = 8f, cap = StrokeCap.Round)
                            drawLine(NexusSilver, c, Offset(c.x + cos(mA).toFloat() * (r * 0.72f), c.y + sin(mA).toFloat() * (r * 0.72f)), strokeWidth = 5f, cap = StrokeCap.Round)
                            drawLine(accent, c, Offset(c.x + cos(sA).toFloat() * (r * 0.82f), c.y + sin(sA).toFloat() * (r * 0.82f)), strokeWidth = 3f, cap = StrokeCap.Round)
                            drawCircle(accent, radius = 7f, center = c)
                        }
                    }
                    Spacer(Modifier.height(10.dp))
                    Text(dateStr, color = NexusMuted)
                }
            }
            "alarm" -> {
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalAlignment = Alignment.CenterVertically) {
                    OutlinedTextField(value = alarmTime, onValueChange = { alarmTime = it }, label = { Text("HH:MM") }, modifier = Modifier.width(105.dp), singleLine = true)
                    OutlinedTextField(value = alarmLabel, onValueChange = { alarmLabel = it }, label = { Text("תיאור") }, modifier = Modifier.weight(1f), singleLine = true)
                    Button(onClick = {
                        if (alarmTime.matches(Regex("^\\d{2}:\\d{2}$"))) {
                            scope.launch { vm.dao.upsertAlarm(AlarmEntity(time = alarmTime, label = alarmLabel.ifBlank { "שעון מעורר" })) }
                            alarmLabel = ""
                            vm.showToast("שעון מעורר נשמר.")
                        } else vm.showToast("הזן שעה בפורמט 07:30")
                    }) { Text("הוסף") }
                }
                LazyColumn(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    items(alarms) { al ->
                        Row(
                            modifier = Modifier.fillMaxWidth().clip(RoundedCornerShape(14.dp)).background(NexusSurface).padding(14.dp),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Column {
                                Text(al.time, fontSize = 22.sp, fontWeight = FontWeight.SemiBold, color = NexusText)
                                Text(al.label, style = MaterialTheme.typography.bodySmall)
                            }
                            Row(verticalAlignment = Alignment.CenterVertically) {
                                Switch(checked = al.enabled, onCheckedChange = { scope.launch { vm.dao.upsertAlarm(al.copy(enabled = it)) } })
                                IconButton(onClick = { scope.launch { vm.dao.deleteAlarm(al) } }) { Icon(Icons.Filled.Delete, "מחק", tint = DangerRed) }
                            }
                        }
                    }
                }
            }
            "timer" -> {
                Column(
                    modifier = Modifier.fillMaxWidth().clip(RoundedCornerShape(20.dp)).background(NexusSurface).padding(20.dp),
                    horizontalAlignment = Alignment.CenterHorizontally,
                    verticalArrangement = Arrangement.spacedBy(12.dp)
                ) {
                    val m = vm.timerRemainingSec / 60
                    val s = vm.timerRemainingSec % 60
                    Text(String.format(Locale.US, "%02d:%02d", m, s), fontSize = 48.sp, fontWeight = FontWeight.SemiBold, color = NexusText)
                    LinearProgressIndicator(
                        progress = { if (vm.timerTotalSec > 0) vm.timerRemainingSec.toFloat() / vm.timerTotalSec else 0f },
                        modifier = Modifier.fillMaxWidth().height(6.dp)
                    )
                    Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                        listOf(1, 5, 10, 25).forEach { min ->
                            OutlinedButton(onClick = { vm.startTimer(min * 60) }) { Text("${min} דק׳") }
                        }
                    }
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalAlignment = Alignment.CenterVertically) {
                        OutlinedTextField(value = timerMinInput, onValueChange = { timerMinInput = it.filter(Char::isDigit) }, label = { Text("דקות") }, modifier = Modifier.width(100.dp), singleLine = true)
                        Button(onClick = {
                            if (vm.timerRunning) vm.pauseTimer()
                            else if (vm.timerRemainingSec in 1 until vm.timerTotalSec) vm.resumeTimer()
                            else vm.startTimer((timerMinInput.toIntOrNull() ?: 5) * 60)
                        }) { Text(if (vm.timerRunning) "השהה" else "התחל") }
                        OutlinedButton(onClick = { vm.resetTimer() }) { Text("איפוס") }
                    }
                }
            }
            "sw" -> {
                Column(
                    modifier = Modifier.fillMaxWidth().clip(RoundedCornerShape(20.dp)).background(NexusSurface).padding(20.dp),
                    horizontalAlignment = Alignment.CenterHorizontally
                ) {
                    val mins = (swMs / 60000).toInt()
                    val secs = ((swMs % 60000) / 1000).toInt()
                    val cs = ((swMs % 1000) / 10).toInt()
                    Text(String.format(Locale.US, "%02d:%02d.%02d", mins, secs, cs), fontSize = 44.sp, fontWeight = FontWeight.SemiBold, color = NexusText)
                    Spacer(Modifier.height(14.dp))
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        Button(onClick = { swRunning = !swRunning }) { Text(if (swRunning) "עצור" else "התחל") }
                        OutlinedButton(onClick = { if (swMs > 0) laps = listOf(swMs) + laps }) { Text("הקפה") }
                        OutlinedButton(onClick = { swRunning = false; swMs = 0L; laps = emptyList() }) { Text("איפוס") }
                    }
                    Spacer(Modifier.height(10.dp))
                    laps.take(8).forEachIndexed { idx, l ->
                        Text("הקפה ${laps.size - idx}: ${l / 1000}.${(l % 1000) / 10} שנ׳", style = MaterialTheme.typography.bodySmall)
                    }
                }
            }
            "world" -> {
                val cities = listOf(
                    "ירושלים" to "Asia/Jerusalem",
                    "לונדון" to "Europe/London",
                    "ניו יורק" to "America/New_York",
                    "טוקיו" to "Asia/Tokyo",
                    "ברלין" to "Europe/Berlin"
                )
                LazyColumn(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    items(cities) { (city, tz) ->
                        val fmt = SimpleDateFormat("HH:mm:ss", Locale.US).apply { timeZone = TimeZone.getTimeZone(tz) }
                        Row(
                            modifier = Modifier.fillMaxWidth().clip(RoundedCornerShape(14.dp)).background(NexusSurface).padding(16.dp),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Column {
                                Text(city, style = MaterialTheme.typography.titleMedium)
                                Text(tz, style = MaterialTheme.typography.labelSmall)
                            }
                            Text(fmt.format(Date(vm.nowMillis)), fontSize = 22.sp, fontWeight = FontWeight.SemiBold, color = accent)
                        }
                    }
                }
            }
        }
    }
}

// ==================== 02. CALCULATOR ====================
private class ArithParser(private val s: String) {
    private var i = 0

    fun parseExpr(): Double {
        var v = parseTerm()
        while (i < s.length && (s[i] == '+' || s[i] == '-')) {
            val op = s[i++]
            val r = parseTerm()
            v = if (op == '+') v + r else v - r
        }
        return v
    }

    private fun parseTerm(): Double {
        var v = parseFactor()
        while (i < s.length && (s[i] == '*' || s[i] == '/')) {
            val op = s[i++]
            val r = parseFactor()
            v = if (op == '*') v * r else if (r == 0.0) throw ArithmeticException("חלוקה באפס") else v / r
        }
        return v
    }

    private fun parseFactor(): Double {
        var sign = 1.0
        while (i < s.length && (s[i] == '+' || s[i] == '-')) {
            if (s[i] == '-') sign *= -1
            i++
        }
        var v: Double
        if (i < s.length && s[i] == '(') {
            i++
            v = parseExpr()
            if (i < s.length && s[i] == ')') i++
        } else {
            val st = i
            while (i < s.length && (s[i].isDigit() || s[i] == '.')) i++
            v = s.substring(st, i).toDouble()
        }
        while (i < s.length && s[i] == '%') {
            v /= 100.0
            i++
        }
        return sign * v
    }
}

private fun evalArithmetic(raw: String): Double {
    val s = raw.replace("×", "*").replace("÷", "/").replace("−", "-").replace(" ", "")
    return ArithParser(s).parseExpr()
}

@Composable
fun CalculatorScreen(vm: NexusViewModel) {
    var expr by remember { mutableStateOf("") }
    var display by remember { mutableStateOf("0") }
    var showHistory by remember { mutableStateOf(false) }
    val history by vm.calcHistory.collectAsState()
    val scope = rememberCoroutineScope()

    val rows = listOf(
        listOf("C", "(", ")", "÷"),
        listOf("7", "8", "9", "×"),
        listOf("4", "5", "6", "−"),
        listOf("1", "2", "3", "+"),
        listOf("0", ".", "%", "=")
    )

    Column(modifier = Modifier.fillMaxSize().padding(14.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
        Column(modifier = Modifier.fillMaxWidth().clip(RoundedCornerShape(18.dp)).background(NexusSurface).border(1.dp, NexusBorder, RoundedCornerShape(18.dp)).padding(16.dp)) {
            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                TextButton(onClick = { showHistory = !showHistory }) { Text(if (showHistory) "מקלדת" else "היסטוריה (${history.size})") }
                TextButton(onClick = { if (expr.isNotEmpty()) expr = expr.dropLast(1) }) { Text("מחק תו") }
            }
            Text(expr.ifBlank { " " }, style = MaterialTheme.typography.bodyMedium, color = NexusMuted)
            Text(display, fontSize = 36.sp, fontWeight = FontWeight.SemiBold, color = NexusText)
        }

        if (showHistory) {
            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.End) {
                TextButton(onClick = { scope.launch { vm.dao.clearCalcHistory() } }) { Text("נקה היסטוריה", color = DangerRed) }
            }
            LazyColumn(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                items(history) { h ->
                    Row(
                        modifier = Modifier.fillMaxWidth().clip(RoundedCornerShape(12.dp)).background(NexusSurface).clickable { expr = h.result; display = h.result; showHistory = false }.padding(12.dp),
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        Text(h.expression, color = NexusMuted)
                        Text("= ${h.result}", color = MaterialTheme.colorScheme.primary, fontWeight = FontWeight.SemiBold)
                    }
                }
            }
        } else {
            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                rows.forEach { r ->
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.fillMaxWidth()) {
                        r.forEach { k ->
                            val isEq = k == "="
                            val isClear = k == "C"
                            Button(
                                onClick = {
                                    when (k) {
                                        "C" -> { expr = ""; display = "0" }
                                        "=" -> {
                                            try {
                                                val v = evalArithmetic(expr)
                                                val formatted = if (v % 1.0 == 0.0) v.toLong().toString() else "%.6f".format(Locale.US, v).trimEnd('0').trimEnd('.')
                                                scope.launch { vm.dao.insertCalc(CalcHistoryEntity(expression = expr, result = formatted)) }
                                                display = formatted; expr = formatted
                                            } catch (_: Exception) { display = "שגיאה" }
                                        }
                                        else -> expr += k
                                    }
                                },
                                modifier = Modifier.weight(1f).height(58.dp),
                                shape = RoundedCornerShape(14.dp),
                                colors = ButtonDefaults.buttonColors(
                                    containerColor = when {
                                        isEq -> MaterialTheme.colorScheme.primary
                                        isClear -> DangerRed.copy(alpha = 0.25f)
                                        else -> NexusSurfaceElevated
                                    },
                                    contentColor = if (isEq) Color(0xFF05080B) else NexusText
                                )
                            ) {
                                Text(k, fontSize = 20.sp, fontWeight = FontWeight.SemiBold)
                            }
                        }
                    }
                }
            }
        }
    }
}

// ==================== 03. QUICK NOTES ====================
@Composable
fun QuickNotesScreen(vm: NexusViewModel) {
    val notes by vm.notes.collectAsState()
    val scope = rememberCoroutineScope()
    var search by remember { mutableStateOf("") }
    var onlyFav by remember { mutableStateOf(false) }
    var editing by remember { mutableStateOf<NoteEntity?>(null) }

    editing?.let { current ->
        var title by remember(current.id) { mutableStateOf(current.title) }
        var body by remember(current.id) { mutableStateOf(current.content) }
        var cat by remember(current.id) { mutableStateOf(current.category) }
        var fav by remember(current.id) { mutableStateOf(current.favorite) }

        Column(modifier = Modifier.fillMaxSize().padding(14.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                OutlinedButton(onClick = { editing = null }) { Text("סיום") }
                Row {
                    IconButton(onClick = { fav = !fav }) {
                        Icon(if (fav) Icons.Filled.Star else Icons.Filled.StarBorder, "מועדף", tint = if (fav) WarmAmber else NexusMuted)
                    }
                    if (current.id != 0L) {
                        IconButton(onClick = {
                            scope.launch { vm.dao.deleteNote(current) }
                            editing = null
                        }) { Icon(Icons.Filled.Delete, "מחק", tint = DangerRed) }
                    }
                    Button(onClick = {
                        scope.launch {
                            vm.dao.upsertNote(current.copy(title = title.ifBlank { "פתק חדש" }, content = body, category = cat, favorite = fav, updatedAt = System.currentTimeMillis()))
                            if (current.id == 0L) vm.store.bumpCounter("notes")
                        }
                        vm.showToast("הפתק נשמר!")
                        editing = null
                    }) { Text("שמור") }
                }
            }
            OutlinedTextField(value = title, onValueChange = { title = it }, label = { Text("כותרת") }, modifier = Modifier.fillMaxWidth(), singleLine = true)
            LazyRow(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                items(listOf("כללי", "אישי", "רעיונות", "עבודה", "רשימות")) { c ->
                    FilterChip(selected = cat == c, onClick = { cat = c }, label = { Text(c) })
                }
            }
            OutlinedTextField(value = body, onValueChange = { body = it }, label = { Text("תוכן הפתק...") }, modifier = Modifier.fillMaxWidth().weight(1f))
        }
        return
    }

    val filtered = notes.filter {
        (!onlyFav || it.favorite) && (search.isBlank() || it.title.contains(search, true) || it.content.contains(search, true))
    }

    Column(modifier = Modifier.fillMaxSize().padding(14.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
        Row(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalAlignment = Alignment.CenterVertically) {
            OutlinedTextField(value = search, onValueChange = { search = it }, placeholder = { Text("חיפוש...") }, modifier = Modifier.weight(1f), singleLine = true)
            FilterChip(selected = onlyFav, onClick = { onlyFav = !onlyFav }, label = { Text("מועדפים") })
            Button(onClick = { editing = NoteEntity(title = "", content = "") }) { Text("+ חדש") }
        }

        if (filtered.isEmpty()) {
            Box(modifier = Modifier.fillMaxSize(), contentAlignment = Alignment.Center) {
                Text("אין פתקים עדיין. לחץ + חדש כדי ליצור פתק.", color = NexusMuted)
            }
        } else {
            LazyColumn(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                items(filtered) { n ->
                    Column(
                        modifier = Modifier.fillMaxWidth().clip(RoundedCornerShape(14.dp)).background(NexusSurface).border(1.dp, NexusBorder, RoundedCornerShape(14.dp)).clickable { editing = n }.padding(14.dp)
                    ) {
                        Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                            Text(n.title, style = MaterialTheme.typography.titleSmall)
                            if (n.favorite) Icon(Icons.Filled.Star, null, tint = WarmAmber, modifier = Modifier.size(16.dp))
                        }
                        if (n.content.isNotBlank()) Text(n.content, style = MaterialTheme.typography.bodySmall, maxLines = 2)
                        Text(n.category, fontSize = 11.sp, color = MaterialTheme.colorScheme.primary)
                    }
                }
            }
        }
    }
}

// ==================== 04. CALENDAR ====================
@Composable
fun CalendarScreen(vm: NexusViewModel) {
    val events by vm.events.collectAsState()
    val scope = rememberCoroutineScope()
    val todayIso = remember { SimpleDateFormat("yyyy-MM-dd", Locale.US).format(Date()) }
    var selectedIso by remember { mutableStateOf(todayIso) }
    var newTitle by remember { mutableStateOf("") }
    var newTime by remember { mutableStateOf("10:00") }
    var isTask by remember { mutableStateOf(false) }
    var important by remember { mutableStateOf(false) }

    val dayEvents = events.filter { it.dateIso == selectedIso }

    Column(modifier = Modifier.fillMaxSize().padding(14.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
        // Horizontal 14-day picker
        val days = remember {
            List(14) { i ->
                val cal = Calendar.getInstance().apply { add(Calendar.DAY_OF_YEAR, i - 3) }
                SimpleDateFormat("yyyy-MM-dd", Locale.US).format(cal.time) to SimpleDateFormat("d/M", Locale.US).format(cal.time)
            }
        }
        LazyRow(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
            items(days) { (iso, label) ->
                val active = iso == selectedIso
                Box(
                    modifier = Modifier
                        .clip(RoundedCornerShape(12.dp))
                        .background(if (active) MaterialTheme.colorScheme.primary else NexusSurface)
                        .border(1.dp, if (iso == todayIso) MaterialTheme.colorScheme.primary else NexusBorder, RoundedCornerShape(12.dp))
                        .clickable { selectedIso = iso }
                        .padding(horizontal = 14.dp, vertical = 10.dp)
                ) {
                    Text(label, color = if (active) Color(0xFF05080B) else NexusText, fontWeight = FontWeight.SemiBold)
                }
            }
        }

        Column(modifier = Modifier.fillMaxWidth().clip(RoundedCornerShape(16.dp)).background(NexusSurface).padding(12.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
            OutlinedTextField(value = newTitle, onValueChange = { newTitle = it }, label = { Text("אירוע / משימה חדשה ל-$selectedIso") }, modifier = Modifier.fillMaxWidth(), singleLine = true)
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalAlignment = Alignment.CenterVertically) {
                OutlinedTextField(value = newTime, onValueChange = { newTime = it }, label = { Text("שעה") }, modifier = Modifier.width(96.dp), singleLine = true)
                FilterChip(selected = isTask, onClick = { isTask = !isTask }, label = { Text("משימה") })
                FilterChip(selected = important, onClick = { important = !important }, label = { Text("חשוב") })
                Button(onClick = {
                    if (newTitle.isNotBlank()) {
                        scope.launch { vm.dao.upsertEvent(CalendarEventEntity(title = newTitle.trim(), dateIso = selectedIso, time = newTime, isTask = isTask, important = important)) }
                        newTitle = ""
                        vm.showToast("נשמר ביומן.")
                    }
                }) { Text("הוסף") }
            }
        }

        LazyColumn(verticalArrangement = Arrangement.spacedBy(8.dp)) {
            if (dayEvents.isEmpty()) {
                item { Text("אין אירועים לתאריך $selectedIso.", color = NexusMuted, modifier = Modifier.padding(16.dp)) }
            }
            items(dayEvents) { ev ->
                Row(
                    modifier = Modifier.fillMaxWidth().clip(RoundedCornerShape(14.dp)).background(NexusSurface).padding(12.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.SpaceBetween
                ) {
                    Row(verticalAlignment = Alignment.CenterVertically, modifier = Modifier.weight(1f)) {
                        Checkbox(checked = ev.completed, onCheckedChange = { scope.launch { vm.dao.upsertEvent(ev.copy(completed = it)) } })
                        Column {
                            Text(ev.title, style = MaterialTheme.typography.titleSmall, color = if (ev.important) WarmAmber else NexusText)
                            Text("${ev.time} · ${if (ev.isTask) "משימה" else "אירוע"}", style = MaterialTheme.typography.labelSmall)
                        }
                    }
                    IconButton(onClick = { scope.launch { vm.dao.deleteEvent(ev) } }) { Icon(Icons.Filled.Delete, "מחק", tint = DangerRed) }
                }
            }
        }
    }
}

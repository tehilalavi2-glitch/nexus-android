package com.nexus.mydigitalworld.ui.screens

import android.graphics.Bitmap
import android.graphics.pdf.PdfRenderer
import android.os.ParcelFileDescriptor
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
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.nexus.mydigitalworld.data.EBookEntity
import com.nexus.mydigitalworld.data.QuizEntity
import com.nexus.mydigitalworld.data.WordEntity
import com.nexus.mydigitalworld.ui.NexusViewModel
import com.nexus.mydigitalworld.ui.theme.*
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import org.json.JSONArray
import org.json.JSONObject
import java.io.File
import kotlin.random.Random

// ==================== 09. E-BOOKS (NATIVE PdfRenderer — NO WebView!) ====================
@Composable
fun EBooksScreen(vm: NexusViewModel) {
    val ctx = LocalContext.current
    val books by vm.books.collectAsState()
    val scope = rememberCoroutineScope()
    var activeBook by remember { mutableStateOf<EBookEntity?>(null) }

    val picker = rememberLauncherForActivityResult(ActivityResultContracts.OpenDocument()) { uri ->
        if (uri != null) {
            var name = "ספר"
            ctx.contentResolver.query(uri, arrayOf(OpenableColumns.DISPLAY_NAME), null, null, null)?.use { c ->
                if (c.moveToFirst()) name = c.getString(0) ?: name
            }
            val isPdf = name.lowercase().endsWith(".pdf")
            try {
                if (isPdf) {
                    val dir = File(ctx.filesDir, "books").apply { mkdirs() }
                    val out = File(dir, "BOOK_${System.currentTimeMillis()}.pdf")
                    ctx.contentResolver.openInputStream(uri)?.use { input ->
                        out.outputStream().use { output -> input.copyTo(output) }
                    }
                    val pfd = ParcelFileDescriptor.open(out, ParcelFileDescriptor.MODE_READ_ONLY)
                    val renderer = PdfRenderer(pfd)
                    val pages = renderer.pageCount
                    renderer.close(); pfd.close()
                    scope.launch { vm.dao.upsertBook(EBookEntity(title = name.substringBeforeLast('.'), author = "PDF מקומי", format = "pdf", filePath = out.absolutePath, totalPages = pages.coerceAtLeast(1))) }
                } else {
                    val text = ctx.contentResolver.openInputStream(uri)?.bufferedReader()?.use { it.readText() } ?: ""
                    val count = (text.length / 900).coerceAtLeast(1)
                    scope.launch { vm.dao.upsertBook(EBookEntity(title = name.substringBeforeLast('.'), author = "TXT מקומי", format = "txt", contentText = text, totalPages = count)) }
                }
                vm.showToast("הספר נוסף לספרייה!")
            } catch (_: Exception) { vm.showToast("שגיאה בטעינת הספר") }
        }
    }

    activeBook?.let { b ->
        var page by remember(b.id) { mutableIntStateOf(b.currentPage.coerceIn(1, b.totalPages.coerceAtLeast(1))) }
        val bookmarks = remember(b.bookmarksCsv) { b.bookmarksCsv.split(",").mapNotNull { it.toIntOrNull() }.toMutableStateList() }
        val txtPages = remember(b.id) {
            if (b.contentText.contains("---PAGE---")) b.contentText.split("---PAGE---").map { it.trim() }
            else b.contentText.chunked(900).ifEmpty { listOf("") }
        }

        Column(modifier = Modifier.fillMaxSize().padding(14.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                OutlinedButton(onClick = { activeBook = null }) { Text("ספרייה") }
                Text("עמ׳ $page / ${if (b.format == "pdf") b.totalPages else txtPages.size}", style = MaterialTheme.typography.bodySmall)
                IconButton(onClick = {
                    if (bookmarks.contains(page)) bookmarks.remove(page) else bookmarks.add(page)
                    scope.launch { vm.dao.upsertBook(b.copy(currentPage = page, bookmarksCsv = bookmarks.sorted().joinToString(","))) }
                    vm.showToast("הסימנייה עודכנה")
                }) {
                    Icon(if (bookmarks.contains(page)) Icons.Filled.Bookmark else Icons.Filled.BookmarkBorder, null, tint = MaterialTheme.colorScheme.primary)
                }
            }

            Box(modifier = Modifier.fillMaxWidth().weight(1f).clip(RoundedCornerShape(16.dp)).background(NexusSurface).padding(14.dp)) {
                if (b.format == "pdf" && b.filePath.isNotBlank()) {
                    val bmp = remember(b.filePath, page) {
                        try {
                            val pfd = ParcelFileDescriptor.open(File(b.filePath), ParcelFileDescriptor.MODE_READ_ONLY)
                            val renderer = PdfRenderer(pfd)
                            val p = renderer.openPage((page - 1).coerceIn(0, renderer.pageCount - 1))
                            val bitmap = Bitmap.createBitmap(p.width, p.height, Bitmap.Config.ARGB_8888)
                            p.render(bitmap, null, null, PdfRenderer.Page.RENDER_MODE_FOR_DISPLAY)
                            p.close(); renderer.close(); pfd.close()
                            bitmap
                        } catch (_: Exception) { null }
                    }
                    if (bmp != null) Image(bmp.asImageBitmap(), "עמוד PDF", modifier = Modifier.fillMaxSize())
                    else Text("לא ניתן להציג את עמוד ה-PDF.", color = DangerRed)
                } else {
                    Text(txtPages.getOrElse(page - 1) { "" }, style = MaterialTheme.typography.bodyLarge, modifier = Modifier.verticalScroll(rememberScrollState()))
                }
            }

            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                OutlinedButton(enabled = page > 1, onClick = {
                    page -= 1
                    scope.launch { vm.dao.upsertBook(b.copy(currentPage = page)) }
                }) { Text("קודם") }
                OutlinedButton(enabled = page < (if (b.format == "pdf") b.totalPages else txtPages.size), onClick = {
                    page += 1
                    scope.launch { vm.dao.upsertBook(b.copy(currentPage = page)) }
                }) { Text("הבא") }
            }
        }
        return
    }

    Column(modifier = Modifier.fillMaxSize().padding(14.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
        Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
            Text("ספרייה דיגיטלית", style = MaterialTheme.typography.headlineSmall)
            Button(onClick = { picker.launch(arrayOf("application/pdf", "text/plain")) }) { Text("+ הוסף ספר") }
        }
        LazyColumn(verticalArrangement = Arrangement.spacedBy(8.dp)) {
            items(books) { b ->
                Row(
                    modifier = Modifier.fillMaxWidth().clip(RoundedCornerShape(16.dp)).background(NexusSurface).border(1.dp, NexusBorder, RoundedCornerShape(16.dp)).clickable { activeBook = b }.padding(14.dp),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Column(modifier = Modifier.weight(1f)) {
                        Text(b.title, style = MaterialTheme.typography.titleSmall)
                        Text("${b.author} · ${b.format.uppercase()} · עמ׳ ${b.currentPage}/${b.totalPages}", style = MaterialTheme.typography.labelSmall)
                    }
                    IconButton(onClick = { scope.launch { vm.dao.deleteBook(b) } }) { Icon(Icons.Filled.Delete, "מחק", tint = DangerRed) }
                }
            }
        }
    }
}

// ==================== 10. WORD MASTER ====================
@Composable
fun WordMasterScreen(vm: NexusViewModel) {
    val words by vm.words.collectAsState()
    val scope = rememberCoroutineScope()
    var tab by remember { mutableStateOf("cards") }
    var enToHe by remember { mutableStateOf(true) }
    var idx by remember { mutableIntStateOf(0) }
    var flipped by remember { mutableStateOf(false) }
    var eng by remember { mutableStateOf("") }
    var heb by remember { mutableStateOf("") }

    Column(modifier = Modifier.fillMaxSize().padding(14.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
        Row(horizontalArrangement = Arrangement.spacedBy(6.dp), verticalAlignment = Alignment.CenterVertically) {
            FilterChip(selected = tab == "cards", onClick = { tab = "cards" }, label = { Text("כרטיסיות") })
            FilterChip(selected = tab == "list", onClick = { tab = "list" }, label = { Text("מאגר (${words.size})") })
            Spacer(Modifier.weight(1f))
            OutlinedButton(onClick = { enToHe = !enToHe; flipped = false }) { Text(if (enToHe) "EN → HE" else "HE → EN") }
        }

        if (tab == "cards") {
            val w = words.getOrNull(if (words.isNotEmpty()) idx % words.size else 0)
            if (w == null) {
                Text("הוסף מילים בלשונית המאגר.", color = NexusMuted)
            } else {
                Box(
                    modifier = Modifier.fillMaxWidth().height(230.dp).clip(RoundedCornerShape(22.dp)).background(NexusSurface).border(1.dp, NexusBorder, RoundedCornerShape(22.dp)).clickable { flipped = !flipped }.padding(20.dp),
                    contentAlignment = Alignment.Center
                ) {
                    Column(horizontalAlignment = Alignment.CenterHorizontally) {
                        Text(if (flipped) "תרגום" else "לחץ להפיכת כרטיסייה", style = MaterialTheme.typography.labelSmall)
                        Spacer(Modifier.height(14.dp))
                        val text = if (flipped) (if (enToHe) w.hebrew else w.english) else (if (enToHe) w.english else w.hebrew)
                        Text(text, fontSize = 32.sp, fontWeight = FontWeight.SemiBold, color = NexusText)
                        if (flipped && w.example.isNotBlank()) {
                            Spacer(Modifier.height(10.dp))
                            Text(w.example, style = MaterialTheme.typography.bodySmall, color = NexusMuted)
                        }
                    }
                }
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.fillMaxWidth()) {
                    OutlinedButton(onClick = {
                        scope.launch { vm.dao.upsertWord(w.copy(difficult = true, mastery = (w.mastery - 1).coerceAtLeast(0))); vm.store.bumpCounter("words") }
                        flipped = false; idx += 1
                    }, modifier = Modifier.weight(1f)) { Text("לחזרה") }
                    Button(onClick = {
                        scope.launch { vm.dao.upsertWord(w.copy(mastery = (w.mastery + 1).coerceAtMost(5))); vm.store.bumpCounter("words") }
                        flipped = false; idx += 1
                    }, modifier = Modifier.weight(1f)) { Text("ידעתי!") }
                }
            }
        } else {
            Row(horizontalArrangement = Arrangement.spacedBy(6.dp), verticalAlignment = Alignment.CenterVertically) {
                OutlinedTextField(value = eng, onValueChange = { eng = it }, label = { Text("English") }, modifier = Modifier.weight(1f), singleLine = true)
                OutlinedTextField(value = heb, onValueChange = { heb = it }, label = { Text("עברית") }, modifier = Modifier.weight(1f), singleLine = true)
                Button(onClick = {
                    if (eng.isNotBlank() && heb.isNotBlank()) {
                        scope.launch { vm.dao.upsertWord(WordEntity(english = eng.trim(), hebrew = heb.trim())) }
                        eng = ""; heb = ""
                        vm.showToast("המילה נוספה!")
                    }
                }) { Text("+") }
            }
            LazyColumn(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                items(words) { w ->
                    Row(
                        modifier = Modifier.fillMaxWidth().clip(RoundedCornerShape(12.dp)).background(NexusSurface).padding(12.dp),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Column {
                            Text("${w.english} — ${w.hebrew}", style = MaterialTheme.typography.titleSmall)
                            Text("שליטה: ${w.mastery}/5${if (w.difficult) " · קשה" else ""}", style = MaterialTheme.typography.labelSmall)
                        }
                        IconButton(onClick = { scope.launch { vm.dao.deleteWord(w) } }) { Icon(Icons.Filled.Delete, null, tint = DangerRed) }
                    }
                }
            }
        }
    }
}

// ==================== 11. BRAIN TRAINING ====================
@Composable
fun BrainTrainingScreen(vm: NexusViewModel) {
    var mode by remember { mutableStateOf("math") }
    var a by remember { mutableIntStateOf(12) }
    var b by remember { mutableIntStateOf(7) }
    var op by remember { mutableStateOf("+") }
    var input by remember { mutableStateOf("") }
    var streak by remember { mutableIntStateOf(0) }
    var feedback by remember { mutableStateOf("") }

    var seq by remember { mutableStateOf("") }
    var seqShow by remember { mutableStateOf(false) }
    var seqLevel by remember { mutableIntStateOf(1) }
    var seqIn by remember { mutableStateOf("") }

    LaunchedEffect(seqShow) {
        if (seqShow) {
            delay(1600L + seqLevel * 250L)
            seqShow = false
        }
    }

    fun nextMath() {
        val ops = listOf("+", "-", "×")
        op = ops.random()
        a = if (op == "×") Random.nextInt(2, 12) else Random.nextInt(5, 45)
        b = if (op == "×") Random.nextInt(2, 10) else Random.nextInt(3, 30)
        input = ""
    }

    Column(modifier = Modifier.fillMaxSize().padding(14.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            FilterChip(selected = mode == "math", onClick = { mode = "math" }, label = { Text("אתגר מספרים") })
            FilterChip(selected = mode == "seq", onClick = { mode = "seq" }, label = { Text("רצפים") })
        }

        Column(
            modifier = Modifier.fillMaxWidth().clip(RoundedCornerShape(22.dp)).background(NexusSurface).padding(22.dp),
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            if (mode == "math") {
                Text("רצף: $streak · שיא: ${vm.getScore("brainMath")}", style = MaterialTheme.typography.bodySmall)
                Text("$a $op $b = ?", fontSize = 36.sp, fontWeight = FontWeight.SemiBold, color = NexusText)
                OutlinedTextField(value = input, onValueChange = { input = it }, singleLine = true, placeholder = { Text("תשובה") })
                Button(onClick = {
                    val ans = when (op) { "+" -> a + b; "-" -> a - b; else -> a * b }
                    if (input.trim().toIntOrNull() == ans) {
                        streak += 1
                        vm.saveHighScore("brainMath", streak)
                        feedback = "מדויק!"
                        vm.sfx("success")
                    } else {
                        streak = 0
                        feedback = "לא נכון ($ans)"
                    }
                    nextMath()
                }) { Text("בדוק") }
                if (feedback.isNotBlank()) Text(feedback, color = MaterialTheme.colorScheme.primary)
            } else {
                Text("שלב: $seqLevel · שיא: ${vm.getScore("brainSeq")}", style = MaterialTheme.typography.bodySmall)
                if (seq.isEmpty()) {
                    Button(onClick = {
                        seq = List(2 + seqLevel) { Random.nextInt(1, 10) }.joinToString("")
                        seqIn = ""; seqShow = true
                    }) { Text("הצג רצף") }
                } else if (seqShow) {
                    Text(seq, fontSize = 40.sp, letterSpacing = 8.sp, fontWeight = FontWeight.Bold, color = MaterialTheme.colorScheme.primary)
                } else {
                    OutlinedTextField(value = seqIn, onValueChange = { seqIn = it }, placeholder = { Text("הקלד את הרצף") }, singleLine = true)
                    Button(onClick = {
                        if (seqIn.trim() == seq) {
                            vm.saveHighScore("brainSeq", seqLevel)
                            seqLevel += 1
                            feedback = "נכון! מוכן לשלב $seqLevel"
                        } else {
                            feedback = "הרצף היה: $seq"
                            seqLevel = 1
                        }
                        seq = ""
                    }) { Text("בדוק") }
                }
                if (feedback.isNotBlank()) Text(feedback, color = NexusSilver)
            }
        }
    }
}

// ==================== 12. QUIZ CENTER ====================
@Composable
fun QuizCenterScreen(vm: NexusViewModel) {
    val quizzes by vm.quizzes.collectAsState()
    val scope = rememberCoroutineScope()
    var activeQuiz by remember { mutableStateOf<QuizEntity?>(null) }

    activeQuiz?.let { qz ->
        val arr = remember(qz.id) { try { JSONArray(qz.questionsJson) } catch (_: Exception) { JSONArray() } }
        var qi by remember { mutableIntStateOf(0) }
        var score by remember { mutableIntStateOf(0) }
        var finished by remember { mutableStateOf(false) }

        Column(modifier = Modifier.fillMaxSize().padding(14.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
            OutlinedButton(onClick = { activeQuiz = null }) { Text("חזרה לרשימה") }
            if (finished || qi >= arr.length()) {
                val pct = if (arr.length() > 0) (score * 100) / arr.length() else 0
                LaunchedEffect(Unit) {
                    vm.dao.upsertQuiz(qz.copy(bestScore = maxOf(qz.bestScore, pct)))
                    vm.store.bumpCounter("quizzes")
                }
                Column(modifier = Modifier.fillMaxWidth().clip(RoundedCornerShape(20.dp)).background(NexusSurface).padding(24.dp), horizontalAlignment = Alignment.CenterHorizontally) {
                    Text("$score / ${arr.length()} ($pct%)", fontSize = 36.sp, fontWeight = FontWeight.Bold, color = MaterialTheme.colorScheme.primary)
                    Spacer(Modifier.height(10.dp))
                    Button(onClick = { activeQuiz = null }) { Text("סיים") }
                }
            } else {
                val q = arr.getJSONObject(qi)
                Text("שאלה ${qi + 1} מתוך ${arr.length()}", style = MaterialTheme.typography.labelSmall)
                Text(q.optString("prompt"), style = MaterialTheme.typography.titleMedium)
                if (q.optString("type") == "tf") {
                    Row(horizontalArrangement = Arrangement.spacedBy(10.dp), modifier = Modifier.fillMaxWidth()) {
                        Button(onClick = { if (q.optBoolean("correctBool")) score += 1; qi += 1; if (qi >= arr.length()) finished = true }, modifier = Modifier.weight(1f)) { Text("נכון") }
                        OutlinedButton(onClick = { if (!q.optBoolean("correctBool")) score += 1; qi += 1; if (qi >= arr.length()) finished = true }, modifier = Modifier.weight(1f)) { Text("לא נכון") }
                    }
                } else {
                    val opts = q.optJSONArray("options") ?: JSONArray()
                    for (i in 0 until opts.length()) {
                        OutlinedButton(
                            onClick = { if (i == q.optInt("correctIndex")) score += 1; qi += 1; if (qi >= arr.length()) finished = true },
                            modifier = Modifier.fillMaxWidth()
                        ) { Text(opts.optString(i)) }
                    }
                }
            }
        }
        return
    }

    LazyColumn(modifier = Modifier.fillMaxSize().padding(14.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
        items(quizzes) { qz ->
            Row(
                modifier = Modifier.fillMaxWidth().clip(RoundedCornerShape(16.dp)).background(NexusSurface).border(1.dp, NexusBorder, RoundedCornerShape(16.dp)).clickable { activeQuiz = qz }.padding(16.dp),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Column {
                    Text(qz.title, style = MaterialTheme.typography.titleMedium)
                    Text("${qz.category} · שיא: ${qz.bestScore}%", style = MaterialTheme.typography.bodySmall)
                }
                Icon(Icons.Filled.PlayArrow, null, tint = MaterialTheme.colorScheme.primary)
            }
        }
    }
}

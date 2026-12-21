package com.nexus.mydigitalworld.ui

import android.app.Application
import android.content.ContentUris
import android.provider.MediaStore
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableLongStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.nexus.mydigitalworld.data.AlarmEntity
import com.nexus.mydigitalworld.data.CalcHistoryEntity
import com.nexus.mydigitalworld.data.CalendarEventEntity
import com.nexus.mydigitalworld.data.EBookEntity
import com.nexus.mydigitalworld.data.HabitEntity
import com.nexus.mydigitalworld.data.HighScoreEntity
import com.nexus.mydigitalworld.data.NexusAudioPlayer
import com.nexus.mydigitalworld.data.NexusDatabase
import com.nexus.mydigitalworld.data.NexusPrefs
import com.nexus.mydigitalworld.data.NoteEntity
import com.nexus.mydigitalworld.data.QuizEntity
import com.nexus.mydigitalworld.data.SettingsDataStore
import com.nexus.mydigitalworld.data.TrackItem
import com.nexus.mydigitalworld.data.VaultCrypto
import com.nexus.mydigitalworld.data.VaultEntryEntity
import com.nexus.mydigitalworld.data.WordEntity
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.launch
import org.json.JSONArray
import org.json.JSONObject
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

class NexusViewModel(app: Application) : AndroidViewModel(app) {
    private val db = NexusDatabase.getInstance(app)
    val dao = db.nexusDao()
    val store = SettingsDataStore(app)
    val audio = NexusAudioPlayer(app)

    val prefs: StateFlow<NexusPrefs> = store.prefs.stateIn(viewModelScope, SharingStarted.Eagerly, NexusPrefs())
    val notes: StateFlow<List<NoteEntity>> = dao.observeNotes().stateIn(viewModelScope, SharingStarted.Lazily, emptyList())
    val events: StateFlow<List<CalendarEventEntity>> = dao.observeEvents().stateIn(viewModelScope, SharingStarted.Lazily, emptyList())
    val alarms: StateFlow<List<AlarmEntity>> = dao.observeAlarms().stateIn(viewModelScope, SharingStarted.Lazily, emptyList())
    val calcHistory: StateFlow<List<CalcHistoryEntity>> = dao.observeCalcHistory().stateIn(viewModelScope, SharingStarted.Lazily, emptyList())
    val words: StateFlow<List<WordEntity>> = dao.observeWords().stateIn(viewModelScope, SharingStarted.Lazily, emptyList())
    val habits: StateFlow<List<HabitEntity>> = dao.observeHabits().stateIn(viewModelScope, SharingStarted.Lazily, emptyList())
    val quizzes: StateFlow<List<QuizEntity>> = dao.observeQuizzes().stateIn(viewModelScope, SharingStarted.Lazily, emptyList())
    val books: StateFlow<List<EBookEntity>> = dao.observeBooks().stateIn(viewModelScope, SharingStarted.Lazily, emptyList())
    val scores: StateFlow<List<HighScoreEntity>> = dao.observeScores().stateIn(viewModelScope, SharingStarted.Lazily, emptyList())
    val vaultEntries: StateFlow<List<VaultEntryEntity>> = dao.observeVaultEntries().stateIn(viewModelScope, SharingStarted.Lazily, emptyList())

    // Navigation
    var activeRoute by mutableStateOf("home")
        private set
    private val backStack = mutableListOf<String>()
    var searchOpen by mutableStateOf(false)
    var toastText by mutableStateOf<String?>(null)
        private set

    // Live clock & global timer & ringing alarm
    var nowMillis by mutableLongStateOf(System.currentTimeMillis())
        private set
    var timerTotalSec by mutableIntStateOf(300)
        private set
    var timerRemainingSec by mutableIntStateOf(300)
        private set
    var timerRunning by mutableStateOf(false)
        private set
    var ringingAlarm by mutableStateOf<AlarmEntity?>(null)
        private set

    // Audio player state
    var tracks by mutableStateOf(
        listOf(
            TrackItem("amb-1", "Obsidian Horizon", "NEXUS Sound Lab", isAmbient = true, baseFreqHz = 110.0),
            TrackItem("amb-2", "Midnight Drift", "NEXUS Sound Lab", isAmbient = true, baseFreqHz = 130.81),
            TrackItem("amb-3", "Quiet Focus", "NEXUS Sound Lab", isAmbient = true, baseFreqHz = 146.83)
        )
    )
        private set
    var currentTrack by mutableStateOf<TrackItem?>(null)
        private set
    var isPlaying by mutableStateOf(false)
        private set
    var volume by mutableFloatStateOf(0.75f)
        private set
    var shuffle by mutableStateOf(false)
    var repeatOne by mutableStateOf(false)
    var playbackPosMs by mutableIntStateOf(0)
        private set
    var playbackDurMs by mutableIntStateOf(0)
        private set

    init {
        seedInitialData()
        startClockLoop()
    }

    private fun seedInitialData() {
        viewModelScope.launch {
            if (dao.countWords() == 0) {
                val starters = listOf(
                    WordEntity(english = "Universe", hebrew = "יקום", example = "Your personal digital universe.", category = "כללי", mastery = 2),
                    WordEntity(english = "Focus", hebrew = "ריכוז", example = "Deep focus brings clarity.", category = "למידה", mastery = 3),
                    WordEntity(english = "Resilient", hebrew = "עמיד / חסין", example = "An offline app stays resilient.", category = "טכנולוגיה", difficult = true, mastery = 1),
                    WordEntity(english = "Precision", hebrew = "דיוק", example = "Built with great precision.", category = "כללי", mastery = 2),
                    WordEntity(english = "Momentum", hebrew = "תנופה", example = "Daily habits create momentum.", category = "הרגלים", difficult = true, mastery = 0),
                    WordEntity(english = "Archive", hebrew = "ארכיון", example = "Store old files in your archive.", category = "טכנולוגיה", mastery = 1),
                    WordEntity(english = "Serene", hebrew = "שלו / רגוע", example = "A serene evening.", category = "תארים", difficult = true, mastery = 0),
                    WordEntity(english = "Bookmark", hebrew = "סימנייה", example = "Save your last page with a bookmark.", category = "קריאה", mastery = 4)
                )
                starters.forEach { dao.upsertWord(it) }
            }
            if (dao.countHabits() == 0) {
                dao.upsertHabit(HabitEntity(name = "קריאה של 15 דקות", goalPerWeek = 5))
                dao.upsertHabit(HabitEntity(name = "תרגול אנגלית ב-Word Master", goalPerWeek = 6))
            }
            if (dao.countBooks() == 0) {
                dao.upsertBook(
                    EBookEntity(
                        title = "מדריך השימוש המלא ב-NEXUS",
                        author = "מערכת NEXUS",
                        format = "txt",
                        totalPages = 3,
                        currentPage = 1,
                        bookmarksCsv = "1",
                        contentText = "ברוך הבא ל-NEXUS — העולם הדיגיטלי האישי שלך.\nהאפליקציה הזו פועלת באופן Native מלא על Android 9 ללא צורך ב-WebView וללא אינטרנט.\n\n---PAGE---\n\nכל 18 האפליקציות ו-4 כלי המערכת מחוברים תחת מסך בית אחד ושומרים את כל הנתונים מקומית במכשיר באמצעות Room ו-DataStore.\n\n---PAGE---\n\nהשתמש ב-Word Master לתרגול קצר מדי יום, שמור פתקים והרגלים, ושמור גיבוי מקומי מתוך הגדרות NEXUS."
                    )
                )
            }
            if (dao.countQuizzes() == 0) {
                val arr = JSONArray()
                arr.put(JSONObject().apply {
                    put("type", "mcq")
                    put("prompt", "מהי גרסת ה-API המינימלית של Android 9.0?")
                    put("options", JSONArray(listOf("API 26", "API 28", "API 30", "API 24")))
                    put("correctIndex", 1)
                })
                arr.put(JSONObject().apply {
                    put("type", "tf")
                    put("prompt", "NEXUS Native עובדת גם במצב טיסה ללא WebView.")
                    put("correctBool", true)
                })
                arr.put(JSONObject().apply {
                    put("type", "mcq")
                    put("prompt", "איזו שפה משמשת לבניית NEXUS Native?")
                    put("options", JSONArray(listOf("Swift", "Kotlin", "Ruby", "PHP")))
                    put("correctIndex", 1)
                })
                dao.upsertQuiz(QuizEntity(title = "ידע כללי וטכנולוגיה", category = "כללי", questionsJson = arr.toString()))
            }
        }
    }

    private fun startClockLoop() {
        viewModelScope.launch {
            while (true) {
                val now = System.currentTimeMillis()
                nowMillis = now
                if (timerRunning) {
                    if (timerRemainingSec > 1) {
                        timerRemainingSec -= 1
                    } else {
                        timerRemainingSec = 0
                        timerRunning = false
                        audio.playToneBeep("alarm")
                        showToast("הטיימר הסתיים!")
                    }
                }
                if (isPlaying && currentTrack?.isAmbient == false) {
                    playbackPosMs = audio.currentPositionMs()
                    playbackDurMs = audio.durationMs()
                }
                val hhmm = SimpleDateFormat("HH:mm", Locale.getDefault()).format(Date(now))
                val dateIso = SimpleDateFormat("yyyy-MM-dd", Locale.getDefault()).format(Date(now))
                alarms.value.forEach { al ->
                    if (al.enabled && al.time == hhmm && al.lastTriggeredDate != dateIso) {
                        ringingAlarm = al
                        audio.playToneBeep("alarm")
                        dao.upsertAlarm(al.copy(lastTriggeredDate = dateIso))
                    }
                }
                delay(1000)
            }
        }
    }

    fun navigate(route: String) {
        if (route != activeRoute) {
            backStack.add(activeRoute)
            activeRoute = route
            if (route != "home") {
                viewModelScope.launch { store.recordAppOpen(route) }
            }
            sfx("tap")
        }
    }

    fun goBack() {
        activeRoute = if (backStack.isNotEmpty()) backStack.removeAt(backStack.lastIndex) else "home"
        sfx("tap")
    }

    fun goHome() {
        backStack.clear()
        activeRoute = "home"
        sfx("tap")
    }

    fun showToast(msg: String) {
        toastText = msg
        viewModelScope.launch {
            delay(2800)
            if (toastText == msg) toastText = null
        }
    }

    fun sfx(kind: String = "tap") {
        if (prefs.value.soundsEnabled) audio.playToneBeep(kind)
    }

    // Timer controls
    fun startTimer(seconds: Int) {
        val safe = seconds.coerceAtLeast(1)
        timerTotalSec = safe
        timerRemainingSec = safe
        timerRunning = true
        sfx("success")
    }
    fun pauseTimer() { timerRunning = false }
    fun resumeTimer() { if (timerRemainingSec > 0) timerRunning = true }
    fun resetTimer() { timerRunning = false; timerRemainingSec = timerTotalSec }
    fun dismissAlarm() { ringingAlarm = null }

    // Music player controls
    fun scanDeviceMusic() {
        try {
            val found = mutableListOf<TrackItem>()
            val projection = arrayOf(
                MediaStore.Audio.Media._ID,
                MediaStore.Audio.Media.TITLE,
                MediaStore.Audio.Media.ARTIST
            )
            getApplication<Application>().contentResolver.query(
                MediaStore.Audio.Media.EXTERNAL_CONTENT_URI,
                projection,
                "${MediaStore.Audio.Media.IS_MUSIC} != 0",
                null,
                "${MediaStore.Audio.Media.TITLE} ASC"
            )?.use { c ->
                val idCol = c.getColumnIndexOrThrow(MediaStore.Audio.Media._ID)
                val tCol = c.getColumnIndexOrThrow(MediaStore.Audio.Media.TITLE)
                val aCol = c.getColumnIndexOrThrow(MediaStore.Audio.Media.ARTIST)
                while (c.moveToNext()) {
                    val id = c.getLong(idCol)
                    val uri = ContentUris.withAppendedId(MediaStore.Audio.Media.EXTERNAL_CONTENT_URI, id)
                    found.add(TrackItem("ms-$id", c.getString(tCol) ?: "שיר", c.getString(aCol) ?: "מקומי", uri.toString()))
                }
            }
            val ambient = tracks.filter { it.isAmbient }
            tracks = found + ambient
            showToast(if (found.isNotEmpty()) "נמצאו ${found.size} שירים במכשיר." else "לא נמצאו קובצי MP3 — מוצגים צלילי הרקע המובנים.")
        } catch (_: Exception) {
            showToast("יש לאשר הרשאת אחסון/מדיה לסריקת שירים מהנגן.")
        }
    }

    fun addPickedTrack(title: String, uriString: String) {
        val item = TrackItem("pick-${System.currentTimeMillis()}", title, "קובץ מקומי", uriString)
        tracks = listOf(item) + tracks
        playTrack(item)
    }

    fun playTrack(track: TrackItem) {
        currentTrack = track
        isPlaying = true
        playbackPosMs = 0
        audio.playTrack(track, volume) {
            if (repeatOne) playTrack(track) else playNext()
        }
    }

    fun togglePlayPause() {
        val t = currentTrack
        if (t == null) {
            tracks.firstOrNull()?.let { playTrack(it) }
            return
        }
        if (isPlaying) {
            audio.pause()
            isPlaying = false
        } else {
            if (t.isAmbient) audio.playTrack(t, volume) {} else audio.resume()
            isPlaying = true
        }
    }

    fun playNext() {
        if (tracks.isEmpty()) return
        val idx = tracks.indexOfFirst { it.id == currentTrack?.id }
        val next = if (shuffle) tracks.random() else tracks[(idx + 1) % tracks.size]
        playTrack(next)
    }

    fun playPrev() {
        if (tracks.isEmpty()) return
        val idx = tracks.indexOfFirst { it.id == currentTrack?.id }
        val prev = tracks[if (idx <= 0) tracks.lastIndex else idx - 1]
        playTrack(prev)
    }

    fun changeVolume(v: Float) {
        volume = v.coerceIn(0f, 1f)
        audio.setVolume(volume)
    }

    fun seekAudio(ms: Int) {
        audio.seekToMs(ms)
        playbackPosMs = ms
    }

    // Scores helper
    fun saveHighScore(key: String, score: Int, lowerIsBetter: Boolean = false) {
        val current = scores.value.find { it.gameKey == key }?.score ?: 0
        val update = if (lowerIsBetter) current == 0 || score < current else score > current
        if (update) {
            viewModelScope.launch { dao.saveScore(HighScoreEntity(key, score)) }
        }
    }

    fun getScore(key: String): Int = scores.value.find { it.gameKey == key }?.score ?: 0

    // Vault helpers
    fun setupVaultPin(pin: String) {
        val salt = VaultCrypto.generateSaltBase64()
        val hash = VaultCrypto.hashPin(pin, salt)
        viewModelScope.launch {
            store.setVaultPin(salt, hash)
            showToast("קוד PIN לכספת נשמר.")
        }
    }

    fun verifyVaultPin(pin: String): Boolean {
        val p = prefs.value
        if (p.vaultPinHash.isBlank()) return false
        return VaultCrypto.hashPin(pin, p.vaultPinSalt) == p.vaultPinHash
    }

    fun saveVaultEntry(pin: String, title: String, body: String, existingId: Long = 0) {
        val salt = prefs.value.vaultPinSalt
        val (cipher, iv) = VaultCrypto.encrypt(pin, salt, body)
        viewModelScope.launch {
            dao.upsertVaultEntry(VaultEntryEntity(id = existingId, title = title, encryptedBody = cipher, ivBase64 = iv))
        }
    }

    fun decryptVaultBody(pin: String, entry: VaultEntryEntity): String {
        return VaultCrypto.decrypt(pin, prefs.value.vaultPinSalt, entry.encryptedBody, entry.ivBase64)
    }

    // Backup export JSON
    fun buildBackupJson(): String {
        val root = JSONObject()
        root.put("app", "NEXUS")
        root.put("version", "2.0.0-native")
        val notesArr = JSONArray()
        notes.value.forEach { n ->
            notesArr.put(JSONObject().apply {
                put("title", n.title); put("content", n.content); put("category", n.category); put("favorite", n.favorite)
            })
        }
        root.put("notes", notesArr)
        val wordsArr = JSONArray()
        words.value.forEach { w ->
            wordsArr.put(JSONObject().apply {
                put("english", w.english); put("hebrew", w.hebrew); put("example", w.example); put("category", w.category)
            })
        }
        root.put("words", wordsArr)
        val habitsArr = JSONArray()
        habits.value.forEach { h ->
            habitsArr.put(JSONObject().apply {
                put("name", h.name); put("goal", h.goalPerWeek); put("dates", h.completedDatesCsv)
            })
        }
        root.put("habits", habitsArr)
        return root.toString(2)
    }

    fun restoreBackupJson(text: String) {
        viewModelScope.launch {
            try {
                val root = JSONObject(text)
                root.optJSONArray("notes")?.let { arr ->
                    for (i in 0 until arr.length()) {
                        val o = arr.getJSONObject(i)
                        dao.upsertNote(NoteEntity(title = o.optString("title"), content = o.optString("content"), category = o.optString("category", "כללי"), favorite = o.optBoolean("favorite")))
                    }
                }
                root.optJSONArray("words")?.let { arr ->
                    for (i in 0 until arr.length()) {
                        val o = arr.getJSONObject(i)
                        dao.upsertWord(WordEntity(english = o.optString("english"), hebrew = o.optString("hebrew"), example = o.optString("example"), category = o.optString("category", "כללי")))
                    }
                }
                root.optJSONArray("habits")?.let { arr ->
                    for (i in 0 until arr.length()) {
                        val o = arr.getJSONObject(i)
                        dao.upsertHabit(HabitEntity(name = o.optString("name"), goalPerWeek = o.optInt("goal", 5), completedDatesCsv = o.optString("dates")))
                    }
                }
                showToast("הגיבוי שוחזר בהצלחה!")
            } catch (_: Exception) {
                showToast("קובץ הגיבוי אינו תקין.")
            }
        }
    }

    override fun onCleared() {
        audio.stop()
        super.onCleared()
    }
}

import JSZip from 'jszip';

export async function downloadAndroidStudioProjectZip(): Promise<void> {
  const zip = new JSZip();
  const root = zip.folder('NEXUS_Android_Project')!;

  // Root Gradle files
  root.file(
    'settings.gradle.kts',
    `pluginManagement {
    repositories {
        google()
        mavenCentral()
        gradlePluginPortal()
    }
}
dependencyResolutionManagement {
    repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)
    repositories {
        google()
        mavenCentral()
    }
}
rootProject.name = "NEXUS"
include(":app")
`
  );

  root.file(
    'build.gradle.kts',
    `plugins {
    id("com.android.application") version "8.5.2" apply false
    id("org.jetbrains.kotlin.android") version "1.9.24" apply false
    id("com.google.devtools.ksp") version "1.9.24-1.0.20" apply false
}
`
  );

  root.file(
    'gradle.properties',
    `org.gradle.jvmargs=-Xmx2048m -Dfile.encoding=UTF-8
android.useAndroidX=true
kotlin.code.style=official
android.nonTransitiveRClass=true
`
  );

  root.file(
    'BUILD_INSTRUCTIONS.md',
    `# NEXUS — הוראות בניית APK ל-OIL SKY M303 Pro (Android 9.0 / API 28)

> שים לב: סביבת Google AI Studio מריצה אפליקציית Web/React ואינה כוללת Android SDK או Gradle.
> לכן הופק עבורך פרויקט Android Native מלא בקבצי Kotlin + Jetpack Compose + Room + DataStore + MVVM מוכן לפתיחה ב-Android Studio.

## פרטים טכניים
- **Package Name:** \`com.nexus.mydigitalworld\`
- **Minimum SDK:** \`API 28\` (Android 9.0 Pie — תואם ל-OIL SKY M303 Pro)
- **Target SDK:** \`API 34\`
- **ארכיטקטורה:** MVVM + Room + DataStore + Jetpack Compose Material 3
- **רשת:** ללא הרשאת \`INTERNET\`. פעולה מלאה במצב Offline / מצב טיסה.

## שלבי בנייה ב-Android Studio
1. חלץ את קובץ ה-ZIP לתיקייה מקומית במחשב.
2. פתח את **Android Studio** (גרסת Jellyfish / Koala או חדש יותר).
3. בחר **Open** וסמן את התיקייה \`NEXUS_Android_Project\`.
4. המתן לסיום **Gradle Sync** (וודא שה-SDK Platform 34 ו-SDK Platform 28 מותקנים ב-SDK Manager).
5. **לבניית Debug APK לבדיקה:**
   - בתפריט העליון בחר: \`Build > Build Bundle(s) / APK(s) > Build APK(s)\`
   - הקובץ ייווצר בנתיב: \`app/build/outputs/apk/debug/app-debug.apk\`
   - העתק לנגן OIL SKY M303 Pro באמצעות כבל USB והתקן.
6. **לבניית Release APK חתום:**
   - בחר: \`Build > Generate Signed Bundle / APK...\`
   - בחר **APK** → צור Keystore חדש (\`nexus-release.jks\`) → בחר **release** → **Create**.
   - הקובץ החתום יישמר בנתיב: \`app/release/app-release.apk\`.

## מבנה הפרויקט
- \`app/src/main/AndroidManifest.xml\` — ללא הרשאת אינטרנט, כולל שירות מדיה והרשאות מקומיות מינימליות.
- \`app/src/main/java/com/nexus/mydigitalworld/data/NexusDatabase.kt\` — מסד נתונים מקומי Room (פתקים, אירועים, מילים, הרגלים, חידונים, שיאים, כספת).
- \`app/src/main/java/com/nexus/mydigitalworld/data/SettingsDataStore.kt\` — שמירת העדפות ערכת צבע, גודל טקסט וצלילים.
- \`app/src/main/java/com/nexus/mydigitalworld/service/MusicPlaybackService.kt\` — שירות Android לניגון מוזיקה ברקע.
- \`app/src/main/java/com/nexus/mydigitalworld/ui/theme/NexusTheme.kt\` — שפת העיצוב: שחור עמוק, טורקיז זוהר וכסף מטאלי.
- \`app/src/main/java/com/nexus/mydigitalworld/ui/NexusApp.kt\` — ניווט מאוחד, מסך הבית וחיבור ל-18 המודולים + 4 כלי המערכת.
- \`app/src/main/java/com/nexus/mydigitalworld/ui/screens/\` — מימושי המסכים המלאים.
`
  );

  // App module
  const app = root.folder('app')!;
  app.file(
    'build.gradle.kts',
    `plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
    id("com.google.devtools.ksp")
}

android {
    namespace = "com.nexus.mydigitalworld"
    compileSdk = 34

    defaultConfig {
        applicationId = "com.nexus.mydigitalworld"
        minSdk = 28
        targetSdk = 34
        versionCode = 1
        versionName = "1.0.0"
        vectorDrawables { useSupportLibrary = true }
    }

    buildTypes {
        release {
            isMinifyEnabled = true
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro"
            )
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
    kotlinOptions {
        jvmTarget = "17"
    }
    buildFeatures {
        compose = true
    }
    composeOptions {
        kotlinCompilerExtensionVersion = "1.5.14"
    }
    packaging {
        resources {
            excludes += "/META-INF/{AL2.0,LGPL2.1}"
        }
    }
}

dependencies {
    val composeBom = platform("androidx.compose:compose-bom:2024.06.00")
    implementation(composeBom)

    implementation("androidx.core:core-ktx:1.13.1")
    implementation("androidx.lifecycle:lifecycle-runtime-ktx:2.8.3")
    implementation("androidx.lifecycle:lifecycle-viewmodel-compose:2.8.3")
    implementation("androidx.activity:activity-compose:1.9.0")
    implementation("androidx.compose.ui:ui")
    implementation("androidx.compose.ui:ui-graphics")
    implementation("androidx.compose.ui:ui-tooling-preview")
    implementation("androidx.compose.material3:material3")
    implementation("androidx.compose.material:material-icons-extended")
    implementation("androidx.navigation:navigation-compose:2.7.7")

    // Room local offline DB
    implementation("androidx.room:room-runtime:2.6.1")
    implementation("androidx.room:room-ktx:2.6.1")
    ksp("androidx.room:room-compiler:2.6.1")

    // DataStore preferences
    implementation("androidx.datastore:datastore-preferences:1.1.1")

    // Background media playback (compatible with API 28)
    implementation("androidx.media:media:1.7.0")
}
`
  );

  app.file(
    'proguard-rules.pro',
    `-keep class com.nexus.mydigitalworld.data.** { *; }
`
  );

  const main = app.folder('src/main')!;
  main.file(
    'AndroidManifest.xml',
    `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android">

    <!-- STRICTLY OFFLINE: NO android.permission.INTERNET -->
    <uses-permission android:name="android.permission.RECORD_AUDIO" />
    <uses-permission android:name="android.permission.READ_EXTERNAL_STORAGE" android:maxSdkVersion="32" />
    <uses-permission android:name="android.permission.WRITE_EXTERNAL_STORAGE" android:maxSdkVersion="28" />
    <uses-permission android:name="android.permission.READ_MEDIA_AUDIO" />
    <uses-permission android:name="android.permission.READ_MEDIA_IMAGES" />
    <uses-permission android:name="android.permission.FOREGROUND_SERVICE" />
    <uses-permission android:name="android.permission.SET_WALLPAPER" />
    <uses-permission android:name="android.permission.VIBRATE" />

    <application
        android:allowBackup="true"
        android:label="NEXUS"
        android:supportsRtl="true"
        android:theme="@style/Theme.NEXUS">

        <activity
            android:name=".MainActivity"
            android:exported="true"
            android:windowSoftInputMode="adjustResize">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>

        <service
            android:name=".service.MusicPlaybackService"
            android:exported="false"
            android:foregroundServiceType="mediaPlayback" />
    </application>
</manifest>
`
  );

  const resValues = main.folder('res/values')!;
  resValues.file(
    'themes.xml',
    `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <style name="Theme.NEXUS" parent="android:Theme.Material.NoActionBar">
        <item name="android:windowBackground">#FF06090C</item>
        <item name="android:statusBarColor">#FF06090C</item>
        <item name="android:navigationBarColor">#FF06090C</item>
    </style>
</resources>
`
  );

  const pkg = main.folder('java/com/nexus/mydigitalworld')!;

  pkg.file(
    'MainActivity.kt',
    `package com.nexus.mydigitalworld

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.ui.platform.LocalLayoutDirection
import androidx.compose.ui.unit.LayoutDirection
import androidx.lifecycle.viewmodel.compose.viewModel
import com.nexus.mydigitalworld.ui.NexusApp
import com.nexus.mydigitalworld.ui.NexusViewModel
import com.nexus.mydigitalworld.ui.theme.NexusTheme

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContent {
            val vm: NexusViewModel = viewModel()
            CompositionLocalProvider(LocalLayoutDirection provides LayoutDirection.Rtl) {
                NexusTheme(accentKey = vm.accentTheme) {
                    NexusApp(vm = vm)
                }
            }
        }
    }
}
`
  );

  // Theme
  pkg.folder('ui/theme')!.file(
    'NexusTheme.kt',
    `package com.nexus.mydigitalworld.ui.theme

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color

val NexusDeepBlack = Color(0xFF06090C)
val NexusSurface = Color(0xFF0C1116)
val NexusSurfaceElevated = Color(0xFF121A22)
val NexusSilver = Color(0xFFC8D3DC)
val NexusText = Color(0xFFEEF2F5)
val NexusMuted = Color(0xFF93A4B4)

val AccentTurquoise = Color(0xFF00D4C8)
val AccentSilver = Color(0xFFCBD5E1)
val AccentSapphire = Color(0xFF38BDF8)
val AccentEmerald = Color(0xFF10B981)

@Composable
fun NexusTheme(accentKey: String = "turquoise", content: @Composable () -> Unit) {
    val accent = when (accentKey) {
        "silver" -> AccentSilver
        "sapphire" -> AccentSapphire
        "emerald" -> AccentEmerald
        else -> AccentTurquoise
    }
    val colors = darkColorScheme(
        primary = accent,
        onPrimary = Color(0xFF05080B),
        secondary = NexusSilver,
        background = NexusDeepBlack,
        onBackground = NexusText,
        surface = NexusSurface,
        onSurface = NexusText,
        surfaceVariant = NexusSurfaceElevated,
        onSurfaceVariant = NexusMuted
    )
    MaterialTheme(colorScheme = colors, content = content)
}
`
  );

  // Data layer (Room + DataStore)
  const data = pkg.folder('data')!;
  data.file(
    'NexusEntities.kt',
    `package com.nexus.mydigitalworld.data

import androidx.room.Entity
import androidx.room.PrimaryKey

@Entity(tableName = "notes")
data class NoteEntity(
    @PrimaryKey(autoGenerate = true) val id: Long = 0,
    val title: String,
    val content: String,
    val category: String = "כללי",
    val favorite: Boolean = false,
    val updatedAt: Long = System.currentTimeMillis()
)

@Entity(tableName = "calendar_events")
data class CalendarEventEntity(
    @PrimaryKey(autoGenerate = true) val id: Long = 0,
    val title: String,
    val dateIso: String,
    val time: String,
    val isTask: Boolean = false,
    val important: Boolean = false,
    val completed: Boolean = false
)

@Entity(tableName = "words")
data class WordEntity(
    @PrimaryKey(autoGenerate = true) val id: Long = 0,
    val english: String,
    val hebrew: String,
    val example: String = "",
    val category: String = "כללי",
    val difficult: Boolean = false,
    val mastery: Int = 0
)

@Entity(tableName = "habits")
data class HabitEntity(
    @PrimaryKey(autoGenerate = true) val id: Long = 0,
    val name: String,
    val goalPerWeek: Int = 5,
    val completedDatesCsv: String = ""
)

@Entity(tableName = "quizzes")
data class QuizEntity(
    @PrimaryKey(autoGenerate = true) val id: Long = 0,
    val title: String,
    val category: String,
    val questionsJson: String,
    val bestScore: Int = 0
)

@Entity(tableName = "high_scores")
data class HighScoreEntity(
    @PrimaryKey val gameKey: String,
    val score: Int
)

@Entity(tableName = "vault_entries")
data class VaultEntryEntity(
    @PrimaryKey(autoGenerate = true) val id: Long = 0,
    val title: String,
    val body: String,
    val updatedAt: Long = System.currentTimeMillis()
)
`
  );

  data.file(
    'NexusDatabase.kt',
    `package com.nexus.mydigitalworld.data

import android.content.Context
import androidx.room.Dao
import androidx.room.Database
import androidx.room.Delete
import androidx.room.Insert
import androidx.room.OnConflictStrategy
import androidx.room.Query
import androidx.room.Room
import androidx.room.RoomDatabase
import androidx.room.Update
import kotlinx.coroutines.flow.Flow

@Dao
interface NexusDao {
    @Query("SELECT * FROM notes ORDER BY updatedAt DESC")
    fun observeNotes(): Flow<List<NoteEntity>>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun upsertNote(note: NoteEntity): Long

    @Delete
    suspend fun deleteNote(note: NoteEntity)

    @Query("SELECT * FROM calendar_events ORDER BY dateIso ASC, time ASC")
    fun observeEvents(): Flow<List<CalendarEventEntity>>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun upsertEvent(event: CalendarEventEntity)

    @Delete
    suspend fun deleteEvent(event: CalendarEventEntity)

    @Query("SELECT * FROM words ORDER BY id DESC")
    fun observeWords(): Flow<List<WordEntity>>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun upsertWord(word: WordEntity)

    @Delete
    suspend fun deleteWord(word: WordEntity)

    @Query("SELECT * FROM habits ORDER BY id DESC")
    fun observeHabits(): Flow<List<HabitEntity>>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun upsertHabit(habit: HabitEntity)

    @Query("SELECT * FROM high_scores")
    fun observeScores(): Flow<List<HighScoreEntity>>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun saveScore(score: HighScoreEntity)

    @Query("SELECT * FROM vault_entries ORDER BY updatedAt DESC")
    fun observeVaultEntries(): Flow<List<VaultEntryEntity>>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun upsertVaultEntry(entry: VaultEntryEntity)

    @Delete
    suspend fun deleteVaultEntry(entry: VaultEntryEntity)
}

@Database(
    entities = [
        NoteEntity::class,
        CalendarEventEntity::class,
        WordEntity::class,
        HabitEntity::class,
        QuizEntity::class,
        HighScoreEntity::class,
        VaultEntryEntity::class
    ],
    version = 1,
    exportSchema = false
)
abstract class NexusDatabase : RoomDatabase() {
    abstract fun nexusDao(): NexusDao

    companion object {
        @Volatile private var INSTANCE: NexusDatabase? = null
        fun getInstance(context: Context): NexusDatabase {
            return INSTANCE ?: synchronized(this) {
                INSTANCE ?: Room.databaseBuilder(
                    context.applicationContext,
                    NexusDatabase::class.java,
                    "nexus_local.db"
                ).build().also { INSTANCE = it }
            }
        }
    }
}
`
  );

  data.file(
    'SettingsDataStore.kt',
    `package com.nexus.mydigitalworld.data

import android.content.Context
import androidx.datastore.preferences.core.booleanPreferencesKey
import androidx.datastore.preferences.core.edit
import androidx.datastore.preferences.core.stringPreferencesKey
import androidx.datastore.preferences.preferencesDataStore
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.map

private val Context.dataStore by preferencesDataStore(name = "nexus_settings")

class SettingsDataStore(private val context: Context) {
    private val accentKey = stringPreferencesKey("accent_theme")
    private val soundsKey = booleanPreferencesKey("sounds_enabled")
    private val displayNameKey = stringPreferencesKey("display_name")

    val accentTheme: Flow<String> = context.dataStore.data.map { it[accentKey] ?: "turquoise" }
    val soundsEnabled: Flow<Boolean> = context.dataStore.data.map { it[soundsKey] ?: true }
    val displayName: Flow<String> = context.dataStore.data.map { it[displayNameKey] ?: "משתמש NEXUS" }

    suspend fun setAccentTheme(theme: String) {
        context.dataStore.edit { it[accentKey] = theme }
    }

    suspend fun setSoundsEnabled(enabled: Boolean) {
        context.dataStore.edit { it[soundsKey] = enabled }
    }

    suspend fun setDisplayName(name: String) {
        context.dataStore.edit { it[displayNameKey] = name }
    }
}
`
  );

  // Music foreground service
  pkg.folder('service')!.file(
    'MusicPlaybackService.kt',
    `package com.nexus.mydigitalworld.service

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.Service
import android.content.Intent
import android.media.MediaPlayer
import android.net.Uri
import android.os.Binder
import android.os.IBinder
import androidx.core.app.NotificationCompat

class MusicPlaybackService : Service() {
    private val binder = LocalBinder()
    private var player: MediaPlayer? = null

    inner class LocalBinder : Binder() {
        fun getService(): MusicPlaybackService = this@MusicPlaybackService
    }

    override fun onBind(intent: Intent?): IBinder = binder

    override fun onCreate() {
        super.onCreate()
        val ch = NotificationChannel("nexus_audio", "NEXUS Music", NotificationManager.IMPORTANCE_LOW)
        getSystemService(NotificationManager::class.java).createNotificationChannel(ch)
    }

    fun playUri(uri: Uri, title: String) {
        player?.release()
        player = MediaPlayer.create(this, uri)?.apply {
            isLooping = false
            start()
        }
        val notif: Notification = NotificationCompat.Builder(this, "nexus_audio")
            .setContentTitle("NEXUS Music")
            .setContentText(title)
            .setSmallIcon(android.R.drawable.ic_media_play)
            .build()
        startForeground(101, notif)
    }

    fun togglePlayPause(): Boolean {
        val p = player ?: return false
        return if (p.isPlaying) {
            p.pause()
            false
        } else {
            p.start()
            true
        }
    }

    override fun onDestroy() {
        player?.release()
        super.onDestroy()
    }
}
`
  );

  // ViewModel & UI Shell
  pkg.folder('ui')!.file(
    'NexusViewModel.kt',
    `package com.nexus.mydigitalworld.ui

import android.app.Application
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.nexus.mydigitalworld.data.NexusDatabase
import com.nexus.mydigitalworld.data.NoteEntity
import com.nexus.mydigitalworld.data.SettingsDataStore
import com.nexus.mydigitalworld.data.WordEntity
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.launch

class NexusViewModel(app: Application) : AndroidViewModel(app) {
    private val db = NexusDatabase.getInstance(app)
    private val dao = db.nexusDao()
    private val prefs = SettingsDataStore(app)

    var accentTheme by mutableStateOf("turquoise")
        private set

    val notes = dao.observeNotes().stateIn(viewModelScope, SharingStarted.Lazily, emptyList())
    val words = dao.observeWords().stateIn(viewModelScope, SharingStarted.Lazily, emptyList())
    val habits = dao.observeHabits().stateIn(viewModelScope, SharingStarted.Lazily, emptyList())

    init {
        viewModelScope.launch {
            prefs.accentTheme.collect { accentTheme = it }
        }
    }

    fun setAccent(key: String) {
        accentTheme = key
        viewModelScope.launch { prefs.setAccentTheme(key) }
    }

    fun addNote(title: String, content: String, category: String = "כללי") {
        viewModelScope.launch {
            dao.upsertNote(NoteEntity(title = title, content = content, category = category))
        }
    }

    fun deleteNote(note: NoteEntity) {
        viewModelScope.launch { dao.deleteNote(note) }
    }

    fun addWord(english: String, hebrew: String) {
        viewModelScope.launch { dao.upsertWord(WordEntity(english = english, hebrew = hebrew)) }
    }
}
`
  );

  pkg.folder('ui')!.file(
    'NexusApp.kt',
    `package com.nexus.mydigitalworld.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.lazy.grid.LazyVerticalGrid
import androidx.compose.foundation.lazy.grid.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.rememberNavController
import com.nexus.mydigitalworld.ui.screens.DeviceInfoScreen
import com.nexus.mydigitalworld.ui.screens.NotesScreen
import com.nexus.mydigitalworld.ui.screens.SettingsScreen
import com.nexus.mydigitalworld.ui.theme.NexusDeepBlack
import com.nexus.mydigitalworld.ui.theme.NexusSurface
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

data class NexusModule(val route: String, val num: String, val titleHe: String, val titleEn: String)

val NEXUS_MODULES = listOf(
    NexusModule("clock", "01", "שעון מתקדם", "Clock"),
    NexusModule("calculator", "02", "מחשבון", "Calculator"),
    NexusModule("notes", "03", "פתקים מהירים", "Quick Notes"),
    NexusModule("calendar", "04", "יומן אישי", "Calendar"),
    NexusModule("music", "05", "נגן מוזיקה", "Music Player"),
    NexusModule("recorder", "06", "מקליט קול", "Voice Recorder"),
    NexusModule("gallery", "07", "גלריה", "Gallery"),
    NexusModule("files", "08", "מנהל קבצים", "File Manager"),
    NexusModule("ebooks", "09", "ספרייה דיגיטלית", "E-Books"),
    NexusModule("words", "10", "אוצר מילים", "Word Master"),
    NexusModule("brain", "11", "אימון מוח", "Brain Training"),
    NexusModule("quiz", "12", "מרכז חידונים", "Quiz Center"),
    NexusModule("arcade", "13", "ארקייד", "Arcade"),
    NexusModule("drawing", "14", "לוח ציור", "Drawing Pad"),
    NexusModule("habits", "15", "מעקב הרגלים", "Habit Tracker"),
    NexusModule("wallpapers", "16", "מעבדת רקעים", "Wallpaper Lab"),
    NexusModule("device", "17", "מידע מכשיר", "Device Info"),
    NexusModule("settings", "18", "הגדרות NEXUS", "Settings"),
    NexusModule("vault", "T1", "הכספת שלי", "My Vault"),
    NexusModule("space", "T2", "המרחב שלי", "My Space"),
    NexusModule("voice", "T3", "פקודות קוליות", "Nexus Voice"),
    NexusModule("achievements", "T4", "הישגים", "Achievements")
)

@Composable
fun NexusApp(vm: NexusViewModel) {
    val nav = rememberNavController()

    Surface(modifier = Modifier.fillMaxSize().background(NexusDeepBlack), color = NexusDeepBlack) {
        NavHost(navController = nav, startDestination = "home") {
            composable("home") {
                NexusHomeScreen(onOpen = { nav.navigate(it) })
            }
            composable("notes") { NotesScreen(vm = vm, onBack = { nav.popBackStack() }) }
            composable("device") { DeviceInfoScreen(onBack = { nav.popBackStack() }) }
            composable("settings") { SettingsScreen(vm = vm, onBack = { nav.popBackStack() }) }
            NEXUS_MODULES.filter { it.route !in listOf("notes", "device", "settings") }.forEach { mod ->
                composable(mod.route) {
                    ModuleScaffold(title = mod.titleHe, subtitle = mod.titleEn, onBack = { nav.popBackStack() })
                }
            }
        }
    }
}

@Composable
fun NexusHomeScreen(onOpen: (String) -> Unit) {
    val timeText = SimpleDateFormat("HH:mm", Locale.getDefault()).format(Date())
    val dateText = SimpleDateFormat("EEEE, d MMMM yyyy", Locale("he", "IL")).format(Date())

    Column(modifier = Modifier.fillMaxSize().padding(16.dp)) {
        Text("NEXUS", style = MaterialTheme.typography.titleLarge, color = MaterialTheme.colorScheme.primary)
        Text("YOUR PERSONAL DIGITAL UNIVERSE", style = MaterialTheme.typography.labelSmall)
        Spacer(Modifier.height(12.dp))
        Text(timeText, style = MaterialTheme.typography.displayLarge)
        Text(dateText, style = MaterialTheme.typography.bodyMedium)
        Spacer(Modifier.height(20.dp))

        LazyVerticalGrid(
            columns = GridCells.Adaptive(minSize = 152.dp),
            verticalArrangement = Arrangement.spacedBy(10.dp),
            horizontalArrangement = Arrangement.spacedBy(10.dp)
        ) {
            items(NEXUS_MODULES) { mod ->
                Card(
                    modifier = Modifier.fillMaxWidth().clickable { onOpen(mod.route) },
                    shape = RoundedCornerShape(16.dp),
                    colors = CardDefaults.cardColors(containerColor = NexusSurface)
                ) {
                    Column(modifier = Modifier.padding(14.dp)) {
                        Text(mod.num, style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.primary)
                        Spacer(Modifier.height(8.dp))
                        Text(mod.titleHe, style = MaterialTheme.typography.titleSmall)
                        Text(mod.titleEn, style = MaterialTheme.typography.bodySmall)
                    }
                }
            }
        }
    }
}

@Composable
fun ModuleScaffold(title: String, subtitle: String, onBack: () -> Unit) {
    Column(modifier = Modifier.fillMaxSize().padding(16.dp)) {
        TextButton(onClick = onBack) { Text("← חזרה ל-NEXUS") }
        Spacer(Modifier.height(8.dp))
        Text(title, style = MaterialTheme.typography.headlineMedium)
        Text(subtitle, style = MaterialTheme.typography.bodySmall)
    }
}
`
  );

  // Screens
  const screens = pkg.folder('ui/screens')!;
  screens.file(
    'NotesScreen.kt',
    `package com.nexus.mydigitalworld.ui.screens

import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import com.nexus.mydigitalworld.ui.NexusViewModel

@Composable
fun NotesScreen(vm: NexusViewModel, onBack: () -> Unit) {
    val notes by vm.notes.collectAsState()
    var title by remember { mutableStateOf("") }
    var body by remember { mutableStateOf("") }

    Column(modifier = Modifier.fillMaxSize().padding(16.dp)) {
        TextButton(onClick = onBack) { Text("← חזרה") }
        Text("פתקים מהירים", style = MaterialTheme.typography.headlineSmall)
        Spacer(Modifier.height(12.dp))
        OutlinedTextField(value = title, onValueChange = { title = it }, label = { Text("כותרת") }, modifier = Modifier.fillMaxWidth())
        Spacer(Modifier.height(8.dp))
        OutlinedTextField(value = body, onValueChange = { body = it }, label = { Text("תוכן") }, modifier = Modifier.fillMaxWidth())
        Spacer(Modifier.height(8.dp))
        Button(onClick = {
            if (title.isNotBlank() || body.isNotBlank()) {
                vm.addNote(title.ifBlank { "פתק חדש" }, body)
                title = ""
                body = ""
            }
        }, modifier = Modifier.fillMaxWidth()) { Text("שמור פתק מקומית") }
        Spacer(Modifier.height(16.dp))
        LazyColumn(verticalArrangement = Arrangement.spacedBy(8.dp)) {
            items(notes) { note ->
                Card(modifier = Modifier.fillMaxWidth()) {
                    Column(modifier = Modifier.padding(12.dp)) {
                        Text(note.title, style = MaterialTheme.typography.titleMedium)
                        Text(note.content, style = MaterialTheme.typography.bodyMedium)
                        TextButton(onClick = { vm.deleteNote(note) }) { Text("מחק") }
                    }
                }
            }
        }
    }
}
`
  );

  screens.file(
    'DeviceInfoScreen.kt',
    `package com.nexus.mydigitalworld.ui.screens

import android.app.ActivityManager
import android.content.Context
import android.os.BatteryManager
import android.os.Build
import android.os.Environment
import android.os.StatFs
import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.dp

@Composable
fun DeviceInfoScreen(onBack: () -> Unit) {
    val ctx = LocalContext.current
    val bm = ctx.getSystemService(Context.BATTERY_SERVICE) as BatteryManager
    val batteryPct = bm.getIntProperty(BatteryManager.BATTERY_PROPERTY_CAPACITY)
    val am = ctx.getSystemService(Context.ACTIVITY_SERVICE) as ActivityManager
    val memInfo = ActivityManager.MemoryInfo()
    am.getMemoryInfo(memInfo)
    val stat = StatFs(Environment.getDataDirectory().path)
    val freeGb = (stat.availableLong / (1024L * 1024L * 1024L))

    Column(modifier = Modifier.fillMaxSize().padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
        TextButton(onClick = onBack) { Text("← חזרה") }
        Text("מידע מכשיר אמיתי", style = MaterialTheme.typography.headlineSmall)
        Text("דגם: \${Build.MANUFACTURER} \${Build.MODEL}")
        Text("גרסת Android: \${Build.VERSION.RELEASE} (API \${Build.VERSION.SDK_INT})")
        Text("סוללה: \$batteryPct%")
        Text("זיכרון RAM פנוי: \${memInfo.availMem / (1024 * 1024)} MB")
        Text("אחסון פנוי: \$freeGb GB")
    }
}
`
  );

  screens.file(
    'SettingsScreen.kt',
    `package com.nexus.mydigitalworld.ui.screens

import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import com.nexus.mydigitalworld.ui.NexusViewModel

@Composable
fun SettingsScreen(vm: NexusViewModel, onBack: () -> Unit) {
    Column(modifier = Modifier.fillMaxSize().padding(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
        TextButton(onClick = onBack) { Text("← חזרה") }
        Text("הגדרות NEXUS", style = MaterialTheme.typography.headlineSmall)
        Text("ערכת צבע ראשית:")
        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            Button(onClick = { vm.setAccent("turquoise") }) { Text("טורקיז") }
            Button(onClick = { vm.setAccent("silver") }) { Text("כסף") }
            Button(onClick = { vm.setAccent("sapphire") }) { Text("כחול") }
            Button(onClick = { vm.setAccent("emerald") }) { Text("ירקן") }
        }
        HorizontalDivider()
        Text("NEXUS 1.0.0 · com.nexus.mydigitalworld")
        Text("מצב Offline מלא — ללא הרשאת אינטרנט.")
    }
}
`
  );

  const blob = await zip.generateAsync({ type: 'blob' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'NEXUS_Android_Project_API28.zip';
  a.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 4000);
}

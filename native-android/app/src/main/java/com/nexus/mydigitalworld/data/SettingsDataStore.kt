package com.nexus.mydigitalworld.data

import android.content.Context
import androidx.datastore.preferences.core.booleanPreferencesKey
import androidx.datastore.preferences.core.edit
import androidx.datastore.preferences.core.intPreferencesKey
import androidx.datastore.preferences.core.stringPreferencesKey
import androidx.datastore.preferences.preferencesDataStore
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.map

private val Context.nexusDataStore by preferencesDataStore(name = "nexus_prefs")

data class NexusPrefs(
    val accent: String = "turquoise",
    val fontScale: String = "normal",
    val soundsEnabled: Boolean = true,
    val wallpaperId: String = "horizon",
    val displayName: String = "משתמש NEXUS",
    val greeting: String = "העולם הדיגיטלי האישי שלך פועל במצב מקומי מלא",
    val bio: String = "OIL SKY M303 Pro · Offline Ready",
    val recentAppsCsv: String = "",
    val pinnedAppsCsv: String = "clock,notes,music,words",
    val openedAppsCsv: String = "",
    val vaultPinSalt: String = "",
    val vaultPinHash: String = "",
    val totalNotesCreated: Int = 0,
    val totalWordsReviewed: Int = 0,
    val totalHabitsChecked: Int = 0,
    val totalDrawingsSaved: Int = 0,
    val totalQuizzesDone: Int = 0,
    val totalRecordingsSaved: Int = 0
)

class SettingsDataStore(private val context: Context) {
    private object Keys {
        val ACCENT = stringPreferencesKey("accent")
        val FONT_SCALE = stringPreferencesKey("font_scale")
        val SOUNDS = booleanPreferencesKey("sounds")
        val WALLPAPER = stringPreferencesKey("wallpaper")
        val NAME = stringPreferencesKey("display_name")
        val GREETING = stringPreferencesKey("greeting")
        val BIO = stringPreferencesKey("bio")
        val RECENT = stringPreferencesKey("recent_csv")
        val PINNED = stringPreferencesKey("pinned_csv")
        val OPENED = stringPreferencesKey("opened_csv")
        val VAULT_SALT = stringPreferencesKey("vault_salt")
        val VAULT_HASH = stringPreferencesKey("vault_hash")
        val NOTES_CREATED = intPreferencesKey("notes_created")
        val WORDS_REVIEWED = intPreferencesKey("words_reviewed")
        val HABITS_CHECKED = intPreferencesKey("habits_checked")
        val DRAWINGS_SAVED = intPreferencesKey("drawings_saved")
        val QUIZZES_DONE = intPreferencesKey("quizzes_done")
        val RECORDINGS_SAVED = intPreferencesKey("recordings_saved")
    }

    val prefs: Flow<NexusPrefs> = context.nexusDataStore.data.map { p ->
        NexusPrefs(
            accent = p[Keys.ACCENT] ?: "turquoise",
            fontScale = p[Keys.FONT_SCALE] ?: "normal",
            soundsEnabled = p[Keys.SOUNDS] ?: true,
            wallpaperId = p[Keys.WALLPAPER] ?: "horizon",
            displayName = p[Keys.NAME] ?: "משתמש NEXUS",
            greeting = p[Keys.GREETING] ?: "העולם הדיגיטלי האישי שלך פועל במצב מקומי מלא",
            bio = p[Keys.BIO] ?: "OIL SKY M303 Pro · Offline Ready",
            recentAppsCsv = p[Keys.RECENT] ?: "",
            pinnedAppsCsv = p[Keys.PINNED] ?: "clock,notes,music,words",
            openedAppsCsv = p[Keys.OPENED] ?: "",
            vaultPinSalt = p[Keys.VAULT_SALT] ?: "",
            vaultPinHash = p[Keys.VAULT_HASH] ?: "",
            totalNotesCreated = p[Keys.NOTES_CREATED] ?: 0,
            totalWordsReviewed = p[Keys.WORDS_REVIEWED] ?: 0,
            totalHabitsChecked = p[Keys.HABITS_CHECKED] ?: 0,
            totalDrawingsSaved = p[Keys.DRAWINGS_SAVED] ?: 0,
            totalQuizzesDone = p[Keys.QUIZZES_DONE] ?: 0,
            totalRecordingsSaved = p[Keys.RECORDINGS_SAVED] ?: 0
        )
    }

    suspend fun setAccent(v: String) = context.nexusDataStore.edit { it[Keys.ACCENT] = v }
    suspend fun setFontScale(v: String) = context.nexusDataStore.edit { it[Keys.FONT_SCALE] = v }
    suspend fun setSounds(v: Boolean) = context.nexusDataStore.edit { it[Keys.SOUNDS] = v }
    suspend fun setWallpaper(v: String) = context.nexusDataStore.edit { it[Keys.WALLPAPER] = v }
    suspend fun setProfile(name: String, greeting: String, bio: String) = context.nexusDataStore.edit {
        it[Keys.NAME] = name
        it[Keys.GREETING] = greeting
        it[Keys.BIO] = bio
    }
    suspend fun setPinned(csv: String) = context.nexusDataStore.edit { it[Keys.PINNED] = csv }
    suspend fun setVaultPin(salt: String, hash: String) = context.nexusDataStore.edit {
        it[Keys.VAULT_SALT] = salt
        it[Keys.VAULT_HASH] = hash
    }

    suspend fun recordAppOpen(route: String) = context.nexusDataStore.edit { p ->
        val recent = (p[Keys.RECENT] ?: "").split(",").filter { it.isNotBlank() && it != route }
        p[Keys.RECENT] = (listOf(route) + recent).take(6).joinToString(",")
        val opened = (p[Keys.OPENED] ?: "").split(",").filter { it.isNotBlank() }.toMutableSet()
        opened.add(route)
        p[Keys.OPENED] = opened.joinToString(",")
    }

    suspend fun bumpCounter(kind: String) = context.nexusDataStore.edit { p ->
        when (kind) {
            "notes" -> p[Keys.NOTES_CREATED] = (p[Keys.NOTES_CREATED] ?: 0) + 1
            "words" -> p[Keys.WORDS_REVIEWED] = (p[Keys.WORDS_REVIEWED] ?: 0) + 1
            "habits" -> p[Keys.HABITS_CHECKED] = (p[Keys.HABITS_CHECKED] ?: 0) + 1
            "drawings" -> p[Keys.DRAWINGS_SAVED] = (p[Keys.DRAWINGS_SAVED] ?: 0) + 1
            "quizzes" -> p[Keys.QUIZZES_DONE] = (p[Keys.QUIZZES_DONE] ?: 0) + 1
            "recordings" -> p[Keys.RECORDINGS_SAVED] = (p[Keys.RECORDINGS_SAVED] ?: 0) + 1
        }
    }

    suspend fun resetAppearance() = context.nexusDataStore.edit {
        it[Keys.ACCENT] = "turquoise"
        it[Keys.FONT_SCALE] = "normal"
        it[Keys.SOUNDS] = true
        it[Keys.WALLPAPER] = "horizon"
    }
}

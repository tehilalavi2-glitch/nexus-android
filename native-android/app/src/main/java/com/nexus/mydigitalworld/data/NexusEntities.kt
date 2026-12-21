package com.nexus.mydigitalworld.data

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

@Entity(tableName = "alarms")
data class AlarmEntity(
    @PrimaryKey(autoGenerate = true) val id: Long = 0,
    val time: String,
    val label: String,
    val enabled: Boolean = true,
    val lastTriggeredDate: String = ""
)

@Entity(tableName = "calc_history")
data class CalcHistoryEntity(
    @PrimaryKey(autoGenerate = true) val id: Long = 0,
    val expression: String,
    val result: String,
    val createdAt: Long = System.currentTimeMillis()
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

@Entity(tableName = "ebooks")
data class EBookEntity(
    @PrimaryKey(autoGenerate = true) val id: Long = 0,
    val title: String,
    val author: String,
    val format: String, // "txt" or "pdf"
    val filePath: String = "",
    val contentText: String = "",
    val totalPages: Int = 1,
    val currentPage: Int = 1,
    val bookmarksCsv: String = ""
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
    val encryptedBody: String,
    val ivBase64: String,
    val updatedAt: Long = System.currentTimeMillis()
)

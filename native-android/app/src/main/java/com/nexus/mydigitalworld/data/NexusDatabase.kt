package com.nexus.mydigitalworld.data

import android.content.Context
import androidx.room.Dao
import androidx.room.Database
import androidx.room.Delete
import androidx.room.Insert
import androidx.room.OnConflictStrategy
import androidx.room.Query
import androidx.room.Room
import androidx.room.RoomDatabase
import kotlinx.coroutines.flow.Flow

@Dao
interface NexusDao {
    // Notes
    @Query("SELECT * FROM notes ORDER BY updatedAt DESC")
    fun observeNotes(): Flow<List<NoteEntity>>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun upsertNote(note: NoteEntity): Long

    @Delete
    suspend fun deleteNote(note: NoteEntity)

    // Calendar
    @Query("SELECT * FROM calendar_events ORDER BY dateIso ASC, time ASC")
    fun observeEvents(): Flow<List<CalendarEventEntity>>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun upsertEvent(event: CalendarEventEntity)

    @Delete
    suspend fun deleteEvent(event: CalendarEventEntity)

    // Alarms
    @Query("SELECT * FROM alarms ORDER BY time ASC")
    fun observeAlarms(): Flow<List<AlarmEntity>>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun upsertAlarm(alarm: AlarmEntity)

    @Delete
    suspend fun deleteAlarm(alarm: AlarmEntity)

    // Calc history
    @Query("SELECT * FROM calc_history ORDER BY createdAt DESC LIMIT 40")
    fun observeCalcHistory(): Flow<List<CalcHistoryEntity>>

    @Insert
    suspend fun insertCalc(entry: CalcHistoryEntity)

    @Query("DELETE FROM calc_history")
    suspend fun clearCalcHistory()

    // Words
    @Query("SELECT * FROM words ORDER BY id DESC")
    fun observeWords(): Flow<List<WordEntity>>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun upsertWord(word: WordEntity)

    @Delete
    suspend fun deleteWord(word: WordEntity)

    @Query("SELECT COUNT(*) FROM words")
    suspend fun countWords(): Int

    // Habits
    @Query("SELECT * FROM habits ORDER BY id DESC")
    fun observeHabits(): Flow<List<HabitEntity>>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun upsertHabit(habit: HabitEntity)

    @Delete
    suspend fun deleteHabit(habit: HabitEntity)

    @Query("SELECT COUNT(*) FROM habits")
    suspend fun countHabits(): Int

    // Quizzes
    @Query("SELECT * FROM quizzes ORDER BY id DESC")
    fun observeQuizzes(): Flow<List<QuizEntity>>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun upsertQuiz(quiz: QuizEntity)

    @Delete
    suspend fun deleteQuiz(quiz: QuizEntity)

    @Query("SELECT COUNT(*) FROM quizzes")
    suspend fun countQuizzes(): Int

    // E-Books
    @Query("SELECT * FROM ebooks ORDER BY id DESC")
    fun observeBooks(): Flow<List<EBookEntity>>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun upsertBook(book: EBookEntity)

    @Delete
    suspend fun deleteBook(book: EBookEntity)

    @Query("SELECT COUNT(*) FROM ebooks")
    suspend fun countBooks(): Int

    // High Scores
    @Query("SELECT * FROM high_scores")
    fun observeScores(): Flow<List<HighScoreEntity>>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun saveScore(score: HighScoreEntity)

    // Vault
    @Query("SELECT * FROM vault_entries ORDER BY updatedAt DESC")
    fun observeVaultEntries(): Flow<List<VaultEntryEntity>>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun upsertVaultEntry(entry: VaultEntryEntity)

    @Delete
    suspend fun deleteVaultEntry(entry: VaultEntryEntity)

    @Query("DELETE FROM vault_entries")
    suspend fun clearVault()
}

@Database(
    entities = [
        NoteEntity::class,
        CalendarEventEntity::class,
        AlarmEntity::class,
        CalcHistoryEntity::class,
        WordEntity::class,
        HabitEntity::class,
        QuizEntity::class,
        EBookEntity::class,
        HighScoreEntity::class,
        VaultEntryEntity::class
    ],
    version = 1,
    exportSchema = false
)
abstract class NexusDatabase : RoomDatabase() {
    abstract fun nexusDao(): NexusDao

    companion object {
        @Volatile
        private var INSTANCE: NexusDatabase? = null

        fun getInstance(context: Context): NexusDatabase {
            return INSTANCE ?: synchronized(this) {
                INSTANCE ?: Room.databaseBuilder(
                    context.applicationContext,
                    NexusDatabase::class.java,
                    "nexus_offline.db"
                ).fallbackToDestructiveMigration().build().also { INSTANCE = it }
            }
        }
    }
}

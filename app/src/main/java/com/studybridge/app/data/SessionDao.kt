package com.studybridge.app.data

import androidx.room.Dao
import androidx.room.Insert

@Dao
interface SessionDao {
    @Insert
    suspend fun insert(session: StudySessionEntity)
}
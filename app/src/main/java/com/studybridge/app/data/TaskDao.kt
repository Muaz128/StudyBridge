package com.studybridge.app.data

import androidx.room.Dao
import androidx.room.Insert
import androidx.room.Query
import kotlinx.coroutines.flow.Flow

@Dao
interface TaskDao {
    @Query("SELECT * FROM TaskEntity ORDER BY dueDate")
    suspend fun getTasks(): List<TaskEntity>

    @Query("SELECT * FROM TaskEntity ORDER BY dueDate")
    fun observeTasks(): Flow<List<TaskEntity>>

    @Insert
    suspend fun insert(task: TaskEntity)

    @Query("UPDATE TaskEntity SET completed = :completed WHERE id = :id")
    suspend fun setCompleted(id: Int, completed: Boolean)
}

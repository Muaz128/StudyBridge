package com.studybridge.app.data

import android.content.Context
import androidx.room.Database
import androidx.room.Room
import androidx.room.RoomDatabase

@Database(entities = [TaskEntity::class, StudySessionEntity::class], version = 1, exportSchema = false)
abstract class StudyBridgeRoom : RoomDatabase() {
    abstract fun taskDao(): TaskDao
    abstract fun sessionDao(): SessionDao

    companion object {
        fun create(context: Context): StudyBridgeRoom = Room.databaseBuilder(
            context, StudyBridgeRoom::class.java, "studybridge.db"
        ).build()
    }
}

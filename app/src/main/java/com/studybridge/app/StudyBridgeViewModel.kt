package com.studybridge.app

import android.content.Context
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.studybridge.app.data.StudyBridgeRoom
import com.studybridge.app.data.StudySessionEntity
import com.studybridge.app.data.TaskEntity
import kotlinx.coroutines.launch

 data class StudyTask(
    val id: Int,
    val title: String,
    val subject: String,
    val duration: Int,
    val due: String,
    val completed: Boolean = false,
    val priority: String = "Normal"
)

data class Subject(val name: String, val color: Long, val progress: Int, val topics: Int)

data class Goal(val title: String, val detail: String, val progress: Int)

class StudyBridgeViewModel(context: Context, private val database: StudyBridgeRoom) : ViewModel() {
    private val preferences = context.getSharedPreferences("studybridge", Context.MODE_PRIVATE)
    var onboarded by mutableStateOf(false)
        private set
    var studentName by mutableStateOf("Student")
        private set
    var grade by mutableStateOf("Grade 11")
        private set
    var darkMode by mutableStateOf(false)
        private set
    var selectedSubjects by mutableStateOf(listOf("Mathematics", "Physics", "English"))
        private set
    var tasks by mutableStateOf(
        listOf(
            StudyTask(1, "Quadratic Functions", "Mathematics", 35, "Today"),
            StudyTask(2, "Forces & Motion", "Physics", 25, "Today"),
            StudyTask(3, "Essay outline", "English", 20, "Today")
        )
    )
        private set
    var sessionsCompleted by mutableStateOf(0)
        private set
    var minutesStudied by mutableStateOf(40)
        private set
    var currentScreen by mutableStateOf(AppScreen.HOME)
        private set
    var showAddTask by mutableStateOf(false)
        private set

    val subjects = listOf(
        Subject("Mathematics", 0xFF1E5A78, 72, 8),
        Subject("Physics", 0xFFB06B36, 48, 6),
        Subject("English", 0xFF55745B, 64, 5)
    )
    val goals = listOf(
        Goal("Study 5 hours this week", "Weekly study goal", 58),
        Goal("Raise my math mark", "Mathematics", 72)
    )

    init {
        onboarded = preferences.getBoolean("onboarded", false)
        studentName = preferences.getString("name", "Student") ?: "Student"
        grade = preferences.getString("grade", "Grade 11") ?: "Grade 11"
        darkMode = preferences.getBoolean("darkMode", false)
        preferences.getString("subjects", null)?.let { selectedSubjects = it.split(",").filter(String::isNotBlank) }
        viewModelScope.launch {
            if (database.taskDao().getTasks().isEmpty()) {
                tasks.forEach { task -> database.taskDao().insert(task.toEntity()) }
            }
            database.taskDao().observeTasks().collect { stored ->
                if (stored.isNotEmpty()) tasks = stored.map(TaskEntity::toTask)
            }
        }
    }

    fun finishOnboarding(name: String, selectedGrade: String, subjects: List<String>) {
        studentName = name.ifBlank { "Student" }
        grade = selectedGrade
        selectedSubjects = subjects
        onboarded = true
        preferences.edit().putBoolean("onboarded", true).putString("name", studentName).putString("grade", grade).putString("subjects", subjects.joinToString(",")).apply()
    }

    fun navigate(screen: AppScreen) { currentScreen = screen }
    fun toggleDarkMode() { darkMode = !darkMode; preferences.edit().putBoolean("darkMode", darkMode).apply() }
    fun toggleTask(id: Int) {
        tasks = tasks.map { if (it.id == id) it.copy(completed = !it.completed) else it }
        val task = tasks.firstOrNull { it.id == id } ?: return
        if (task.completed) minutesStudied += task.duration
        viewModelScope.launch { database.taskDao().setCompleted(id, task.completed) }
    }
    fun addTask(title: String, subject: String, duration: Int) {
        val task = StudyTask((tasks.maxOfOrNull { it.id } ?: 0) + 1, title, subject, duration, "Today")
        tasks = tasks + task
        viewModelScope.launch { database.taskDao().insert(task.toEntity()) }
        showAddTask = false
    }
    fun openAddTask() { showAddTask = true }
    fun closeAddTask() { showAddTask = false }
    fun completeSession() {
        sessionsCompleted += 1
        minutesStudied += 25
        viewModelScope.launch {
            database.sessionDao().insert(StudySessionEntity(subject = "StudyBridge", topic = "Focus session", durationMinutes = 25, completedAt = System.currentTimeMillis()))
        }
    }
}

private fun StudyTask.toEntity() = TaskEntity(id = id, title = title, subject = subject, dueDate = due, estimatedMinutes = duration, completed = completed)
private fun TaskEntity.toTask() = StudyTask(id, title, subject, estimatedMinutes, dueDate, completed)

enum class AppScreen { HOME, PLANNER, PRACTICE, PROGRESS }

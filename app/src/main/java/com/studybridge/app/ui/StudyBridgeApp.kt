package com.studybridge.app.ui

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Add
import androidx.compose.material.icons.filled.Bolt
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material.icons.filled.DarkMode
import androidx.compose.material.icons.filled.Home
import androidx.compose.material.icons.filled.MenuBook
import androidx.compose.material.icons.filled.PlayArrow
import androidx.compose.material.icons.filled.Quiz
import androidx.compose.material.icons.filled.ShowChart
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.Divider
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.TopAppBar
import androidx.compose.material3.TopAppBarDefaults
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.studybridge.app.AppScreen
import com.studybridge.app.StudyBridgeViewModel
import kotlinx.coroutines.delay

@Composable
fun StudyBridgeApp(viewModel: StudyBridgeViewModel) {
    if (!viewModel.onboarded) Onboarding(viewModel) else MainShell(viewModel)
}

@Composable
private fun Onboarding(viewModel: StudyBridgeViewModel) {
    var page by remember { mutableIntStateOf(0) }
    var name by remember { mutableStateOf("") }
    var grade by remember { mutableStateOf("Grade 11") }
    var subjects by remember { mutableStateOf(listOf("Mathematics", "Physics", "English")) }
    val options = listOf("Mathematics", "Physics", "Chemistry", "Biology", "English", "Computer Science", "History", "Geography")
    Column(Modifier.fillMaxSize().background(MaterialTheme.colorScheme.background).padding(24.dp), verticalArrangement = Arrangement.SpaceBetween) {
        Column {
            Spacer(Modifier.height(32.dp)); BrandMark(); Spacer(Modifier.height(28.dp))
            Text(if (page == 0) "StudyBridge" else listOf("Your routine, your way", "What are you studying?", "Your bridge is ready")[page - 1], style = MaterialTheme.typography.headlineMedium, fontWeight = FontWeight.Bold)
            Text(if (page == 0) "From overwhelmed to on track." else "A clear path forward, built around how you learn.", color = MaterialTheme.colorScheme.onSurfaceVariant, modifier = Modifier.padding(top = 8.dp))
            Spacer(Modifier.height(28.dp))
            when (page) {
                0 -> {
                    Text("Build a study routine that actually works.", style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.SemiBold)
                    Text("Plan your schoolwork, practice difficult concepts, and see your progress without the noise.", modifier = Modifier.padding(top = 12.dp), style = MaterialTheme.typography.bodyLarge)
                }
                1 -> {
                    OutlinedTextField(name, { name = it }, label = { Text("What should we call you?") }, modifier = Modifier.fillMaxWidth())
                    Spacer(Modifier.height(18.dp)); Text("What grade are you in?", fontWeight = FontWeight.SemiBold)
                    listOf("Grade 9", "Grade 10", "Grade 11", "Grade 12", "Other").forEach { ChoiceRow(it, grade == it) { grade = it } }
                }
                2 -> {
                    Text("Choose all that apply", color = MaterialTheme.colorScheme.onSurfaceVariant)
                    options.forEach { subject -> ChoiceRow(subject, subject in subjects) { subjects = if (subject in subjects) subjects - subject else subjects + subject } }
                }
                3 -> {
                    Card(colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.primaryContainer), modifier = Modifier.fillMaxWidth()) {
                        Column(Modifier.padding(18.dp)) { Text("${if (name.isBlank()) "Your" else name + "'s"} StudyBridge is ready", style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.Bold); Text("$grade\n${subjects.size} subjects\nA plan built for steady progress", modifier = Modifier.padding(top = 12.dp)) }
                    }
                }
            }
        }
        Column {
            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(6.dp)) { repeat(4) { Box(Modifier.weight(1f).height(4.dp).background(if (it <= page) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.surfaceVariant)) } }
            Button(onClick = { if (page < 3) page++ else viewModel.finishOnboarding(name, grade, subjects) }, modifier = Modifier.fillMaxWidth().padding(top = 20.dp), shape = RoundedCornerShape(10.dp)) { Text(if (page == 0) "Get Started" else if (page == 3) "Enter StudyBridge" else "Continue") }
        }
    }
}

@Composable
private fun ChoiceRow(label: String, selected: Boolean, onClick: () -> Unit) {
    Row(Modifier.fillMaxWidth().padding(vertical = 4.dp).clickable { onClick() }, verticalAlignment = Alignment.CenterVertically) {
        Card(colors = CardDefaults.cardColors(containerColor = if (selected) MaterialTheme.colorScheme.primaryContainer else MaterialTheme.colorScheme.surface), border = if (selected) BorderStroke(1.dp, MaterialTheme.colorScheme.primary) else null, modifier = Modifier.fillMaxWidth()) { Text(label, modifier = Modifier.padding(14.dp), fontWeight = if (selected) FontWeight.SemiBold else FontWeight.Normal) }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
private fun MainShell(viewModel: StudyBridgeViewModel) {
    Scaffold(topBar = { TopAppBar(title = { Row(verticalAlignment = Alignment.CenterVertically) { BrandMark(Modifier.size(30.dp)); Spacer(Modifier.width(10.dp)); Text("StudyBridge", fontWeight = FontWeight.Bold) } }, actions = { IconButton(onClick = viewModel::toggleDarkMode) { Icon(Icons.Default.DarkMode, "Toggle dark mode") } }, colors = TopAppBarDefaults.topAppBarColors(containerColor = MaterialTheme.colorScheme.background)) }, bottomBar = { Surface(tonalElevation = 3.dp) { Row(Modifier.fillMaxWidth().padding(vertical = 10.dp), horizontalArrangement = Arrangement.SpaceEvenly) { NavItem(Icons.Default.Home, "Home", viewModel.currentScreen == AppScreen.HOME) { viewModel.navigate(AppScreen.HOME) }; NavItem(Icons.Default.MenuBook, "Planner", viewModel.currentScreen == AppScreen.PLANNER) { viewModel.navigate(AppScreen.PLANNER) }; NavItem(Icons.Default.Quiz, "Practice", viewModel.currentScreen == AppScreen.PRACTICE) { viewModel.navigate(AppScreen.PRACTICE) }; NavItem(Icons.Default.ShowChart, "Progress", viewModel.currentScreen == AppScreen.PROGRESS) { viewModel.navigate(AppScreen.PROGRESS) } } } }) { padding ->
        Box(Modifier.padding(padding)) { when (viewModel.currentScreen) { AppScreen.HOME -> HomeScreen(viewModel); AppScreen.PLANNER -> PlannerScreen(viewModel); AppScreen.PRACTICE -> PracticeScreen(viewModel); AppScreen.PROGRESS -> ProgressScreen(viewModel) } }
    }
}

@Composable
private fun HomeScreen(viewModel: StudyBridgeViewModel) {
    val done = viewModel.tasks.count { it.completed }; val planned = viewModel.tasks.sumOf { it.duration }
    var showTimer by remember { mutableStateOf(false) }
    Column(Modifier.fillMaxSize().verticalScroll(rememberScrollState()).padding(horizontal = 20.dp)) {
        Spacer(Modifier.height(18.dp)); Text("Good morning, ${viewModel.studentName}", style = MaterialTheme.typography.headlineSmall, fontWeight = FontWeight.Bold); Text("Here's your plan for today.", color = MaterialTheme.colorScheme.onSurfaceVariant)
        Card(colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.primary), modifier = Modifier.fillMaxWidth().padding(top = 20.dp)) { Column(Modifier.padding(18.dp)) { Text("TODAY'S PROGRESS", color = Color.White.copy(alpha = .75f), style = MaterialTheme.typography.labelMedium); Row(Modifier.padding(top = 8.dp), verticalAlignment = Alignment.Bottom) { Text("$done/${viewModel.tasks.size}", color = Color.White, style = MaterialTheme.typography.headlineMedium, fontWeight = FontWeight.Bold); Spacer(Modifier.width(8.dp)); Text("tasks complete", color = Color.White.copy(alpha = .8f), modifier = Modifier.padding(bottom = 4.dp)) }; LinearProgressIndicator(progress = { if (viewModel.tasks.isEmpty()) 0f else done.toFloat() / viewModel.tasks.size }, color = Color.White, trackColor = Color.White.copy(alpha = .2f), modifier = Modifier.fillMaxWidth().padding(top = 14.dp)) ; Text("$planned min planned  •  ${viewModel.minutesStudied} min completed", color = Color.White.copy(alpha = .8f), style = MaterialTheme.typography.bodySmall, modifier = Modifier.padding(top = 10.dp)) } }
        SectionTitle("Next up")
        Card(colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.secondaryContainer), modifier = Modifier.fillMaxWidth()) { Row(Modifier.padding(16.dp), verticalAlignment = Alignment.CenterVertically) { Icon(Icons.Default.Bolt, null, tint = MaterialTheme.colorScheme.secondary); Column(Modifier.weight(1f).padding(horizontal = 12.dp)) { Text("Focus session", fontWeight = FontWeight.Bold); Text(viewModel.tasks.firstOrNull { !it.completed }?.title ?: "You are all caught up", style = MaterialTheme.typography.bodySmall) }; Button(onClick = { showTimer = true }) { Icon(Icons.Default.PlayArrow, null); Text("Start") } } }
        SectionTitle("Today's tasks", "Add task", viewModel::openAddTask)
        viewModel.tasks.forEach { task -> TaskRow(task.title, task.subject, task.duration, task.completed) { viewModel.toggleTask(task.id) } }
        SectionTitle("Quick actions")
        Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) { OutlinedButton(onClick = viewModel::openAddTask, modifier = Modifier.weight(1f)) { Icon(Icons.Default.Add, null); Text("Task") }; OutlinedButton(onClick = { viewModel.navigate(AppScreen.PRACTICE) }, modifier = Modifier.weight(1f)) { Icon(Icons.Default.Quiz, null); Text("Practice") } }
        Spacer(Modifier.height(20.dp))
    }
    if (viewModel.showAddTask) AddTaskDialog(viewModel)
    if (showTimer) FocusTimerDialog(viewModel) { showTimer = false }
}

@Composable
private fun PlannerScreen(viewModel: StudyBridgeViewModel) {
    Column(Modifier.fillMaxSize().verticalScroll(rememberScrollState()).padding(20.dp)) { Text("Planner", style = MaterialTheme.typography.headlineSmall, fontWeight = FontWeight.Bold); Text("Keep the next step visible.", color = MaterialTheme.colorScheme.onSurfaceVariant); SectionTitle("Today", "Add task", viewModel::openAddTask); viewModel.tasks.forEach { task -> TaskRow(task.title, task.subject, task.duration, task.completed) { viewModel.toggleTask(task.id) } }; SectionTitle("Upcoming"); EmptyState("No tests coming up.", "Add your next test to start building a study plan.") }
    if (viewModel.showAddTask) AddTaskDialog(viewModel)
}

@Composable
private fun PracticeScreen(viewModel: StudyBridgeViewModel) {
    var selected by remember { mutableStateOf<String?>(null) }; var submitted by remember { mutableStateOf(false) }
    Column(Modifier.fillMaxSize().verticalScroll(rememberScrollState()).padding(20.dp)) { Text("Practice", style = MaterialTheme.typography.headlineSmall, fontWeight = FontWeight.Bold); Text("Learn by retrieving, then reviewing.", color = MaterialTheme.colorScheme.onSurfaceVariant); SectionTitle("Choose a path")
        listOf("Quick Practice" to "10 mixed questions", "Weak topics" to "Quadratic Functions", "Review due" to "Nothing waiting today").forEach { (title, detail) -> Card(colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface), modifier = Modifier.fillMaxWidth().padding(vertical = 5.dp)) { Row(Modifier.padding(16.dp), verticalAlignment = Alignment.CenterVertically) { Icon(Icons.Default.Quiz, null, tint = MaterialTheme.colorScheme.primary); Column(Modifier.padding(start = 14.dp).weight(1f)) { Text(title, fontWeight = FontWeight.SemiBold); Text(detail, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant) }; Text("Start", color = MaterialTheme.colorScheme.primary, fontWeight = FontWeight.Bold) } } }
        SectionTitle("One question")
        Text("Which expression is a factor of x² + 5x + 6?", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.SemiBold)
        listOf("x + 1", "x + 2", "x + 4", "x + 6").forEach { answer -> ChoiceRow(answer, selected == answer) { if (!submitted) selected = answer } }
        Button(onClick = { submitted = true }, enabled = selected != null && !submitted, modifier = Modifier.fillMaxWidth().padding(top = 10.dp)) { Text("Check answer") }
        if (submitted) { val correct = selected == "x + 2"; Card(colors = CardDefaults.cardColors(containerColor = if (correct) Color(0xFFDDEBDF) else Color(0xFFF5E2D5)), modifier = Modifier.fillMaxWidth().padding(top = 16.dp)) { Column(Modifier.padding(16.dp)) { Text(if (correct) "Correct" else "Not quite", fontWeight = FontWeight.Bold); Text("x² + 5x + 6 factors to (x + 2)(x + 3). Review the pattern of factor pairs that multiply to the constant.", modifier = Modifier.padding(top = 6.dp)) } } }
    }
}

@Composable
private fun ProgressScreen(viewModel: StudyBridgeViewModel) {
    Column(Modifier.fillMaxSize().verticalScroll(rememberScrollState()).padding(20.dp)) { Text("Progress", style = MaterialTheme.typography.headlineSmall, fontWeight = FontWeight.Bold); Text("Small steps add up.", color = MaterialTheme.colorScheme.onSurfaceVariant); Card(colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface), modifier = Modifier.fillMaxWidth().padding(top = 20.dp)) { Row(Modifier.fillMaxWidth().padding(20.dp), horizontalArrangement = Arrangement.SpaceEvenly) { StatItem("${viewModel.minutesStudied}m", "This week"); StatItem("${viewModel.sessionsCompleted}", "Sessions"); StatItem("4 days", "Streak") } }; SectionTitle("Weekly activity"); Card(colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface), modifier = Modifier.fillMaxWidth()) { Column(Modifier.padding(18.dp)) { listOf("Mon" to .6f, "Tue" to .85f, "Wed" to .35f, "Thu" to .7f, "Fri" to .45f).forEach { (day, value) -> Row(Modifier.padding(vertical = 6.dp), verticalAlignment = Alignment.CenterVertically) { Text(day, modifier = Modifier.width(36.dp), style = MaterialTheme.typography.labelMedium); ProgressBar(value, if (day == "Tue") MaterialTheme.colorScheme.secondary else MaterialTheme.colorScheme.primary) } } } }; SectionTitle("Subjects"); viewModel.subjects.forEach { subject -> Column(Modifier.fillMaxWidth().padding(vertical = 8.dp)) { Row(Modifier.fillMaxWidth()) { Text(subject.name, fontWeight = FontWeight.Medium, modifier = Modifier.weight(1f)); Text("${subject.progress}%", color = MaterialTheme.colorScheme.onSurfaceVariant) }; ProgressBar(subject.progress / 100f, Color(subject.color)) } }; SectionTitle("Goals"); viewModel.goals.forEach { goal -> Column(Modifier.fillMaxWidth().padding(vertical = 8.dp)) { Text(goal.title, fontWeight = FontWeight.Medium); Text(goal.detail, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant); ProgressBar(goal.progress / 100f, MaterialTheme.colorScheme.secondary) } }; Spacer(Modifier.height(20.dp)) }
}

@Composable
private fun EmptyState(title: String, message: String) { Column(Modifier.fillMaxWidth().padding(vertical = 30.dp), horizontalAlignment = Alignment.CenterHorizontally) { Icon(Icons.Default.CheckCircle, null, tint = MaterialTheme.colorScheme.primary, modifier = Modifier.size(34.dp)); Text(title, fontWeight = FontWeight.SemiBold, modifier = Modifier.padding(top = 10.dp)); Text(message, textAlign = TextAlign.Center, color = MaterialTheme.colorScheme.onSurfaceVariant, modifier = Modifier.padding(top = 4.dp)) } }

@Composable
private fun AddTaskDialog(viewModel: StudyBridgeViewModel) {
    var title by remember { mutableStateOf("") }; var subject by remember { mutableStateOf("Mathematics") }; var duration by remember { mutableStateOf("30") }
    AlertDialog(onDismissRequest = viewModel::closeAddTask, title = { Text("Add a task") }, text = { Column { OutlinedTextField(title, { title = it }, label = { Text("Task name") }, singleLine = true); OutlinedTextField(subject, { subject = it }, label = { Text("Subject") }, singleLine = true, modifier = Modifier.padding(top = 8.dp)); OutlinedTextField(duration, { duration = it.filter(Char::isDigit) }, label = { Text("Minutes") }, singleLine = true, modifier = Modifier.padding(top = 8.dp)) } }, confirmButton = { TextButton(onClick = { if (title.isNotBlank()) viewModel.addTask(title, subject, duration.toIntOrNull() ?: 30) }) { Text("Add") } }, dismissButton = { TextButton(onClick = viewModel::closeAddTask) { Text("Cancel") } })
}

@Composable
private fun FocusTimerDialog(viewModel: StudyBridgeViewModel, onDismiss: () -> Unit) {
    var seconds by remember { mutableIntStateOf(25 * 60) }
    var paused by remember { mutableStateOf(false) }
    LaunchedEffect(paused, seconds) {
        if (!paused && seconds > 0) { delay(1000); seconds-- }
    }
    AlertDialog(onDismissRequest = onDismiss, title = { Text("Focus session") }, text = { Column(horizontalAlignment = Alignment.CenterHorizontally, modifier = Modifier.fillMaxWidth()) { Text("${seconds / 60}:${(seconds % 60).toString().padStart(2, '0')}", fontSize = 48.sp, fontWeight = FontWeight.Bold, color = MaterialTheme.colorScheme.primary); Text(viewModel.tasks.firstOrNull { !it.completed }?.title ?: "Open study", color = MaterialTheme.colorScheme.onSurfaceVariant); Row(Modifier.padding(top = 16.dp), horizontalArrangement = Arrangement.spacedBy(8.dp)) { OutlinedButton(onClick = { paused = !paused }) { Text(if (paused) "Resume" else "Pause") }; OutlinedButton(onClick = onDismiss) { Text("End") } } } }, confirmButton = { Button(onClick = { viewModel.completeSession(); onDismiss() }, enabled = seconds == 0) { Text("Complete") } })
}

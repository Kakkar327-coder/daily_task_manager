// daily task manager - js file

// get all the dom stuff
const taskInput = document.getElementById('taskInput');
const addBtn = document.getElementById('addBtn');
const tasksList = document.getElementById('tasksList');
const clearBtn = document.getElementById('clearBtn');
const filterBtns = document.querySelectorAll('.filter-btn');
const totalTasksDisplay = document.getElementById('totalTasks');
const completedTasksDisplay = document.getElementById('completedTasks');
const remainingTasksDisplay = document.getElementById('remainingTasks');

// keep track of stuff
let tasks = [];
let currentFilter = 'all';

// start the app when page loads
document.addEventListener('DOMContentLoaded', () => {
    loadTasksFromStorage();
    renderTasks();
    updateStats();
    attachEventListeners();
});

// all the event listeners
function attachEventListeners() {
    addBtn.addEventListener('click', addTask);
    taskInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            addTask();
        }
    });

    clearBtn.addEventListener('click', clearCompletedTasks);

    filterBtns.forEach((btn) => {
        btn.addEventListener('click', (e) => {
            filterBtns.forEach((b) => b.classList.remove('active'));
            e.target.classList.add('active');
            currentFilter = e.target.dataset.filter;
            renderTasks();
        });
    });
}

// add a new task
function addTask() {
    const taskText = taskInput.value.trim();

    if (taskText === '') {
        alert('please type something!');
        taskInput.focus();
        return;
    }

    const newTask = {
        id: Date.now(),
        text: taskText,
        completed: false,
        createdAt: new Date().toLocaleString(),
    };

    tasks.push(newTask);
    taskInput.value = '';
    taskInput.focus();

    saveTasksToStorage();
    renderTasks();
    updateStats();
}

// remove a task
function deleteTask(taskId) {
    tasks = tasks.filter((task) => task.id !== taskId);
    saveTasksToStorage();
    renderTasks();
    updateStats();
}

// mark task done/not done
function toggleTaskCompletion(taskId) {
    const task = tasks.find((t) => t.id === taskId);
    if (task) {
        task.completed = !task.completed;
        saveTasksToStorage();
        renderTasks();
        updateStats();
    }
}

// delete all finished tasks
function clearCompletedTasks() {
    const completedCount = tasks.filter((t) => t.completed).length;

    if (completedCount === 0) {
        alert('nothing to clear');
        return;
    }

    if (confirm(`delete ${completedCount} done task(s)?`)) {
        tasks = tasks.filter((task) => !task.completed);
        saveTasksToStorage();
        renderTasks();
        updateStats();
    }
}

// draw all tasks
function renderTasks() {
    tasksList.innerHTML = '';

    const filteredTasks = getFilteredTasks();

    if (filteredTasks.length === 0) {
        tasksList.innerHTML = '<div class="empty-state"><p>no tasks</p></div>';
        return;
    }

    filteredTasks.forEach((task) => {
        const taskElement = createTaskElement(task);
        tasksList.appendChild(taskElement);
    });
}

// make a single task element
function createTaskElement(task) {
    const taskItem = document.createElement('div');
    taskItem.className = `task-item ${task.completed ? 'completed' : ''}`;
    taskItem.id = `task-${task.id}`;

    taskItem.innerHTML = `
        <input 
            type="checkbox" 
            class="task-checkbox" 
            ${task.completed ? 'checked' : ''}
            onchange="toggleTaskCompletion(${task.id})"
        >
        <span class="task-text" title="${task.text}">${escapeHtml(task.text)}</span>
        <div class="task-actions">
            <button class="task-btn task-btn-delete" onclick="deleteTask(${task.id})">Delete</button>
        </div>
    `;

    return taskItem;
}

// get tasks based on what filter is selected
function getFilteredTasks() {
    if (currentFilter === 'active') {
        return tasks.filter((task) => !task.completed);
    } else if (currentFilter === 'completed') {
        return tasks.filter((task) => task.completed);
    }
    return tasks;
}

// prevent bad stuff in text
function escapeHtml(text) {
    const map = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;',
    };
    return text.replace(/[&<>"']/g, (m) => map[m]);
}

// update the numbers
function updateStats() {
    const totalTasks = tasks.length;
    const completedTasks = tasks.filter((task) => task.completed).length;
    const remainingTasks = totalTasks - completedTasks;

    totalTasksDisplay.textContent = totalTasks;
    completedTasksDisplay.textContent = completedTasks;
    remainingTasksDisplay.textContent = remainingTasks;
}

// save tasks to browser storage
function saveTasksToStorage() {
    try {
        localStorage.setItem('tasks', JSON.stringify(tasks));
    } catch (error) {
        console.error('error saving:', error);
    }
}

// get tasks back from browser storage when app starts
function loadTasksFromStorage() {
    try {
        const storedTasks = localStorage.getItem('tasks');
        tasks = storedTasks ? JSON.parse(storedTasks) : [];
    } catch (error) {
        console.error('error loading:', error);
        tasks = [];
    }
}

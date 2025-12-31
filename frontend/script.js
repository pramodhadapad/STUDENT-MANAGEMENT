const API_URL = 'http://127.0.0.1:5000/tasks';

document.addEventListener('DOMContentLoaded', () => {
    fetchTasks();

    const form = document.getElementById('addTaskForm');
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const titleInput = document.getElementById('taskTitle');
        const descInput = document.getElementById('taskDesc');

        const task = {
            title: titleInput.value,
            description: descInput.value
        };

        try {
            const response = await fetch(API_URL, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(task)
            });

            if (response.ok) {
                titleInput.value = '';
                descInput.value = '';
                fetchTasks();
            } else {
                alert('Failed to add task');
            }
        } catch (error) {
            console.error('Error adding task:', error);
        }
    });
});

async function fetchTasks() {
    try {
        const response = await fetch(API_URL);
        const tasks = await response.json();
        renderTasks(tasks);
    } catch (error) {
        console.error('Error fetching tasks:', error);
    }
}

function renderTasks(tasks) {
    const taskList = document.getElementById('taskList');
    taskList.innerHTML = '';

    tasks.forEach(task => {
        const li = document.createElement('li');
        li.className = `task-item ${task.completed ? 'completed' : ''}`;

        li.innerHTML = `
            <div class="task-content">
                <span class="task-title">${escapeHtml(task.title)}</span>
                <span class="task-desc">${escapeHtml(task.description)}</span>
            </div>
            <div class="task-actions">
                <button class="btn-complete" onclick="toggleTask('${task.id}', ${task.completed})">
                    ${task.completed ? 'Undo' : 'Done'}
                </button>
                <button class="btn-delete" onclick="deleteTask('${task.id}')">Delete</button>
            </div>
        `;
        taskList.appendChild(li);
    });
}

async function toggleTask(id, currentStatus) {
    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ completed: !currentStatus })
        });

        if (response.ok) {
            fetchTasks();
        }
    } catch (error) {
        console.error('Error updating task:', error);
    }
}

async function deleteTask(id) {
    if (!confirm('Are you sure you want to delete this task?')) return;

    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: 'DELETE'
        });

        if (response.ok) {
            fetchTasks();
        }
    } catch (error) {
        console.error('Error deleting task:', error);
    }
}

function escapeHtml(text) {
    if (!text) return '';
    return text
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

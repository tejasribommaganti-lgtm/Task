const todoInput = document.getElementById('todo-input');

// Load tasks from local storage on start
document.addEventListener('DOMContentLoaded', loadTasks);

function allowDrop(ev) {
    ev.preventDefault();
}

function drag(ev) {
    ev.dataTransfer.setData("text", ev.target.id);
    ev.target.classList.add('dragging');
}

function drop(ev) {
    ev.preventDefault();
    const data = ev.dataTransfer.getData("text");
    const task = document.getElementById(data);
    task.classList.remove('dragging');

    // Find the closest drop zone (task-list)
    let target = ev.target;
    while (!target.classList.contains('task-list')) {
        target = target.parentElement;
        if (!target) return; // Dropped outside valid zone
    }

    target.appendChild(task);
    saveTasks();
}

function addTask() {
    const taskText = todoInput.value.trim();
    if (taskText === '') return;

    createTaskElement(taskText, 'todo'); // Default to 'todo' column
    todoInput.value = '';
    saveTasks();
}

// Allow Enter key to submit
todoInput.addEventListener('keypress', function (e) {
    if (e.key === 'Enter') {
        addTask();
    }
});

function createTaskElement(text, columnId, id = null) {
    const task = document.createElement('div');
    task.classList.add('task');
    task.draggable = true;
    task.id = id || 'task-' + Date.now();
    task.innerText = text;
    task.ondragstart = drag;
    task.ondragend = function () { this.classList.remove('dragging'); };

    // Delete button
    const deleteBtn = document.createElement('i');
    deleteBtn.classList.add('fas', 'fa-trash', 'delete-task');
    deleteBtn.onclick = function () {
        task.remove();
        saveTasks();
    };
    task.appendChild(deleteBtn);

    document.getElementById(columnId).appendChild(task);
}

function saveTasks() {
    const columns = ['todo', 'doing', 'done'];
    const data = {};

    columns.forEach(col => {
        const taskElements = document.getElementById(col).children;
        data[col] = [];
        for (let task of taskElements) {
            // Get text without the delete icon text (though icon has no text, safe to grab firstChild if text node)
            // Better: store raw text in dataset or filter childNodes. 
            // Simple way: innerText includes icon text if any. 
            // We can just grab the text node.

            // Getting text content excluding the trash icon
            const clone = task.cloneNode(true);
            const deleteIcon = clone.querySelector('.delete-task');
            if (deleteIcon) deleteIcon.remove();

            data[col].push({
                id: task.id,
                text: clone.innerText.trim()
            });
        }
    });

    localStorage.setItem('kanbanData', JSON.stringify(data));
}

function loadTasks() {
    const data = JSON.parse(localStorage.getItem('kanbanData'));
    if (!data) return;

    for (const [columnId, tasks] of Object.entries(data)) {
        tasks.forEach(task => {
            createTaskElement(task.text, columnId, task.id);
        });
    }
}

function clearBoard() {
    if (confirm('Are you sure you want to clear all tasks?')) {
        localStorage.removeItem('kanbanData');
        document.getElementById('todo').innerHTML = '';
        document.getElementById('doing').innerHTML = '';
        document.getElementById('done').innerHTML = '';
    }
}

const todoInput = document.getElementById('todo-input');
const addBtn = document.getElementById('add-btn');
const todoList = document.getElementById('todo-list');
const filterBtns = document.querySelectorAll('.filter-btn');

let todos = JSON.parse(localStorage.getItem('todos')) || [];
let currentFilter = 'all';

function saveTodos() {
    localStorage.setItem('todos', JSON.stringify(todos));
}

function renderTodos() {
    todoList.innerHTML = '';

    let filteredTodos = todos;
    if (currentFilter === 'completed') {
        filteredTodos = todos.filter(t => t.completed);
    } else if (currentFilter === 'pending') {
        filteredTodos = todos.filter(t => !t.completed);
    }

    filteredTodos.forEach(todo => {
        const li = document.createElement('li');
        li.className = `todo-item ${todo.completed ? 'completed' : ''}`;
        li.dataset.id = todo.id;

        if (todo.isEditing) {
            li.innerHTML = `
                <input type="text" class="edit-input" value="${todo.text}">
                <button class="action-btn save-btn">💾</button>
            `;
        } else {
            li.innerHTML = `
                <input type="checkbox" class="todo-checkbox" ${todo.completed ? 'checked' : ''}>
                <span class="todo-text">${todo.text}</span>
                <button class="action-btn edit-btn">✏️</button>
                <button class="action-btn delete-btn">🗑️</button>
            `;
        }

        todoList.appendChild(li);
    });
}

function addTask() {
    const text = todoInput.value.trim();
    if (text === '') return;

    const newTodo = {
        id: Date.now(),
        text: text,
        completed: false,
        isEditing: false
    };

    todos.push(newTodo);
    saveTodos();
    renderTodos();
    todoInput.value = '';
}

function deleteTodo(id) {
    todos = todos.filter(t => t.id !== id);
    saveTodos();
    renderTodos();
}

function toggleTodo(id) {
    todos = todos.map(t => {
        if (t.id === id) {
            return { ...t, completed: !t.completed };
        }
        return t;
    });
    saveTodos();
    renderTodos();
}

function startEditing(id) {
    todos = todos.map(t => {
        if (t.id === id) {
            return { ...t, isEditing: true };
        }
        return t;
    });
    renderTodos();
    // Focus the input
    const editInput = document.querySelector(`li[data-id="${id}"] .edit-input`);
    if (editInput) editInput.focus();
}

function saveEdit(id, newText) {
    todos = todos.map(t => {
        if (t.id === id) {
            return { ...t, text: newText, isEditing: false };
        }
        return t;
    });
    saveTodos();
    renderTodos();
}

// Event Listeners
addBtn.addEventListener('click', addTask);

todoInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') addTask();
});

todoList.addEventListener('click', (e) => {
    const li = e.target.closest('.todo-item');
    if (!li) return;
    const id = Number(li.dataset.id);

    if (e.target.classList.contains('delete-btn')) {
        deleteTodo(id);
    } else if (e.target.classList.contains('todo-checkbox') || e.target.classList.contains('todo-text')) {
        // Toggle on checkbox or text click (if not editing)
        if (!e.target.classList.contains('edit-input')) {
            toggleTodo(id);
        }
    } else if (e.target.classList.contains('edit-btn')) {
        startEditing(id);
    } else if (e.target.classList.contains('save-btn')) {
        const input = li.querySelector('.edit-input');
        if (input) saveEdit(id, input.value);
    }
});

todoList.addEventListener('keypress', (e) => {
    if (e.target.classList.contains('edit-input') && e.key === 'Enter') {
        const li = e.target.closest('.todo-item');
        const id = Number(li.dataset.id);
        saveEdit(id, e.target.value);
    }
});

filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentFilter = btn.dataset.filter;
        renderTodos();
    });
});

// Initial Render
renderTodos();

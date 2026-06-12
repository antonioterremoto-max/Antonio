// =========================================================
// TO-DO LIST COM LOCAL STORAGE
// =========================================================

class TodoApp {
    constructor() {
        this.tasks = [];
        this.currentFilter = 'all';
        this.storageKey = 'todoList';
        this.init();
    }

    // Inicialização
    init() {
        this.loadTasks();
        this.setupEventListeners();
        this.render();
    }

    // Setup de event listeners
    setupEventListeners() {
        // Input de tarefa
        const taskInput = document.getElementById('taskInput');
        const addBtn = document.getElementById('addBtn');

        addBtn.addEventListener('click', () => this.addTask(taskInput));
        taskInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.addTask(taskInput);
            }
        });

        // Filtros
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
                e.target.classList.add('active');
                this.currentFilter = e.target.dataset.filter;
                this.render();
            });
        });

        // Botões de ação
        document.getElementById('clearCompleted').addEventListener('click', () => this.clearCompleted());
        document.getElementById('clearAll').addEventListener('click', () => this.clearAll());
    }

    // Adicionar tarefa
    addTask(inputElement) {
        const taskText = inputElement.value.trim();

        if (taskText === '') {
            alert('Por favor, escreva uma tarefa!');
            return;
        }

        const task = {
            id: Date.now(),
            text: taskText,
            completed: false,
            createdAt: new Date().toLocaleString('pt-PT')
        };

        this.tasks.unshift(task);
        this.saveTasks();
        inputElement.value = '';
        inputElement.focus();
        this.render();
    }

    // Alternar conclusão de tarefa
    toggleTask(id) {
        const task = this.tasks.find(t => t.id === id);
        if (task) {
            task.completed = !task.completed;
            this.saveTasks();
            this.render();
        }
    }

    // Deletar tarefa
    deleteTask(id) {
        this.tasks = this.tasks.filter(t => t.id !== id);
        this.saveTasks();
        this.render();
    }

    // Limpar tarefas concluídas
    clearCompleted() {
        if (confirm('Tem a certeza que quer eliminar todas as tarefas concluídas?')) {
            this.tasks = this.tasks.filter(t => !t.completed);
            this.saveTasks();
            this.render();
        }
    }

    // Limpar tudo
    clearAll() {
        if (confirm('Tem a certeza que quer eliminar TODAS as tarefas?')) {
            this.tasks = [];
            this.saveTasks();
            this.render();
        }
    }

    // Filtrar tarefas
    getFilteredTasks() {
        switch (this.currentFilter) {
            case 'active':
                return this.tasks.filter(t => !t.completed);
            case 'completed':
                return this.tasks.filter(t => t.completed);
            default:
                return this.tasks;
        }
    }

    // Atualizar estatísticas
    updateStats() {
        const totalTasks = this.tasks.length;
        const completedTasks = this.tasks.filter(t => t.completed).length;

        document.getElementById('totalTasks').textContent = `Total: ${totalTasks}`;
        document.getElementById('completedTasks').textContent = `Concluídas: ${completedTasks}`;
    }

    // Renderizar UI
    render() {
        const taskList = document.getElementById('taskList');
        const emptyState = document.getElementById('emptyState');
        const filteredTasks = this.getFilteredTasks();

        taskList.innerHTML = '';

        if (filteredTasks.length === 0) {
            emptyState.classList.add('show');
        } else {
            emptyState.classList.remove('show');
            filteredTasks.forEach(task => {
                const li = document.createElement('li');
                li.className = `task-item ${task.completed ? 'completed' : ''}`;
                li.innerHTML = `
                    <input 
                        type="checkbox" 
                        class="checkbox" 
                        ${task.completed ? 'checked' : ''}
                        onchange="todoApp.toggleTask(${task.id})"
                    >
                    <span class="task-text" title="${task.text}">${this.escapeHtml(task.text)}</span>
                    <div class="task-actions">
                        <button class="btn-delete" onclick="todoApp.deleteTask(${task.id})">Eliminar</button>
                    </div>
                `;
                taskList.appendChild(li);
            });
        }

        this.updateStats();
    }

    // Escapar HTML para segurança
    escapeHtml(text) {
        const map = {
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#039;'
        };
        return text.replace(/[&<>"']/g, m => map[m]);
    }

    // Salvar tarefas no Local Storage
    saveTasks() {
        try {
            localStorage.setItem(this.storageKey, JSON.stringify(this.tasks));
        } catch (e) {
            console.error('Erro ao salvar tarefas:', e);
            alert('Erro ao salvar tarefas. Verifique o espaço de armazenamento.');
        }
    }

    // Carregar tarefas do Local Storage
    loadTasks() {
        try {
            const stored = localStorage.getItem(this.storageKey);
            this.tasks = stored ? JSON.parse(stored) : [];
        } catch (e) {
            console.error('Erro ao carregar tarefas:', e);
            this.tasks = [];
        }
    }
}

// Instanciar a aplicação quando o DOM estiver pronto
let todoApp;
document.addEventListener('DOMContentLoaded', () => {
    todoApp = new TodoApp();
});
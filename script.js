class StudyPlanner {
    constructor() {
        this.tasks = JSON.parse(localStorage.getItem('studyTasks')) || [];
        this.goals = JSON.parse(localStorage.getItem('studyGoals')) || [];
        this.activities = JSON.parse(localStorage.getItem('recentActivities')) || [];
        this.currentFilter = 'all';
        this.editingTaskId = null;
        this.editingGoalId = null;
        
        this.init();
    }

    init() {
        this.bindEvents();
        this.renderDashboard();
        this.renderTasks();
        this.renderTimeline();
        this.renderGoals();
        this.renderRecentActivities();
    }

    bindEvents() {
        // Tab navigation
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.switchTab(e.target.dataset.tab);
            });
        });

        // Task modal events
        document.getElementById('addTaskBtn').addEventListener('click', () => {
            this.openTaskModal();
        });

        document.getElementById('closeModal').addEventListener('click', () => {
            this.closeTaskModal();
        });

        document.getElementById('cancelBtn').addEventListener('click', () => {
            this.closeTaskModal();
        });

        document.getElementById('taskForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.saveTask();
        });

        // Goal modal events
        document.getElementById('addGoalBtn').addEventListener('click', () => {
            this.openGoalModal();
        });

        document.getElementById('closeGoalModal').addEventListener('click', () => {
            this.closeGoalModal();
        });

        document.getElementById('cancelGoalBtn').addEventListener('click', () => {
            this.closeGoalModal();
        });

        document.getElementById('goalForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.saveGoal();
        });

        // Filter events
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.setFilter(e.target.dataset.filter);
            });
        });

        // Close modal when clicking outside
        document.getElementById('taskModal').addEventListener('click', (e) => {
            if (e.target.id === 'taskModal') {
                this.closeTaskModal();
            }
        });

        document.getElementById('goalModal').addEventListener('click', (e) => {
            if (e.target.id === 'goalModal') {
                this.closeGoalModal();
            }
        });
    }

    switchTab(tabName) {
        // Update tab buttons
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');

        // Update tab content
        document.querySelectorAll('.tab-content').forEach(content => {
            content.classList.remove('active');
        });
        document.getElementById(tabName).classList.add('active');
    }

    openTaskModal(taskId = null) {
        this.editingTaskId = taskId;
        const modal = document.getElementById('taskModal');
        const form = document.getElementById('taskForm');
        
        if (taskId) {
            const task = this.tasks.find(t => t.id === taskId);
            document.getElementById('modalTitle').textContent = 'Edit Task';
            document.getElementById('taskTitle').value = task.title;
            document.getElementById('taskSubject').value = task.subject;
            document.getElementById('taskDescription').value = task.description;
            document.getElementById('taskDueDate').value = task.dueDate;
            document.getElementById('taskPriority').value = task.priority;
        } else {
            document.getElementById('modalTitle').textContent = 'Add New Task';
            form.reset();
        }
        
        modal.classList.add('active');
    }

    closeTaskModal() {
        document.getElementById('taskModal').classList.remove('active');
        this.editingTaskId = null;
    }

    saveTask() {
        const title = document.getElementById('taskTitle').value;
        const subject = document.getElementById('taskSubject').value;
        const description = document.getElementById('taskDescription').value;
        const dueDate = document.getElementById('taskDueDate').value;
        const priority = document.getElementById('taskPriority').value;

        const task = {
            id: this.editingTaskId || Date.now(),
            title,
            subject,
            description,
            dueDate,
            priority,
            completed: false,
            createdAt: this.editingTaskId ? 
                this.tasks.find(t => t.id === this.editingTaskId).createdAt : 
                new Date().toISOString()
        };

        if (this.editingTaskId) {
            const index = this.tasks.findIndex(t => t.id === this.editingTaskId);
            this.tasks[index] = task;
            this.addActivity(`Updated task: ${title}`);
        } else {
            this.tasks.push(task);
            this.addActivity(`Added new task: ${title}`);
        }

        this.saveTasks();
        this.renderTasks();
        this.renderDashboard();
        this.renderTimeline();
        this.closeTaskModal();
    }

    openGoalModal(goalId = null) {
        this.editingGoalId = goalId;
        const modal = document.getElementById('goalModal');
        const form = document.getElementById('goalForm');
        
        if (goalId) {
            const goal = this.goals.find(g => g.id === goalId);
            document.getElementById('goalTitle').value = goal.title;
            document.getElementById('goalDescription').value = goal.description;
            document.getElementById('goalTargetDate').value = goal.targetDate;
            document.getElementById('goalCategory').value = goal.category;
        } else {
            form.reset();
        }
        
        modal.classList.add('active');
    }

    closeGoalModal() {
        document.getElementById('goalModal').classList.remove('active');
        this.editingGoalId = null;
    }

    saveGoal() {
        const title = document.getElementById('goalTitle').value;
        const description = document.getElementById('goalDescription').value;
        const targetDate = document.getElementById('goalTargetDate').value;
        const category = document.getElementById('goalCategory').value;

        const goal = {
            id: this.editingGoalId || Date.now(),
            title,
            description,
            targetDate,
            category,
            progress: this.editingGoalId ? 
                this.goals.find(g => g.id === this.editingGoalId).progress : 0,
            createdAt: this.editingGoalId ? 
                this.goals.find(g => g.id === this.editingGoalId).createdAt : 
                new Date().toISOString()
        };

        if (this.editingGoalId) {
            const index = this.goals.findIndex(g => g.id === this.editingGoalId);
            this.goals[index] = goal;
            this.addActivity(`Updated goal: ${title}`);
        } else {
            this.goals.push(goal);
            this.addActivity(`Added new goal: ${title}`);
        }

        this.saveGoals();
        this.renderGoals();
        this.renderDashboard();
        this.closeGoalModal();
    }

    toggleTask(taskId) {
        const task = this.tasks.find(t => t.id === taskId);
        task.completed = !task.completed;
        
        this.addActivity(`${task.completed ? 'Completed' : 'Reopened'} task: ${task.title}`);
        
        this.saveTasks();
        this.renderTasks();
        this.renderDashboard();
    }

    deleteTask(taskId) {
        const task = this.tasks.find(t => t.id === taskId);
        if (confirm(`Are you sure you want to delete "${task.title}"?`)) {
            this.tasks = this.tasks.filter(t => t.id !== taskId);
            this.addActivity(`Deleted task: ${task.title}`);
            this.saveTasks();
            this.renderTasks();
            this.renderDashboard();
            this.renderTimeline();
        }
    }

    deleteGoal(goalId) {
        const goal = this.goals.find(g => g.id === goalId);
        if (confirm(`Are you sure you want to delete "${goal.title}"?`)) {
            this.goals = this.goals.filter(g => g.id !== goalId);
            this.addActivity(`Deleted goal: ${goal.title}`);
            this.saveGoals();
            this.renderGoals();
            this.renderDashboard();
        }
    }

    updateGoalProgress(goalId, progress) {
        const goal = this.goals.find(g => g.id === goalId);
        goal.progress = Math.min(100, Math.max(0, progress));
        this.saveGoals();
        this.renderGoals();
        this.renderDashboard();
    }

    setFilter(filter) {
        this.currentFilter = filter;
        
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector(`[data-filter="${filter}"]`).classList.add('active');
        
        this.renderTasks();
    }

    getFilteredTasks() {
        const now = new Date();
        
        switch (this.currentFilter) {
            case 'completed':
                return this.tasks.filter(task => task.completed);
            case 'pending':
                return this.tasks.filter(task => !task.completed);
            case 'overdue':
                return this.tasks.filter(task => 
                    !task.completed && new Date(task.dueDate) < now
                );
            default:
                return this.tasks;
        }
    }

    isOverdue(task) {
        return !task.completed && new Date(task.dueDate) < new Date();
    }

    renderDashboard() {
        const totalTasks = this.tasks.length;
        const completedTasks = this.tasks.filter(t => t.completed).length;
        const pendingTasks = totalTasks - completedTasks;
        const progressPercent = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

        document.getElementById('totalTasks').textContent = totalTasks;
        document.getElementById('completedTasks').textContent = completedTasks;
        document.getElementById('pendingTasks').textContent = pendingTasks;
        document.getElementById('progressPercent').textContent = `${progressPercent}%`;
    }

    renderTasks() {
        const taskList = document.getElementById('taskList');
        const filteredTasks = this.getFilteredTasks();

        if (filteredTasks.length === 0) {
            taskList.innerHTML = `
                <div style="text-align: center; padding: 40px; color: #64748b;">
                    <i class="fas fa-clipboard-list" style="font-size: 3rem; margin-bottom: 20px;"></i>
                    <p>No tasks found. Add your first study task!</p>
                </div>
            `;
            return;
        }

        taskList.innerHTML = filteredTasks.map(task => `
            <div class="task-item ${task.completed ? 'completed' : ''} ${this.isOverdue(task) ? 'overdue' : ''}">
                <div class="task-header-info">
                    <div>
                        <div class="task-title">${task.title}</div>
                        <div class="task-subject">${task.subject}</div>
                    </div>
                    <span class="task-priority priority-${task.priority}">${task.priority.toUpperCase()}</span>
                </div>
                <p>${task.description}</p>
                <p><strong>Due:</strong> ${new Date(task.dueDate).toLocaleDateString()}</p>
                <div class="task-actions">
                    <button class="btn-small btn-complete" onclick="planner.toggleTask(${task.id})">
                        <i class="fas fa-${task.completed ? 'undo' : 'check'}"></i>
                        ${task.completed ? 'Reopen' : 'Complete'}
                    </button>
                    <button class="btn-small btn-edit" onclick="planner.openTaskModal(${task.id})">
                        <i class="fas fa-edit"></i> Edit
                    </button>
                    <button class="btn-small btn-delete" onclick="planner.deleteTask(${task.id})">
                        <i class="fas fa-trash"></i> Delete
                    </button>
                </div>
            </div>
        `).join('');
    }

    renderTimeline() {
        const timelineView = document.getElementById('timelineView');
        const sortedTasks = [...this.tasks].sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate));

        if (sortedTasks.length === 0) {
            timelineView.innerHTML = `
                <div style="text-align: center; padding: 40px; color: #64748b;">
                    <i class="fas fa-calendar-alt" style="font-size: 3rem; margin-bottom: 20px;"></i>
                    <p>No tasks in timeline. Add tasks to see your study schedule!</p>
                </div>
            `;
            return;
        }

        timelineView.innerHTML = sortedTasks.map(task => `
            <div class="timeline-item">
                <div class="timeline-date">${new Date(task.dueDate).toLocaleDateString()}</div>
                <div class="timeline-content">
                    <h4>${task.title}</h4>
                    <p><strong>${task.subject}</strong></p>
                    <p>${task.description}</p>
                    <span class="task-priority priority-${task.priority}">${task.priority.toUpperCase()}</span>
                    ${task.completed ? '<span style="color: #16a34a; margin-left: 10px;"><i class="fas fa-check"></i> Completed</span>' : ''}
                </div>
            </div>
        `).join('');
    }

    renderGoals() {
        const goalsList = document.getElementById('goalsList');

        if (this.goals.length === 0) {
            goalsList.innerHTML = `
                <div style="text-align: center; padding: 40px; color: #64748b;">
                    <i class="fas fa-target" style="font-size: 3rem; margin-bottom: 20px;"></i>
                    <p>No goals set. Add your first study goal!</p>
                </div>
            `;
            return;
        }

        goalsList.innerHTML = this.goals.map(goal => `
            <div class="goal-item">
                <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 10px;">
                    <div>
                        <h3>${goal.title}</h3>
                        <p style="color: #667eea; font-weight: 500;">${goal.category.charAt(0).toUpperCase() + goal.category.slice(1)}</p>
                    </div>
                    <div style="display: flex; gap: 10px;">
                        <button class="btn-small btn-edit" onclick="planner.openGoalModal(${goal.id})">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="btn-small btn-delete" onclick="planner.deleteGoal(${goal.id})">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </div>
                <p>${goal.description}</p>
                <p><strong>Target Date:</strong> ${new Date(goal.targetDate).toLocaleDateString()}</p>
                <div class="goal-progress">
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
                        <span>Progress</span>
                        <span>${goal.progress}%</span>
                    </div>
                    <div class="progress-bar">
                        <div class="progress-fill" style="width: ${goal.progress}%"></div>
                    </div>
                    <div style="margin-top: 10px;">
                        <button class="btn-small" onclick="planner.updateGoalProgress(${goal.id}, ${goal.progress + 10})" style="background: #16a34a; color: white;">+10%</button>
                        <button class="btn-small" onclick="planner.updateGoalProgress(${goal.id}, ${goal.progress - 10})" style="background: #dc2626; color: white;">-10%</button>
                    </div>
                </div>
            </div>
        `).join('');
    }

    renderRecentActivities() {
        const activitiesContainer = document.getElementById('recentActivities');
        const recentActivities = this.activities.slice(-10).reverse();

        if (recentActivities.length === 0) {
            activitiesContainer.innerHTML = '<p style="color: #64748b;">No recent activities</p>';
            return;
        }

        activitiesContainer.innerHTML = recentActivities.map(activity => `
            <div class="activity-item">
                <div style="display: flex; justify-content: space-between;">
                    <span>${activity.description}</span>
                    <small style="color: #64748b;">${new Date(activity.timestamp).toLocaleString()}</small>
                </div>
            </div>
        `).join('');
    }

    addActivity(description) {
        const activity = {
            id: Date.now(),
            description,
            timestamp: new Date().toISOString()
        };
        
        this.activities.push(activity);
        
        // Keep only last 50 activities
        if (this.activities.length > 50) {
            this.activities = this.activities.slice(-50);
        }
        
        this.saveActivities();
        this.renderRecentActivities();
    }

    saveTasks() {
        localStorage.setItem('studyTasks', JSON.stringify(this.tasks));
    }

    saveGoals() {
        localStorage.setItem('studyGoals', JSON.stringify(this.goals));
    }

    saveActivities() {
        localStorage.setItem('recentActivities', JSON.stringify(this.activities));
    }
}

// Initialize the application
const planner = new StudyPlanner();

// Service Worker for offline functionality (optional enhancement)
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js')
            .then(registration => console.log('SW registered'))
            .catch(error => console.log('SW registration failed'));
    });
}

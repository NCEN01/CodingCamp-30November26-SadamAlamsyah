document.addEventListener('DOMContentLoaded', () => {
    // --- 1. THEME (LIGHT / DARK MODE) ---
    const themeToggleBtn = document.getElementById('themeToggleBtn');
    const savedTheme = localStorage.getItem('dashboard_theme');
    if (savedTheme === 'dark') {
        document.body.classList.add('dark-mode');
        themeToggleBtn.textContent = '☀️ Light Mode';
    }

    themeToggleBtn.addEventListener('click', () => {
        document.body.classList.toggle('dark-mode');
        const isDark = document.body.classList.contains('dark-mode');
        localStorage.setItem('dashboard_theme', isDark ? 'dark' : 'light');
        themeToggleBtn.textContent = isDark ? '☀️ Light Mode' : '🌙 Dark Mode';
    });

    // --- 2. CLOCK, DATE & CUSTOM GREETING ---
    const timeDisplay = document.getElementById('timeDisplay');
    const dateDisplay = document.getElementById('dateDisplay');
    const greetingText = document.getElementById('greetingText');
    const userNameInput = document.getElementById('userNameInput');
    const saveNameBtn = document.getElementById('saveNameBtn');

    let userName = localStorage.getItem('dashboard_username') || '';
    userNameInput.value = userName;

    function updateClockAndGreeting() {
        const now = new Date();
        
        // Format Waktu (HH:MM:SS)
        const hours = String(now.getHours()).padStart(2, '0');
        const minutes = String(now.getMinutes()).padStart(2, '0');
        const seconds = String(now.getSeconds()).padStart(2, '0');
        timeDisplay.textContent = `${hours}:${minutes}:${seconds}`;

        // Format Tanggal (Tuesday, January 27, 2026)
        const dateOptions = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
        dateDisplay.textContent = now.toLocaleDateString('en-US', dateOptions);

        // Greeting berdasarkan jam
        const currentHour = now.getHours();
        let greeting = 'Good Evening';
        if (currentHour >= 5 && currentHour < 12) {
            greeting = 'Good Morning';
        } else if (currentHour >= 12 && currentHour < 18) {
            greeting = 'Good Afternoon';
        }

        greetingText.textContent = userName ? `${greeting}, ${userName}` : greeting;
    }

    saveNameBtn.addEventListener('click', () => {
        userName = userNameInput.value.trim();
        localStorage.setItem('dashboard_username', userName);
        updateClockAndGreeting();
    });

    setInterval(updateClockAndGreeting, 1000);
    updateClockAndGreeting();

    // --- 3. FOCUS TIMER (POMODORO) ---
    const timerDisplay = document.getElementById('timerDisplay');
    const customMinutesInput = document.getElementById('customMinutesInput');
    const setTimerBtn = document.getElementById('setTimerBtn');
    const startTimerBtn = document.getElementById('startTimerBtn');
    const stopTimerBtn = document.getElementById('stopTimerBtn');
    const resetTimerBtn = document.getElementById('resetTimerBtn');

    let defaultMinutes = parseInt(localStorage.getItem('dashboard_pomodoro_min')) || 25;
    customMinutesInput.value = defaultMinutes;
    let timeLeft = defaultMinutes * 60;
    let timerInterval = null;

    function renderTimer() {
        const mins = String(Math.floor(timeLeft / 60)).padStart(2, '0');
        const secs = String(timeLeft % 60).padStart(2, '0');
        timerDisplay.textContent = `${mins}:${secs}`;
    }

    setTimerBtn.addEventListener('click', () => {
        const val = parseInt(customMinutesInput.value);
        if (val && val > 0 && val <= 180) {
            clearInterval(timerInterval);
            timerInterval = null;
            defaultMinutes = val;
            localStorage.setItem('dashboard_pomodoro_min', defaultMinutes);
            timeLeft = defaultMinutes * 60;
            renderTimer();
        }
    });

    startTimerBtn.addEventListener('click', () => {
        if (timerInterval) return;
        timerInterval = setInterval(() => {
            if (timeLeft > 0) {
                timeLeft--;
                renderTimer();
            } else {
                clearInterval(timerInterval);
                timerInterval = null;
                alert('Focus session complete! Take a break.');
            }
        }, 1000);
    });

    stopTimerBtn.addEventListener('click', () => {
        clearInterval(timerInterval);
        timerInterval = null;
    });

    resetTimerBtn.addEventListener('click', () => {
        clearInterval(timerInterval);
        timerInterval = null;
        timeLeft = defaultMinutes * 60;
        renderTimer();
    });

    renderTimer();

    // --- 4. TO-DO LIST (CRUD, LOCAL STORAGE, PREVENT DUPLICATE, SORT) ---
    const taskForm = document.getElementById('taskForm');
    const taskInput = document.getElementById('taskInput');
    const taskList = document.getElementById('taskList');
    const taskErrorMsg = document.getElementById('taskErrorMsg');
    const sortTasksBtn = document.getElementById('sortTasksBtn');

    let tasks = JSON.parse(localStorage.getItem('dashboard_tasks')) || [];
    let sortAsc = true;

    function saveTasks() {
        localStorage.setItem('dashboard_tasks', JSON.stringify(tasks));
    }

    function renderTasks() {
        taskList.innerHTML = '';
        tasks.forEach((task, index) => {
            const li = document.createElement('li');
            li.className = 'task-item';

            const leftDiv = document.createElement('div');
            leftDiv.className = 'task-left';

            const checkbox = document.createElement('input');
            checkbox.type = 'checkbox';
            checkbox.checked = task.completed;
            checkbox.addEventListener('change', () => {
                tasks[index].completed = checkbox.checked;
                saveTasks();
                renderTasks();
            });

            const span = document.createElement('span');
            span.className = `task-text ${task.completed ? 'completed' : ''}`;
            span.textContent = task.text;

            leftDiv.appendChild(checkbox);
            leftDiv.appendChild(span);

            const actionsDiv = document.createElement('div');
            actionsDiv.className = 'task-actions';

            const editBtn = document.createElement('button');
            editBtn.className = 'btn btn-edit';
            editBtn.textContent = 'Edit';
            editBtn.addEventListener('click', () => {
                const newText = prompt('Edit task:', task.text);
                if (newText !== null && newText.trim() !== '') {
                    const trimmed = newText.trim();
                    const isDuplicate = tasks.some((t, i) => i !== index && t.text.toLowerCase() === trimmed.toLowerCase());
                    if (isDuplicate) {
                        alert('Task already exists!');
                        return;
                    }
                    tasks[index].text = trimmed;
                    saveTasks();
                    renderTasks();
                }
            });

            const deleteBtn = document.createElement('button');
            deleteBtn.className = 'btn btn-delete';
            deleteBtn.textContent = 'Delete';
            deleteBtn.addEventListener('click', () => {
                tasks.splice(index, 1);
                saveTasks();
                renderTasks();
            });

            actionsDiv.appendChild(editBtn);
            actionsDiv.appendChild(deleteBtn);

            li.appendChild(leftDiv);
            li.appendChild(actionsDiv);
            taskList.appendChild(li);
        });
    }

    taskForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const text = taskInput.value.trim();
        if (!text) return;

        // Prevent duplicate tasks
        const isDuplicate = tasks.some(t => t.text.toLowerCase() === text.toLowerCase());
        if (isDuplicate) {
            taskErrorMsg.classList.remove('hidden');
            return;
        }

        taskErrorMsg.classList.add('hidden');
        tasks.push({ text, completed: false });
        saveTasks();
        renderTasks();
        taskInput.value = '';
    });

    taskInput.addEventListener('input', () => {
        taskErrorMsg.classList.add('hidden');
    });

    sortTasksBtn.addEventListener('click', () => {
        tasks.sort((a, b) => {
            if (a.completed !== b.completed) {
                return a.completed ? 1 : -1;
            }
            return sortAsc ? a.text.localeCompare(b.text) : b.text.localeCompare(a.text);
        });
        sortAsc = !sortAsc;
        saveTasks();
        renderTasks();
    });

    renderTasks();

    // --- 5. QUICK LINKS ---
    const linkForm = document.getElementById('linkForm');
    const linkNameInput = document.getElementById('linkNameInput');
    const linkUrlInput = document.getElementById('linkUrlInput');
    const linksContainer = document.getElementById('linksContainer');

    let links = JSON.parse(localStorage.getItem('dashboard_links')) || [
        { name: 'Google', url: 'https://www.google.com' },
        { name: 'Gmail', url: 'https://mail.google.com' },
        { name: 'Calendar', url: 'https://calendar.google.com' }
    ];

    function saveLinks() {
        localStorage.setItem('dashboard_links', JSON.stringify(links));
    }

    function renderLinks() {
        linksContainer.innerHTML = '';
        links.forEach((link, index) => {
            const a = document.createElement('a');
            a.className = 'link-pill';
            a.href = link.url;
            a.target = '_blank';
            a.rel = 'noopener noreferrer';
            a.textContent = link.name;

            const removeBtn = document.createElement('button');
            removeBtn.className = 'link-remove';
            removeBtn.textContent = '×';
            removeBtn.title = 'Remove link';
            removeBtn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                links.splice(index, 1);
                saveLinks();
                renderLinks();
            });

            a.appendChild(removeBtn);
            linksContainer.appendChild(a);
        });
    }

    linkForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = linkNameInput.value.trim();
        let url = linkUrlInput.value.trim();
        if (!name || !url) return;

        if (!/^https?:\/\//i.test(url)) {
            url = 'https://' + url;
        }

        links.push({ name, url });
        saveLinks();
        renderLinks();
        linkNameInput.value = '';
        linkUrlInput.value = '';
    });

    renderLinks();
});
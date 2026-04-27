      // --- DATA PERSISTENCE ---
        let schedule = JSON.parse(localStorage.getItem('zen_planner_v1')) || {
            "Mon": [], "Tue": [], "Wed": [], "Thu": [], "Fri": [], "Sat": [], "Sun": []
        };
        let studentName = localStorage.getItem('zen_name') || "Scholar";

        // --- NAVIGATION ---
        function showPage(pageId, navEl) {
            // Remove active classes
            document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
            document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
            
            // Add active classes
            document.getElementById(pageId).classList.add('active');
            navEl.classList.add('active');

            // Refresh specific page data
            if(pageId === 'planner') renderBoard();
            if(pageId === 'dashboard') updateDashboard();
        }

        // --- PLANNER LOGIC ---
        function renderBoard() {
            const container = document.getElementById('board-container');
            container.innerHTML = Object.keys(schedule).map(day => `
                <div class="day-col">
                    <div class="day-name">${day}</div>
                    <div id="list-${day}">
                        ${schedule[day].map((task, idx) => `
                            <div class="task-card">
                                ${task}
                                <button class="delete-task" onclick="deleteTask('${day}', ${idx})">×</button>
                            </div>
                        `).join('')}
                    </div>
                </div>
            `).join('');
        }

        function addPlannerTask() {
            const input = document.getElementById('planner-input');
            const day = document.getElementById('planner-day').value;
            
            if(!input.value.trim()) return;
            
            schedule[day].push(input.value.trim());
            saveData();
            input.value = "";
            renderBoard();
        }

        function deleteTask(day, idx) {
            schedule[day].splice(idx, 1);
            saveData();
            renderBoard();
        }

        function saveData() {
            localStorage.setItem('zen_planner_v1', JSON.stringify(schedule));
        }

        // --- DASHBOARD LOGIC ---
        function updateDashboard() {
            const today = new Intl.DateTimeFormat('en-US', { weekday: 'short' }).format(new Date());
            const todayTasks = schedule[today] || [];
            const container = document.getElementById('today-tasks-container');
            
            // Stats
            document.getElementById('dashboard-welcome').innerText = `Welcome back, ${studentName}. Planning is half the victory.`;
            document.getElementById('total-tasks-stat').innerText = Object.values(schedule).flat().length;
            document.getElementById('today-tasks-stat').innerText = todayTasks.length;

            if(todayTasks.length === 0) {
                container.innerHTML = `<p style="color: var(--text-muted); font-style: italic;">No tasks scheduled for today. Take it easy!</p>`;
            } else {
                container.innerHTML = todayTasks.map(t => `
                    <div style="padding: 15px; border-bottom: 1px solid var(--border); display: flex; align-items: center; gap: 12px; transition: 0.2s;">
                        <input type="checkbox" style="width: 18px; height: 18px; cursor: pointer;">
                        <span style="font-weight: 500;">${t}</span>
                    </div>
                `).join('');
            }
        }

        // --- TIMER LOGIC ---
        let timeLeft = 1500;
        let timerId = null;
        let isRunning = false;

        function updateTimerUI() {
            const mins = Math.floor(timeLeft / 60);
            const secs = timeLeft % 60;
            document.getElementById('timer-val').innerText = `${mins}:${secs < 10 ? '0'+secs : secs}`;
        }

        function setTimer(mins) {
            clearInterval(timerId);
            timeLeft = mins * 60;
            isRunning = false;
            document.getElementById('start-btn').innerText = "Start Session";
            document.getElementById('timer-status').innerText = "Ready to Begin";
            updateTimerUI();
        }

        function toggleTimer() {
            const btn = document.getElementById('start-btn');
            if(isRunning) {
                clearInterval(timerId);
                btn.innerText = "Resume Session";
                document.getElementById('timer-status').innerText = "Session Paused";
            } else {
                document.getElementById('timer-status').innerText = "Flow Active ⚡";
                timerId = setInterval(() => {
                    timeLeft--;
                    updateTimerUI();
                    if(timeLeft <= 0) {
                        clearInterval(timerId);
                        alert("Session Complete! Take a well-deserved break.");
                        resetTimer();
                    }
                }, 1000);
                btn.innerText = "Pause Session";
            }
            isRunning = !isRunning;
        }

        function resetTimer() {
            setTimer(25);
        }

        // --- SETTINGS LOGIC ---
        function saveSettings() {
            const name = document.getElementById('setting-name').value;
            if(name.trim()) {
                studentName = name.trim();
                localStorage.setItem('zen_name', studentName);
                alert("Settings saved!");
            }
        }

        function clearAllData() {
            if(confirm("Are you sure you want to delete all scheduled tasks?")) {
                localStorage.removeItem('zen_planner_v1');
                schedule = { "Mon": [], "Tue": [], "Wed": [], "Thu": [], "Fri": [], "Sat": [], "Sun": [] };
                renderBoard();
                alert("Data cleared.");
            }
        }

        // --- INIT ---
        window.onload = () => {
            document.getElementById('setting-name').value = studentName;
            updateDashboard();
            renderBoard();
        };
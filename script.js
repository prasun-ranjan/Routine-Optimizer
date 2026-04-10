
// ============ MAIN CODE ============
let subjects = [];
let timeChart = null;

// Initialize
document.addEventListener('DOMContentLoaded', function () {
    loadSubjects();
    setupEventListeners();
    updateTimeDisplay();
});

// Setup event listeners
function setupEventListeners() {
    // Add subject button
    document.getElementById('addSubjectBtn').addEventListener('click', addSubject);

    // Generate routine button
    document.getElementById('generateBtn').addEventListener('click', generateRoutine);

    // Time slider
    document.getElementById('dailyTime').addEventListener('input', updateTimeDisplay);

    // Difficulty buttons
    document.querySelectorAll('.diff-btn').forEach(btn => {
        btn.addEventListener('click', function () {
            document.querySelectorAll('.diff-btn').forEach(b => b.classList.remove('active'));
            this.classList.add('active');
        });
    });
}

// Add subject function
function addSubject() {
    const name = document.getElementById('subjectName').value.trim();
    const difficulty = document.querySelector('.diff-btn.active').dataset.level;

    if (!name) {
        alert('Please enter a subject name');
        return;
    }

    const subject = {
        id: Date.now(),
        name: name,
        difficulty: parseInt(difficulty),
        dailyTime: 0,
        totalTime: 0
    };

    subjects.push(subject);
    saveSubjects();
    renderSubjects();
    showMessage(`Added "${name}" successfully!`, 'success');

    // Clear input
    document.getElementById('subjectName').value = '';
}

// Render subjects list
function renderSubjects() {
    const container = document.getElementById('subjectList');

    if (subjects.length === 0) {
        container.innerHTML = `
                    <div style="text-align: center; padding: 20px; color: #666;">
                        <i class="fas fa-book" style="font-size: 40px; opacity: 0.5;"></i>
                        <p>No subjects added yet</p>
                    </div>
                `;
        return;
    }

    container.innerHTML = '';
    subjects.forEach((subject, index) => {
        const diffText = ['Easy', 'Medium', 'Hard', 'Expert'][subject.difficulty - 1];
        const diffColors = ['#10b981', '#f59e0b', '#ef4444', '#7c3aed'];

        const div = document.createElement('div');
        div.className = 'subject-item';
        div.innerHTML = `
                    <div class="subject-info">
                        <h3>${subject.name}</h3>
                        <div class="subject-meta">
                            <span style="color: ${diffColors[subject.difficulty - 1]}; font-weight: bold;">
                                ${diffText}
                            </span>
                            <span>Daily: ${subject.dailyTime} min</span>
                        </div>
                    </div>
                    <div class="delete-btn" onclick="deleteSubject(${index})">
                        <i class="fas fa-trash"></i>
                    </div>
                `;
        container.appendChild(div);
    });
}

// Delete subject
function deleteSubject(index) {
    if (confirm(`Delete "${subjects[index].name}"?`)) {
        subjects.splice(index, 1);
        saveSubjects();
        renderSubjects();
        showMessage('Subject deleted', 'info');
    }
}

// Generate routine
function generateRoutine() {
    if (subjects.length === 0) {
        showMessage('Please add at least one subject', 'error');
        return;
    }

    const dailyHours = parseInt(document.getElementById('dailyTime').value);
    const daysLeft = parseInt(document.getElementById('daysLeft').value);
    const studyMode = document.getElementById('studyMode').value;

    if (dailyHours <= 0 || daysLeft <= 0) {
        showMessage('Please enter valid values', 'error');
        return;
    }

    const dailyMinutes = dailyHours * 60;

    // Calculate weights based on difficulty and study mode
    let weights = subjects.map(subject => {
        let weight = subject.difficulty * 100;

        // Adjust based on study mode
        if (studyMode === 'intensive') weight *= 1.5;
        else if (studyMode === 'relaxed') weight *= 0.7;

        return weight;
    });

    const totalWeight = weights.reduce((a, b) => a + b, 0);

    // Calculate time for each subject
    subjects.forEach((subject, index) => {
        const time = Math.round((weights[index] / totalWeight) * dailyMinutes);
        subject.dailyTime = time;
        subject.totalTime = time * daysLeft;
    });

    // Save and update
    saveSubjects();
    renderRoutine(daysLeft);
    updateChart();
    showMessage('Routine generated successfully!', 'success');
}

// Render routine
function renderRoutine(daysLeft) {
    const container = document.getElementById('routineOutput');

    if (subjects.length === 0) {
        container.innerHTML = '<p style="text-align: center;">No subjects added</p>';
        return;
    }

    let html = '';

    // For each subject
    subjects.forEach(subject => {
        const totalHours = Math.round(subject.totalTime / 60);

        html += `
                    <div class="session">
                        <h3 style="margin-bottom: 10px;">${subject.name}</h3>
                        <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px;">
                            <div style="text-align: center;">
                                <div style="font-size: 24px; color: #6a11cb;">${subject.dailyTime}</div>
                                <small>Minutes/day</small>
                            </div>
                            <div style="text-align: center;">
                                <div style="font-size: 24px; color: #2575fc;">${totalHours}</div>
                                <small>Total hours</small>
                            </div>
                            <div style="text-align: center;">
                                <div style="font-size: 24px; color: #00b894;">${daysLeft}</div>
                                <small>Days</small>
                            </div>
                        </div>
                    </div>
                `;
    });

    // Add daily schedule example
    html += `
                <div style="margin-top: 20px; padding: 15px; background: #f0f7ff; border-radius: 10px;">
                    <h3><i class="fas fa-calendar-day"></i> Sample Daily Schedule</h3>
                    <p>Based on ${document.getElementById('dailyTime').value} hours study time</p>
            `;

    let time = 9 * 60; // Start at 9:00 AM
    subjects.forEach((subject, index) => {
        const start = formatTime(time);
        time += subject.dailyTime;
        const end = formatTime(time);

        html += `
                    <div style="padding: 8px; margin: 5px 0; background: white; border-radius: 5px;">
                        ${start} - ${end}: ${subject.name} (${subject.dailyTime} min)
                    </div>
                `;

        // Add break after every 2 subjects
        if ((index + 1) % 2 === 0 && index !== subjects.length - 1) {
            html += `
                        <div style="padding: 8px; margin: 5px 0; background: #e8ffe8; border-radius: 5px; color: #00b894;">
                            ${formatTime(time)} - ${formatTime(time + 10)}: ☕ Break (10 min)
                        </div>
                    `;
            time += 10;
        }
    });

    html += '</div>';
    container.innerHTML = html;
}

// Update chart
function updateChart() {
    const ctx = document.getElementById('timeChart').getContext('2d');

    if (timeChart) {
        timeChart.destroy();
    }

    if (subjects.length === 0) {
        ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
        ctx.fillStyle = '#666';
        ctx.textAlign = 'center';
        ctx.fillText('Add subjects to see chart', ctx.canvas.width / 2, ctx.canvas.height / 2);
        return;
    }

    timeChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: subjects.map(s => s.name),
            datasets: [{
                data: subjects.map(s => s.dailyTime),
                backgroundColor: [
                    '#6a11cb', '#2575fc', '#00b894', '#fd9644', '#fc5c65',
                    '#26de81', '#fed330', '#45aaf2', '#a55eea', '#ff7b9c'
                ],
                borderWidth: 2,
                borderColor: 'white'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'right',
                    labels: {
                        padding: 20,
                        font: {
                            size: 14
                        }
                    }
                },
                tooltip: {
                    callbacks: {
                        label: function (context) {
                            const total = context.dataset.data.reduce((a, b) => a + b, 0);
                            const percentage = Math.round((context.raw / total) * 100);
                            return `${context.label}: ${context.raw} min (${percentage}%)`;
                        }
                    }
                }
            },
            animation: {
                animateScale: true,
                animateRotate: true
            }
        }
    });
}

// Utility functions
function updateTimeDisplay() {
    const hours = document.getElementById('dailyTime').value;
    document.getElementById('timeValue').textContent = `${hours} hours per day`;
}

function formatTime(minutes) {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    const ampm = hours >= 12 ? 'PM' : 'AM';
    const displayHours = hours % 12 || 12;
    return `${displayHours}:${mins.toString().padStart(2, '0')} ${ampm}`;
}

function showMessage(message, type) {
    // Create toast
    const toast = document.createElement('div');
    toast.style.cssText = `
                position: fixed;
                top: 20px;
                right: 20px;
                padding: 15px 20px;
                background: ${type === 'success' ? '#00b894' : type === 'error' ? '#fc5c65' : '#45aaf2'};
                color: white;
                border-radius: 8px;
                box-shadow: 0 5px 15px rgba(0,0,0,0.2);
                z-index: 1000;
                animation: slideIn 0.3s ease-out;
            `;
    toast.innerHTML = `
                <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
                ${message}
            `;

    document.body.appendChild(toast);

    // Add animation style if not exists
    if (!document.getElementById('toastStyle')) {
        const style = document.createElement('style');
        style.id = 'toastStyle';
        style.textContent = `
                    @keyframes slideIn {
                        from { transform: translateX(100%); opacity: 0; }
                        to { transform: translateX(0); opacity: 1; }
                    }
                    @keyframes slideOut {
                        from { transform: translateX(0); opacity: 1; }
                        to { transform: translateX(100%); opacity: 0; }
                    }
                `;
        document.head.appendChild(style);
    }

    // Remove after 3 seconds
    setTimeout(() => {
        toast.style.animation = 'slideOut 0.3s ease-out';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// LocalStorage functions
function saveSubjects() {
    localStorage.setItem('studySubjects', JSON.stringify(subjects));
}

function loadSubjects() {
    const saved = localStorage.getItem('studySubjects');
    if (saved) {
        subjects = JSON.parse(saved);
        renderSubjects();
    }
}

// Export function
function exportData() {
    if (subjects.length === 0) {
        showMessage('No data to export', 'error');
        return;
    }

    const data = {
        subjects: subjects,
        generated: new Date().toISOString(),
        dailyTime: document.getElementById('dailyTime').value,
        daysLeft: document.getElementById('daysLeft').value
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `study_routine_${new Date().toLocaleDateString()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);

    showMessage('Data exported successfully!', 'success');
}

// Add export button dynamically
function addExportButton() {
    const header = document.querySelector('header');
    const exportBtn = document.createElement('button');
    exportBtn.innerHTML = '<i class="fas fa-download"></i> Export Data';
    exportBtn.style.cssText = `
                background: #00b894;
                color: white;
                border: none;
                padding: 10px 20px;
                border-radius: 5px;
                cursor: pointer;
                margin-top: 10px;
                display: inline-block;
            `;
    exportBtn.onclick = exportData;
    header.appendChild(exportBtn);
}

// Initialize export button
addExportButton();
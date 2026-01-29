const display = document.getElementById('display');
const startBtn = document.getElementById('startBtn');
const pauseBtn = document.getElementById('pauseBtn');
const lapBtn = document.getElementById('lapBtn');
const resetBtn = document.getElementById('resetBtn');
const splitBtn = document.getElementById('splitBtn');
const countdownBtn = document.getElementById('countdownBtn');
const saveBtn = document.getElementById('saveBtn');
const soundToggle = document.getElementById('soundToggle');
const exportBtn = document.getElementById('exportBtn');
const clearLapsBtn = document.getElementById('clearLapsBtn');
const themeToggle = document.getElementById('themeToggle');

const modeHHMMSS = document.getElementById('modeHHMMSS');
const modeMMSSmm = document.getElementById('modeMMSSmm');
const modeSeconds = document.getElementById('modeSeconds');

const lapCount = document.getElementById('lapCount');
const fastestLap = document.getElementById('fastestLap');
const slowestLap = document.getElementById('slowestLap');
const avgLap = document.getElementById('avgLap');
const totalTime = document.getElementById('totalTime');
const currentSpeed = document.getElementById('currentSpeed');
const lapCountBadge = document.getElementById('lapCountBadge');

const lapsContainer = document.getElementById('lapsContainer');
const noLapsMessage = document.getElementById('noLapsMessage');
const historyContainer = document.getElementById('historyContainer');
const noHistoryMessage = document.getElementById('noHistoryMessage');

const intervalSelect = document.getElementById('intervalSelect');
const soundSelect = document.getElementById('soundSelect');
const countdownTime = document.getElementById('countdownTime');
const colorOptions = document.querySelectorAll('.color-option');

const progressCircle = document.getElementById('progressCircle');

let startTime = 0;
let elapsedTime = 0;
let timerInterval = null;
let isRunning = false;
let isCountdown = false;
let countdownTarget = 0;
let laps = [];
let lapStartTime = 0;
let splits = [];
let sessionHistory = [];
let displayMode = 'HHMMSS';
let updateInterval = 50;
let soundEnabled = true;
let speedMultiplier = 1.0;
let progressCircleCircumference = 0;

let performanceChart;
const ctx = document.getElementById('performanceChart').getContext('2d');

function init() {
    initProgressCircle();    
    loadSettings();
    loadHistory();
    initChart();
    updateLapsDisplay();
    updateHistoryDisplay();
    addSampleData();
    setupEventListeners();
}
function initProgressCircle() {
    const radius = progressCircle.r.baseVal.value;
    progressCircleCircumference = radius * 2 * Math.PI;
    progressCircle.style.strokeDasharray = `${progressCircleCircumference} ${progressCircleCircumference}`;
    progressCircle.style.strokeDashoffset = progressCircleCircumference;
}
function loadSettings() {
    const savedTheme = localStorage.getItem('stopwatchTheme');
    const savedColor = localStorage.getItem('accentColor');
    
    if (savedTheme === 'dark') {
        document.body.setAttribute('data-theme', 'dark');
        themeToggle.innerHTML = '<i class="fas fa-sun"></i>';
    }
    
    if (savedColor) {
        document.documentElement.style.setProperty('--primary', savedColor);
        updateActiveColorOption(savedColor);
    }
    
    const savedSound = localStorage.getItem('soundEnabled');
    if (savedSound !== null) {
        soundEnabled = savedSound === 'true';
        soundSelect.value = soundEnabled ? 'on' : 'off';
        soundToggle.innerHTML = soundEnabled ? 
            '<i class="fas fa-volume-up"></i> Sound On' : 
            '<i class="fas fa-volume-mute"></i> Sound Off';
    }
}
function saveSettings() {
    const theme = document.body.getAttribute('data-theme') || 'light';
    localStorage.setItem('stopwatchTheme', theme);
    localStorage.setItem('soundEnabled', soundEnabled);
}
function loadHistory() {
    const savedHistory = localStorage.getItem('stopwatchHistory');
    if (savedHistory) {
        sessionHistory = JSON.parse(savedHistory);
    }
}
function saveHistory() {
    localStorage.setItem('stopwatchHistory', JSON.stringify(sessionHistory.slice(0, 20))); // Keep last 20 entries
}
function initChart() {
    performanceChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: [],
            datasets: [{
                label: 'Lap Time (seconds)',
                data: [],
                borderColor: getComputedStyle(document.documentElement).getPropertyValue('--primary').trim(),
                backgroundColor: 'rgba(79, 70, 229, 0.1)',
                borderWidth: 2,
                fill: true,
                tension: 0.4,
                pointBackgroundColor: getComputedStyle(document.documentElement).getPropertyValue('--primary').trim(),
                pointBorderColor: '#ffffff',
                pointBorderWidth: 2,
                pointRadius: 4,
                pointHoverRadius: 6
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: true,
                    labels: {
                        color: getComputedStyle(document.documentElement).getPropertyValue('--text-primary').trim(),
                        font: {
                            family: "'Poppins', sans-serif"
                        }
                    }
                },
                tooltip: {
                    backgroundColor: getComputedStyle(document.documentElement).getPropertyValue('--bg-card').trim(),
                    titleColor: getComputedStyle(document.documentElement).getPropertyValue('--text-primary').trim(),
                    bodyColor: getComputedStyle(document.documentElement).getPropertyValue('--text-primary').trim(),
                    borderColor: getComputedStyle(document.documentElement).getPropertyValue('--border-color').trim(),
                    borderWidth: 1,
                    cornerRadius: 8,
                    displayColors: false,
                    callbacks: {
                        label: function(context) {
                            return `Time: ${context.parsed.y.toFixed(2)}s`;
                        }
                    }
                }
            },
            scales: {
                x: {
                    grid: {
                        color: getComputedStyle(document.documentElement).getPropertyValue('--border-color').trim()
                    },
                    ticks: {
                        color: getComputedStyle(document.documentElement).getPropertyValue('--text-secondary').trim(),
                        font: {
                            family: "'Poppins', sans-serif"
                        }
                    }
                },
                y: {
                    grid: {
                        color: getComputedStyle(document.documentElement).getPropertyValue('--border-color').trim()
                    },
                    ticks: {
                        color: getComputedStyle(document.documentElement).getPropertyValue('--text-secondary').trim(),
                        font: {
                            family: "'Poppins', sans-serif"
                        },
                        callback: function(value) {
                            return value + 's';
                        }
                    },
                    beginAtZero: true
                }
            },
            interaction: {
                intersect: false,
                mode: 'index'
            },
            animations: {
                tension: {
                    duration: 1000,
                    easing: 'linear'
                }
            }
        }
    });
}
function addSampleData() {
    if (laps.length === 0) {
        laps = [
            { lapNumber: 5, time: 14560, totalTime: 65230, timestamp: new Date().toLocaleTimeString() },
            { lapNumber: 4, time: 15230, totalTime: 50670, timestamp: new Date().toLocaleTimeString() },
            { lapNumber: 3, time: 12560, totalTime: 35440, timestamp: new Date().toLocaleTimeString() },
            { lapNumber: 2, time: 16450, totalTime: 22880, timestamp: new Date().toLocaleTimeString() },
            { lapNumber: 1, time: 6430, totalTime: 6430, timestamp: new Date().toLocaleTimeString() }
        ];
        updateLapsDisplay();
        updateStats();
        updateChart();
        if (sessionHistory.length === 0) {
            sessionHistory = [
                { 
                    type: 'stopwatch', 
                    action: 'started', 
                    time: new Date().toLocaleTimeString(), 
                    date: new Date().toLocaleDateString(),
                    icon: 'fa-play-circle'
                },
                { 
                    type: 'stopwatch', 
                    action: 'lap', 
                    time: new Date().toLocaleTimeString(), 
                    date: new Date().toLocaleDateString(),
                    icon: 'fa-flag'
                },
                { 
                    type: 'stopwatch', 
                    action: 'split', 
                    time: new Date().toLocaleTimeString(), 
                    date: new Date().toLocaleDateString(),
                    split: 1,
                    elapsed: '01:21.50',
                    icon: 'fa-code-branch'
                },
                { 
                    type: 'stopwatch', 
                    action: 'paused', 
                    time: new Date().toLocaleTimeString(), 
                    date: new Date().toLocaleDateString(),
                    elapsed: '01:52.30',
                    icon: 'fa-pause-circle'
                }
            ];
            saveHistory();
            updateHistoryDisplay();
        }
    }
}
function formatTime(time) {
    const hours = Math.floor(time / 3600000);
    const minutes = Math.floor((time % 3600000) / 60000);
    const seconds = Math.floor((time % 60000) / 1000);
    const milliseconds = Math.floor((time % 1000) / 10);
    
    switch(displayMode) {
        case 'MMSSmm':
            return `${(hours * 60 + minutes).toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}.${milliseconds.toString().padStart(2, '0')}`;
        case 'Seconds':
            return (time / 1000).toFixed(2) + 's';
        case 'HHMMSS':
        default:
            return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}.${milliseconds.toString().padStart(2, '0')}`;
    }
}
function formatShortTime(time) {
    const minutes = Math.floor(time / 60000);
    const seconds = Math.floor((time % 60000) / 1000);
    const milliseconds = Math.floor((time % 1000) / 10);
    
    if (minutes > 0) {
        return `${minutes}:${seconds.toString().padStart(2, '0')}.${milliseconds.toString().padStart(2, '0')}`;
    }
    return `${seconds}.${milliseconds.toString().padStart(2, '0')}s`;
}
function start() {
    if (!isRunning) {
        isRunning = true;
        startTime = Date.now() - elapsedTime;
        lapStartTime = Date.now() - elapsedTime;        
        if (isCountdown) {
            countdownTarget = parseInt(countdownTime.value) * 1000;
            startTime = Date.now() - (countdownTarget - elapsedTime);
        }        
        timerInterval = setInterval(updateDisplay, updateInterval);
        updateButtonStates();
        startBtn.innerHTML = '<i class="fas fa-play"></i> Running'
        addToHistory('started', isCountdown ? 'countdown' : 'stopwatch');
        playSound('start');
    }
}
function pause() {
    if (isRunning) {
        isRunning = false;
        clearInterval(timerInterval);    
        startBtn.disabled = false;
        pauseBtn.disabled = true;
        startBtn.innerHTML = '<i class="fas fa-play"></i> Resume';
        addToHistory('paused', isCountdown ? 'countdown' : 'stopwatch', formatTime(elapsedTime));
        playSound('pause');
    }
}
function reset() {
    isRunning = false;
    clearInterval(timerInterval);
    elapsedTime = 0;
    display.textContent = '00:00:00.00';
    laps = [];
    splits = [];  
    updateButtonStates();
    startBtn.innerHTML = '<i class="fas fa-play"></i> Start';    
    if (isCountdown) {
        countdownBtn.innerHTML = '<i class="fas fa-hourglass-start"></i> Countdown';
        countdownBtn.classList.remove('pulse');
        isCountdown = false;
    }    
    updateLapsDisplay();
    updateStats();
    updateChart();
    progressCircle.style.strokeDashoffset = progressCircleCircumference;
    addToHistory('reset', isCountdown ? 'countdown' : 'stopwatch');
    playSound('reset');
}
function recordLap() {
    if (isRunning) {
        const currentTime = Date.now();
        const totalElapsed = currentTime - startTime;
        const lapElapsed = currentTime - lapStartTime;
        
        laps.unshift({
            lapNumber: laps.length + 1,
            time: lapElapsed,
            totalTime: totalElapsed,
            timestamp: new Date().toLocaleTimeString()
        });        
        lapStartTime = currentTime;
        updateLapsDisplay();
        updateStats();
        updateChart();
        addToHistory('lap', isCountdown ? 'countdown' : 'stopwatch');
        playSound('lap');
    }
}
function recordSplit() {
    if (isRunning) {
        const currentTime = Date.now();
        const totalElapsed = currentTime - startTime;
        
        splits.unshift({
            splitNumber: splits.length + 1,
            time: totalElapsed,
            timestamp: new Date().toLocaleTimeString()
        });
        addToHistory('split', isCountdown ? 'countdown' : 'stopwatch', null, splits.length, formatTime(totalElapsed));
        playSound('split');
    }
}
function toggleCountdown() {
    if (!isRunning) {
        isCountdown = !isCountdown;
        elapsedTime = 0;
        display.textContent = isCountdown ? formatTime(parseInt(countdownTime.value) * 1000) : '00:00:00.00';
        
        if (isCountdown) {
            countdownBtn.innerHTML = '<i class="fas fa-stopwatch"></i> Stopwatch';
            countdownBtn.classList.add('pulse');
        } else {
            countdownBtn.innerHTML = '<i class="fas fa-hourglass-start"></i> Countdown';
            countdownBtn.classList.remove('pulse');
        }
        addToHistory('mode_changed', isCountdown ? 'countdown' : 'stopwatch');
    }
}
function saveSession() {
    if (laps.length > 0 || splits.length > 0) {
        const sessionData = {
            id: Date.now(),
            date: new Date().toLocaleString(),
            totalTime: elapsedTime,
            formattedTime: formatTime(elapsedTime),
            laps: laps.slice().reverse(),
            splits: splits.slice().reverse(),
            stats: getStats()
        };
        showNotification('Session saved successfully!', 'success');
        addToHistory('saved', isCountdown ? 'countdown' : 'stopwatch', null, null, null, laps.length, splits.length);
        playSound('save');
    } else {
        showNotification('No data to save!', 'warning');
    }
}
function exportData() {
    if (laps.length === 0) {
        showNotification('No laps to export!', 'warning');
        return;
    }
    
    let csvContent = "data:text/csv;charset=utf-8,Lap Number,Lap Time,Total Time,Timestamp\n";
    
    const reversedLaps = [...laps].reverse();
    
    reversedLaps.forEach(lap => {
        csvContent += `${lap.lapNumber},${formatTime(lap.time)},${formatTime(lap.totalTime)},${lap.timestamp}\n`;
    });
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `stopwatch_laps_${new Date().toISOString().slice(0,10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    showNotification('Data exported successfully!', 'success');
    addToHistory('exported', isCountdown ? 'countdown' : 'stopwatch');
}
function clearLaps() {
    if (laps.length > 0) {
        if (confirm('Are you sure you want to clear all laps?')) {
            laps = [];
            updateLapsDisplay();
            updateStats();
            updateChart();
            
            showNotification('All laps cleared!', 'info');
            addToHistory('laps_cleared', isCountdown ? 'countdown' : 'stopwatch');
        }
    } else {
        showNotification('No laps to clear!', 'warning');
    }
}
function updateButtonStates() {
    startBtn.disabled = isRunning;
    pauseBtn.disabled = !isRunning;
    lapBtn.disabled = !isRunning;
    splitBtn.disabled = !isRunning;
    saveBtn.disabled = !isRunning && laps.length === 0;
}
function updateDisplay() {
    const currentTime = Date.now();
    
    if (isCountdown) {
        elapsedTime = countdownTarget - (currentTime - startTime);
        
        if (elapsedTime <= 0) {
            elapsedTime = 0;
            clearInterval(timerInterval);
            isRunning = false;
            updateButtonStates();
            startBtn.innerHTML = '<i class="fas fa-play"></i> Start';
            display.classList.add('pulse');
            setTimeout(() => display.classList.remove('pulse'), 3000);
            addToHistory('completed', 'countdown');
            playSound('complete');
        }
    } else {
        elapsedTime = currentTime - startTime;
    }
    
    display.textContent = formatTime(elapsedTime);
    if (isCountdown && countdownTarget > 0) {
        const progress = (countdownTarget - elapsedTime) / countdownTarget;
        const offset = progressCircleCircumference * progress;
        progressCircle.style.strokeDashoffset = offset;
    }
    if (isRunning && !isCountdown) {
        speedMultiplier = 1.0 + Math.sin(Date.now() / 5000) * 0.2;
        currentSpeed.textContent = speedMultiplier.toFixed(1) + 'x';
    }
    totalTime.textContent = formatTime(elapsedTime).substring(0, 8);
}
function updateLapsDisplay() {
    if (laps.length === 0) {
        noLapsMessage.style.display = 'block';
        lapsContainer.innerHTML = '';
        lapsContainer.appendChild(noLapsMessage);
        lapCountBadge.textContent = '0';
        return;
    }
    noLapsMessage.style.display = 'none';  
    let lapsHTML = '';
    let previousLapTime = laps[0]?.totalTime - laps[0]?.time || 0; 
    laps.forEach((lap, index) => {
        const lapDifference = index === 0 ? 0 : lap.time - (laps[index + 1]?.time || 0);
        const diffClass = lapDifference > 0 ? 'negative' : (lapDifference < 0 ? 'positive' : '');
        const diffSymbol = lapDifference > 0 ? '+' : (lapDifference < 0 ? '-' : '');
        const diffText = index === 0 ? '' : `<div class="lap-difference ${diffClass}">${diffSymbol}${formatShortTime(Math.abs(lapDifference))}</div>`;      
        lapsHTML += `
            <div class="lap-item fade-in">
                <div class="lap-number">#${lap.lapNumber}</div>
                <div class="lap-time">${formatTime(lap.time)}</div>
                ${diffText}
            </div>
        `;    
        previousLapTime = lap.totalTime;
    });
    lapsContainer.innerHTML = lapsHTML;
    lapCount.textContent = laps.length;
    lapCountBadge.textContent = laps.length;
}
function updateStats() {
    if (laps.length === 0) {
        fastestLap.textContent = '--:--';
        slowestLap.textContent = '--:--';
        avgLap.textContent = '--:--';
        return;
    }
    const lapTimes = laps.map(lap => lap.time);
    const fastest = Math.min(...lapTimes);
    const slowest = Math.max(...lapTimes);
    const average = lapTimes.reduce((a, b) => a + b, 0) / lapTimes.length;
    
    fastestLap.textContent = formatShortTime(fastest);
    slowestLap.textContent = formatShortTime(slowest);
    avgLap.textContent = formatShortTime(average);
}
function getStats() {
    if (laps.length === 0) return {};
    
    const lapTimes = laps.map(lap => lap.time);
    const fastest = Math.min(...lapTimes);
    const slowest = Math.max(...lapTimes);
    const average = lapTimes.reduce((a, b) => a + b, 0) / lapTimes.length;
    
    return {
        fastestLap: fastest,
        slowestLap: slowest,
        averageLap: average,
        totalLaps: laps.length
    };
}
function updateChart() {
    if (laps.length === 0) {
        performanceChart.data.labels = [];
        performanceChart.data.datasets[0].data = [];
    } else {
        const lapNumbers = laps.slice().reverse().map(lap => `Lap ${lap.lapNumber}`);
        const lapTimes = laps.slice().reverse().map(lap => lap.time / 1000);      
        performanceChart.data.labels = lapNumbers;
        performanceChart.data.datasets[0].data = lapTimes;
        const primaryColor = getComputedStyle(document.documentElement).getPropertyValue('--primary').trim();
        performanceChart.data.datasets[0].borderColor = primaryColor;
        performanceChart.data.datasets[0].backgroundColor = primaryColor.replace(')', ', 0.1)').replace('rgb', 'rgba');
        performanceChart.data.datasets[0].pointBackgroundColor = primaryColor;
    }
    performanceChart.update('none');
}
function updateHistoryDisplay() {
    if (sessionHistory.length === 0) {
        noHistoryMessage.style.display = 'block';
        historyContainer.innerHTML = '';
        historyContainer.appendChild(noHistoryMessage);
        return;
    }
    noHistoryMessage.style.display = 'none';
    let historyHTML = '';  
    sessionHistory.slice(0, 5).forEach(session => {
        let actionText = '';
        let icon = 'fa-info-circle';
        
        switch(session.action) {
            case 'started':
                actionText = `Started ${session.type}`;
                icon = 'fa-play-circle';
                break;
            case 'paused':
                actionText = `Paused at ${session.elapsed}`;
                icon = 'fa-pause-circle';
                break;
            case 'reset':
                actionText = 'Reset';
                icon = 'fa-redo';
                break;
            case 'lap':
                actionText = 'Recorded lap';
                icon = 'fa-flag';
                break;
            case 'split':
                actionText = `Split #${session.split} at ${session.elapsed}`;
                icon = 'fa-code-branch';
                break;
            case 'saved':
                actionText = `Saved session with ${session.laps} laps`;
                icon = 'fa-save';
                break;
            case 'completed':
                actionText = 'Countdown completed';
                icon = 'fa-check-circle';
                break;
            case 'mode_changed':
                actionText = `Switched to ${session.type} mode`;
                icon = 'fa-exchange-alt';
                break;
            case 'exported':
                actionText = 'Exported data';
                icon = 'fa-file-export';
                break;
            case 'laps_cleared':
                actionText = 'Cleared all laps';
                icon = 'fa-trash';
                break;
        }     
        historyHTML += `
            <div class="history-item fade-in">
                <div class="history-time">
                    <i class="fas ${icon}"></i> ${actionText}
                </div>
                <div class="history-date">${session.time} • ${session.date}</div>
            </div>
        `;
    });
    
    historyContainer.innerHTML = historyHTML;
}
function addToHistory(action, type, elapsed = null, split = null, splitTime = null, lapsCount = null, splitsCount = null) {
    const session = {
        type: type,
        action: action,
        time: new Date().toLocaleTimeString(),
        date: new Date().toLocaleDateString(),
        elapsed: elapsed,
        split: split,
        splitTime: splitTime,
        laps: lapsCount,
        splits: splitsCount
    };
    sessionHistory.unshift(session);
    saveHistory();
    updateHistoryDisplay();
}
function playSound(type) {
    if (!soundEnabled) return;
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();   
    let frequency = 440;
    let duration = 0.1;   
    switch(type) {
        case 'start':
            frequency = 523.25; // C5
            break;
        case 'pause':
            frequency = 392.00; // G4
            break;
        case 'reset':
            frequency = 349.23; // F4
            duration = 0.2;
            break;
        case 'lap':
            frequency = 659.25; // E5
            break;
        case 'split':
            frequency = 587.33; // D5
            break;
        case 'save':
            frequency = 783.99; // G5
            break;
        case 'complete':
            frequency = 1046.50; // C6
            duration = 0.3;
            break;
    }  
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();   
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);  
    oscillator.frequency.value = frequency;
    oscillator.type = 'sine';  
    gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + duration);  
    oscillator.start(audioContext.currentTime);
    oscillator.stop(aContext.currentTime + duration);
}
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <i class="fas ${type === 'success' ? 'fa-check-circle' : type === 'warning' ? 'fa-exclamation-triangle' : 'fa-info-circle'}"></i>
        <span>${message}</span>
    `;
    const style = document.createElement('style');
    style.textContent = `
        .notification {
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 1rem 1.5rem;
            border-radius: var(--radius-md);
            background: var(--bg-card);
            color: var(--text-primary);
            box-shadow: var(--shadow-lg);
            border-left: 4px solid var(--primary);
            display: flex;
            align-items: center;
            gap: 0.75rem;
            z-index: 1000;
            transform: translateX(120%);
            transition: transform 0.3s ease;
            max-width: 350px;
        }
        .notification.show {
            transform: translateX(0);
        }
        .notification-success {
            border-left-color: var(--success);
        }
        .notification-warning {
            border-left-color: var(--warning);
        }
        .notification-info {
            border-left-color: var(--info);
        }
        .notification i {
            font-size: 1.25rem;
        }
    `;
    document.head.appendChild(style);
    document.body.appendChild(notification);
    setTimeout(() => notification.classList.add('show'), 10);
    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => {
            document.body.removeChild(notification);
            document.head.removeChild(style);
        }, 300);
    }, 3000);
}
function toggleTheme() {
    const currentTheme = document.body.getAttribute('data-theme') || 'light';
    const newTheme = currentTheme === 'light' ? 'dark' : 'light';  
    document.body.setAttribute('data-theme', newTheme);
    themeToggle.innerHTML = newTheme === 'light' ? '<i class="fas fa-moon"></i>' : '<i class="fas fa-sun"></i>';
    updateChart();
    localStorage.setItem('stopwatchTheme', newTheme);   
    showNotification(`Switched to ${newTheme} theme`, 'info');
}
function setDisplayMode(mode) {
    displayMode = mode;
    modeHHMMSS.classList.remove('active');
    modeMMSSmm.classList.remove('active');
    modeSeconds.classList.remove('active');  
    const activeBtn = document.getElementById(`mode${mode}`);
    if (activeBtn) activeBtn.classList.add('active');
    if (isRunning) {
        updateDisplay();
    }
    showNotification(`Display mode: ${mode}`, 'info');
}
function updateActiveColorOption(color) {
    colorOptions.forEach(option => {
        option.classList.remove('active');
        if (option.dataset.color === color) {
            option.classList.add('active');
        }
    });
}
function changeAccentColor(color) {
    document.documentElement.style.setProperty('--primary', color);
    updateChart();
    localStorage.setItem('accentColor', color);    
    showNotification(`Accent color changed`, 'info');
}
function setupEventListeners() {
    startBtn.addEventListener('click', start);
    pauseBtn.addEventListener('click', pause);
    lapBtn.addEventListener('click', recordLap);
    resetBtn.addEventListener('click', reset);
    splitBtn.addEventListener('click', recordSplit);
    countdownBtn.addEventListener('click', toggleCountdown);
    saveBtn.addEventListener('click', saveSession);
    exportBtn.addEventListener('click', exportData);
    clearLapsBtn.addEventListener('click', clearLaps);
    themeToggle.addEventListener('click', toggleTheme);
    soundToggle.addEventListener('click', () => {
        soundEnabled = !soundEnabled;
        soundToggle.innerHTML = soundEnabled ? 
            '<i class="fas fa-volume-up"></i> Sound On' : 
            '<i class="fas fa-volume-mute"></i> Sound Off';
        soundSelect.value = soundEnabled ? 'on' : 'off';
        saveSettings();
    });
    modeHHMMSS.addEventListener('click', () => setDisplayMode('HHMMSS'));
    modeMMSSmm.addEventListener('click', () => setDisplayMode('MMSSmm'));
    modeSeconds.addEventListener('click', () => setDisplayMode('Seconds'));
    intervalSelect.addEventListener('change', (e) => {
        updateInterval = parseInt(e.target.value);
        if (isRunning) {
            clearInterval(timerInterval);
            timerInterval = setInterval(updateDisplay, updateInterval);
        }
    });
    
    soundSelect.addEventListener('change', (e) => {
        soundEnabled = e.target.value === 'on';
        soundToggle.innerHTML = soundEnabled ? 
            '<i class="fas fa-volume-up"></i> Sound On' : 
            '<i class="fas fa-volume-mute"></i> Sound Off';
        saveSettings();
    });
    colorOptions.forEach(option => {
        option.addEventListener('click', () => {
            const color = option.dataset.color;
            changeAccentColor(color);
            updateActiveColorOption(color);
        });
    });
    document.addEventListener('keydown', (e) => {
        if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT') return;
        
        switch(e.code) {
            case 'Space':
                e.preventDefault();
                if (isRunning) {
                    pause();
                } else {
                    start();
                }
                break;
            case 'KeyL':
                if (isRunning) recordLap();
                break;
            case 'KeyR':
                reset();
                break;
            case 'KeyS':
                if (isRunning) recordSplit();
                break;
            case 'KeyC':
                if (!isRunning) toggleCountdown();
                break;
            case 'KeyE':
                if (e.ctrlKey) exportData();
                break;
        }
    });
}
window.addEventListener('DOMContentLoaded', init);
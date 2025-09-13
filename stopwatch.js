class Stopwatch {
    constructor() {
        // DOM elements
        this.minutesDisplay = document.getElementById('minutes');
        this.secondsDisplay = document.getElementById('seconds');
        this.millisecondsDisplay = document.getElementById('milliseconds');
        this.startPauseBtn = document.getElementById('startPauseBtn');
        this.resetBtn = document.getElementById('resetBtn');
        this.lapBtn = document.getElementById('lapBtn');
        this.clearLapsBtn = document.getElementById('clearLapsBtn');
        this.lapTimesContainer = document.getElementById('lapTimes');
        this.stopwatchWrapper = document.querySelector('.stopwatch-wrapper');
        
        // Stopwatch state
        this.isRunning = false;
        this.isPaused = false;
        this.startTime = 0;
        this.elapsedTime = 0;
        this.pausedTime = 0;
        this.lapCount = 0;
        this.lapTimes = [];
        
        // Animation frame ID for smooth updates
        this.animationId = null;
        
        // Initialize the stopwatch
        this.init();
    }
    
    init() {
        // Bind event listeners
        this.startPauseBtn.addEventListener('click', () => this.toggleStopwatch());
        this.resetBtn.addEventListener('click', () => this.reset());
        this.lapBtn.addEventListener('click', () => this.recordLap());
        this.clearLapsBtn.addEventListener('click', () => this.clearLaps());
        
        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => this.handleKeyPress(e));
        
        // Initialize display
        this.updateDisplay();
        this.updateLapDisplay();
        
        // Add initial empty state message
        this.showEmptyLapsMessage();
    }
    
    // Handle keyboard shortcuts
    handleKeyPress(e) {
        // Prevent if user is typing in an input field
        if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') {
            return;
        }
        
        switch(e.code) {
            case 'Space':
                e.preventDefault();
                this.toggleStopwatch();
                break;
            case 'KeyR':
                e.preventDefault();
                this.reset();
                break;
            case 'KeyL':
                if (this.isRunning) {
                    e.preventDefault();
                    this.recordLap();
                }
                break;
        }
    }
    
    // Toggle between start and pause
    toggleStopwatch() {
        if (!this.isRunning) {
            this.start();
        } else {
            this.pause();
        }
    }
    
    // Start the stopwatch
    start() {
        if (!this.isPaused) {
            // Fresh start
            this.startTime = performance.now();
            this.elapsedTime = 0;
            this.pausedTime = 0;
        } else {
            // Resume from pause
            this.startTime = performance.now() - this.pausedTime;
        }
        
        this.isRunning = true;
        this.isPaused = false;
        
        // Update UI
        this.startPauseBtn.textContent = 'Pause';
        this.startPauseBtn.className = 'btn pause';
        this.lapBtn.disabled = false;
        this.stopwatchWrapper.classList.add('running');
        
        // Start the update loop
        this.updateLoop();
    }
    
    // Pause the stopwatch
    pause() {
        this.isRunning = false;
        this.isPaused = true;
        this.pausedTime = this.elapsedTime;
        
        // Update UI
        this.startPauseBtn.textContent = 'Start';
        this.startPauseBtn.className = 'btn start';
        this.lapBtn.disabled = true;
        this.stopwatchWrapper.classList.remove('running');
        
        // Stop the update loop
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
        }
    }
    
    // Reset the stopwatch
    reset() {
        // Stop the stopwatch
        this.isRunning = false;
        this.isPaused = false;
        this.startTime = 0;
        this.elapsedTime = 0;
        this.pausedTime = 0;
        
        // Stop the update loop
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
        }
        
        // Update UI
        this.startPauseBtn.textContent = 'Start';
        this.startPauseBtn.className = 'btn start';
        this.lapBtn.disabled = true;
        this.stopwatchWrapper.classList.remove('running');
        
        // Reset display
        this.updateDisplay();
        
        // Add reset animation
        this.animateReset();
    }
    
    // Record a lap time
    recordLap() {
        if (!this.isRunning) return;
        
        this.lapCount++;
        const lapTime = this.elapsedTime;
        
        // Store lap time with additional info
        const lapData = {
            number: this.lapCount,
            time: lapTime,
            formattedTime: this.formatTime(lapTime),
            timestamp: Date.now()
        };
        
        this.lapTimes.push(lapData);
        this.updateLapDisplay();
        
        // Add visual feedback
        this.animateLapButton();
    }
    
    // Clear all lap times
    clearLaps() {
        this.lapCount = 0;
        this.lapTimes = [];
        this.updateLapDisplay();
        this.showEmptyLapsMessage();
    }
    
    // Main update loop using requestAnimationFrame for smooth updates
    updateLoop() {
        if (this.isRunning) {
            this.elapsedTime = performance.now() - this.startTime;
            this.updateDisplay();
            this.animationId = requestAnimationFrame(() => this.updateLoop());
        }
    }
    
    // Update the time display
    updateDisplay() {
        const time = this.formatTimeComponents(this.elapsedTime);
        
        this.minutesDisplay.textContent = time.minutes;
        this.secondsDisplay.textContent = time.seconds;
        this.millisecondsDisplay.textContent = time.milliseconds;
    }
    
    // Format time into components
    formatTimeComponents(milliseconds) {
        const totalSeconds = Math.floor(milliseconds / 1000);
        const minutes = Math.floor(totalSeconds / 60);
        const seconds = totalSeconds % 60;
        const ms = Math.floor((milliseconds % 1000) / 10); // Show centiseconds
        
        return {
            minutes: minutes.toString().padStart(2, '0'),
            seconds: seconds.toString().padStart(2, '0'),
            milliseconds: ms.toString().padStart(2, '0')
        };
    }
    
    // Format time as a complete string
    formatTime(milliseconds) {
        const time = this.formatTimeComponents(milliseconds);
        return `${time.minutes}:${time.seconds}:${time.milliseconds}`;
    }
    
    // Update lap times display
    updateLapDisplay() {
        if (this.lapTimes.length === 0) {
            this.showEmptyLapsMessage();
            return;
        }
        
        // Clear empty message
        this.lapTimesContainer.innerHTML = '';
        
        // Find fastest and slowest laps (if more than 1 lap)
        let fastestLap = null;
        let slowestLap = null;
        
        if (this.lapTimes.length > 1) {
            fastestLap = this.lapTimes.reduce((prev, current) => 
                prev.time < current.time ? prev : current
            );
            slowestLap = this.lapTimes.reduce((prev, current) => 
                prev.time > current.time ? prev : current
            );
        }
        
        // Display laps in reverse order (newest first)
        const reversedLaps = [...this.lapTimes].reverse();
        
        reversedLaps.forEach(lap => {
            const lapElement = document.createElement('div');
            lapElement.className = 'lap-item';
            
            // Add special styling for fastest/slowest
            if (fastestLap && lap.number === fastestLap.number) {
                lapElement.classList.add('fastest');
                lapElement.title = 'Fastest Lap';
            }
            if (slowestLap && lap.number === slowestLap.number) {
                lapElement.classList.add('slowest');
                lapElement.title = 'Slowest Lap';
            }
            
            lapElement.innerHTML = `
                <span class="lap-number">Lap ${lap.number}</span>
                <span class="lap-time">${lap.formattedTime}</span>
            `;
            
            this.lapTimesContainer.appendChild(lapElement);
        });
        
        // Auto-scroll to show the latest lap
        this.lapTimesContainer.scrollTop = 0;
    }
    
    // Show empty laps message
    showEmptyLapsMessage() {
        this.lapTimesContainer.innerHTML = `
            <div class="empty-laps">
                No lap times recorded yet.<br>
                <small>Press "Lap" while running to record times</small>
            </div>
        `;
    }
    
    // Animation for reset button
    animateReset() {
        this.stopwatchWrapper.style.transform = 'scale(0.95)';
        setTimeout(() => {
            this.stopwatchWrapper.style.transform = 'scale(1)';
        }, 150);
    }
    
    // Animation for lap button
    animateLapButton() {
        this.lapBtn.style.transform = 'scale(0.9)';
        setTimeout(() => {
            this.lapBtn.style.transform = 'scale(1)';
        }, 100);
    }
    
    // Get current time for export/save functionality
    getCurrentTime() {
        return {
            elapsed: this.elapsedTime,
            formatted: this.formatTime(this.elapsedTime),
            isRunning: this.isRunning,
            lapTimes: this.lapTimes
        };
    }
    
    // Export lap times as text
    exportLapTimes() {
        if (this.lapTimes.length === 0) {
            alert('No lap times to export!');
            return;
        }
        
        let exportText = 'Stopwatch Lap Times\n';
        exportText += '==================\n\n';
        
        this.lapTimes.forEach(lap => {
            exportText += `Lap ${lap.number}: ${lap.formattedTime}\n`;
        });
        
        exportText += `\nTotal Laps: ${this.lapTimes.length}`;
        exportText += `\nTotal Time: ${this.formatTime(this.elapsedTime)}`;
        
        // Copy to clipboard
        navigator.clipboard.writeText(exportText).then(() => {
            alert('Lap times copied to clipboard!');
        }).catch(() => {
            // Fallback: show in alert
            alert(exportText);
        });
    }
}

// Additional utility functions
class StopwatchUtils {
    // Add keyboard shortcuts help
    static showKeyboardHelp() {
        const helpText = `
        Keyboard Shortcuts:
        • SPACE - Start/Pause stopwatch
        • R - Reset stopwatch  
        • L - Record lap (while running)
        `;
        alert(helpText);
    }
    
    // Add sound effects (optional)
    static playSound(type) {
        // Create audio context for beep sounds
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        // Different frequencies for different actions
        const frequencies = {
            start: 800,
            pause: 400,
            reset: 300,
            lap: 600
        };
        
        oscillator.frequency.value = frequencies[type] || 500;
        oscillator.type = 'sine';
        
        gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);
        
        oscillator.start();
        oscillator.stop(audioContext.currentTime + 0.1);
    }
}

// Initialize the stopwatch when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    const stopwatch = new Stopwatch();
    
    // Add export functionality
    const exportBtn = document.createElement('button');
    exportBtn.textContent = 'Export';
    exportBtn.className = 'btn clear-laps';
    exportBtn.style.marginLeft = '10px';
    exportBtn.addEventListener('click', () => stopwatch.exportLapTimes());
    
    const lapHeader = document.querySelector('.lap-header');
    lapHeader.appendChild(exportBtn);
    
    // Add help button
    const helpBtn = document.createElement('button');
    helpBtn.textContent = '?';
    helpBtn.className = 'btn clear-laps';
    helpBtn.style.marginLeft = '5px';
    helpBtn.style.minWidth = '40px';
    helpBtn.title = 'Keyboard shortcuts';
    helpBtn.addEventListener('click', StopwatchUtils.showKeyboardHelp);
    
    lapHeader.appendChild(helpBtn);
    
    // Make stopwatch globally accessible for debugging
    window.stopwatch = stopwatch;
    
    console.log('🚀 Stopwatch initialized successfully!');
    console.log('⌨️  Keyboard shortcuts: SPACE (start/pause), R (reset), L (lap)');
});

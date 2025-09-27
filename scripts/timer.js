// --- Advanced Timer Class & State Management ---

const CIRCUMFERENCE = 879.64; // Circumference of the SVG circle with r=140
const SECOND = 1000;

class Timer {
    /**
     * Initializes the Timer with default settings and callback functions for UI updates.
     * @param {object} callbacks - Functions to call on specific events ({ onTick, onSessionEnd })
     */
    constructor(callbacks) {
        // Durations are stored in seconds
        this.defaults = {
            work: 1500, // 25 min
            'short-break': 300, // 5 min
            'long-break': 900, // 15 min
            sessionsBeforeLong: 4,
            defaultSound: 'none'
        };

        this.state = {
            isRunning: false,
            sessionType: 'work',
            timeRemaining: this.defaults.work,
            workSessionsCompleted: 0,
            intervalId: null,
        };

        this.callbacks = callbacks;
    }

    // --- State and UI Helpers ---

    /**
     * @returns {number} The total duration in seconds for the current session type.
     */
    get duration() {
        return this.defaults[this.state.sessionType];
    }

    /**
     * Formats the timeRemaining into a MM:SS string.
     * @returns {string} Formatted time string.
     */
    formatTime() {
        const minutes = Math.floor(this.state.timeRemaining / 60);
        const seconds = this.state.timeRemaining % 60;
        return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    }

    /**
     * Calculates the SVG stroke-dashoffset value to visually represent time remaining.
     * @returns {number} The required offset for the circular progress indicator.
     */
    updateProgress() {
        const percentRemaining = this.state.timeRemaining / this.duration;
        return CIRCUMFERENCE * (1 - percentRemaining);
    }

    // --- Core Timer Logic ---

    /**
     * The core countdown function called every second.
     */
    tick() {
        if (this.state.timeRemaining <= 0) {
            this.stop();
            this.setNextSession();
            // Notify the application that the session has ended
            this.callbacks.onSessionEnd(this.state.sessionType);
            
            // Auto-start breaks for continuous flow (unless it's the start of a work session)
            if (this.state.sessionType !== 'work') {
                this.start();
            }
        } else {
            this.state.timeRemaining--;
            // Notify the application of the current time and progress for UI update
            this.callbacks.onTick(this.formatTime(), this.updateProgress(), this.state.sessionType);
        }
    }

    /**
     * Determines and sets the next session type based on Pomodoro rules.
     */
    setNextSession() {
        if (this.state.sessionType === 'work') {
            this.state.workSessionsCompleted++;
            
            // Check for Long Break condition
            if (this.state.workSessionsCompleted % this.defaults.sessionsBeforeLong === 0) {
                this.setSessionType('long-break');
            } else {
                this.setSessionType('short-break');
            }
        } else {
            // If it was any break, go back to work
            this.setSessionType('work');
        }
    }

    // --- Control Methods (Public API) ---

    /**
     * Starts the timer countdown.
     */
    start() {
        if (this.state.isRunning) return;

        this.state.isRunning = true;
        // Using setInterval to manage the countdown
        this.state.intervalId = setInterval(() => this.tick(), SECOND);
        // Trigger immediate UI update
        this.callbacks.onTick(this.formatTime(), this.updateProgress(), this.state.sessionType);
    }

    /**
     * Stops/Pauses the timer countdown.
     */
    stop() {
        if (!this.state.isRunning) return;

        clearInterval(this.state.intervalId);
        this.state.isRunning = false;
        this.state.intervalId = null;
    }

    /**
     * Resets the timer to the beginning of the current session type.
     */
    reset() {
        this.stop();
        this.state.timeRemaining = this.duration;
        this.callbacks.onTick(this.formatTime(), this.updateProgress(), this.state.sessionType);
    }

    /**
     * Manually switches the session type and resets the time.
     * @param {('work'|'short-break'|'long-break')} type - The session type to switch to.
     */
    setSessionType(type) {
        this.stop();
        this.state.sessionType = type;
        this.state.timeRemaining = this.duration;
        this.callbacks.onTick(this.formatTime(), this.updateProgress(), this.state.sessionType);
    }

    // --- Persistence/Settings Management ---

    /**
     * Updates internal timer defaults based on user settings (in minutes).
     * @param {object} newSettings - Object containing new duration settings in minutes.
     */
    updateSettings(newSettings) {
        this.stop();
        
        // Convert minutes (from UI) back to seconds (for internal logic)
        this.defaults.work = newSettings.work * 60;
        this.defaults['short-break'] = newSettings['short-break'] * 60;
        this.defaults['long-break'] = newSettings['long-break'] * 60;
        this.defaults.defaultSound = newSettings.defaultSound;

        // Reset the timer to apply new duration instantly if the session is active
        this.setSessionType(this.state.sessionType);
    }

    /**
     * Gets current settings, converting internal seconds back to minutes for the UI.
     * @returns {object} Settings object with durations in minutes.
     */
    getSettings() {
        return {
            work: this.defaults.work / 60,
            'short-break': this.defaults['short-break'] / 60,
            'long-break': this.defaults['long-break'] / 60,
            defaultSound: this.defaults.defaultSound
        };
    }

    /**
     * @returns {object} The current internal state object.
     */
    getState() {
        return this.state;
    }
}

// Attach to global window object for simple non-module access
window.Timer = Timer;
// --- Main Controller for MindSpace App ---

// Note: This file relies on Timer and audioManager being defined globally 
// by timer.js and audio.js, respectively, which are loaded before this script.

// --- UI Elements ---
let timeDisplayEl;
let progressCircle;
let progressSvg;
let startPauseBtn;
let resetBtn;
let sessionBtns;
let settingsBtn;
let settingsModal;
let saveSettingsBtn;
let closeSettingsBtn;
let ambientSelect;

// Settings inputs
let workInput;
let breakInput;
let longBreakInput;

let timer; // The instance of the Timer class

// --- CONSTANTS ---
const LOCAL_STORAGE_KEY = 'mindspace_settings';


/**
 * Initializes all global variables once the DOM is fully loaded.
 */
function setupDOMElements() {
    timeDisplayEl = document.getElementById('time-display');
    progressCircle = document.querySelector('.progress-ring__circle-progress');
    progressSvg = document.querySelector('.progress-ring');
    startPauseBtn = document.getElementById('start-pause-btn');
    resetBtn = document.getElementById('reset-btn');
    sessionBtns = document.querySelectorAll('.session-selector button');
    settingsBtn = document.getElementById('settings-btn');
    settingsModal = document.getElementById('settings-modal');
    saveSettingsBtn = document.getElementById('save-settings-btn');
    closeSettingsBtn = document.getElementById('close-settings-btn');
    ambientSelect = document.getElementById('ambient-select');

    // Settings inputs
    workInput = document.getElementById('work-duration');
    breakInput = document.getElementById('break-duration');
    longBreakInput = document.getElementById('long-break-duration');
}


// --- Callbacks for Timer Class ---

/**
 * Updates the UI every second based on timer class output.
 */
function onTimerTick(time, offset, sessionType) {
    timeDisplayEl.textContent = time;
    progressCircle.style.strokeDashoffset = offset;
    updateAppView(sessionType, timer.getState().isRunning);
}

/**
 * Handles the moment a session ends.
 */
function onSessionEnd(newSessionType) {
    window.audioManager.playAlarm();
}

// --- Local Storage & Settings Management ---

function loadSettings() {
    const savedSettings = localStorage.getItem(LOCAL_STORAGE_KEY);

    if (savedSettings) {
        const settings = JSON.parse(savedSettings);
        timer.updateSettings(settings);
    }

    // Set UI inputs to match the current (loaded or default) settings
    const currentSettings = timer.getSettings();
    workInput.value = currentSettings.work;
    breakInput.value = currentSettings['short-break'];
    longBreakInput.value = currentSettings['long-break'];
    ambientSelect.value = currentSettings.defaultSound;
}

function saveSettings() {
    const newSettings = {
        work: parseInt(workInput.value),
        'short-break': parseInt(breakInput.value),
        'long-break': parseInt(longBreakInput.value),
        defaultSound: ambientSelect.value
    };

    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(newSettings));
    timer.updateSettings(newSettings);
    timer.reset(); // Reset to apply new time to current session
}


// --- UX/UI Functions ---

/**
 * Updates the visual state (colors, button text) of the entire app.
 */
function updateAppView(sessionType, isRunning) {
    // 1. Update Body/SVG colors
    document.body.className = `session-${sessionType}`;
    progressSvg.className = `progress-ring session-${sessionType}`;

    // 2. Update session buttons
    sessionBtns.forEach(btn => {
        btn.classList.toggle('active', btn.dataset.session === sessionType);
    });

    // 3. Update Start/Pause button
    startPauseBtn.textContent = isRunning ? 'Pause' : 'Start';
    startPauseBtn.classList.toggle('primary-btn', !isRunning);
    startPauseBtn.classList.toggle('secondary-btn', isRunning);
}

function toggleSettingsModal(show) {
    settingsModal.classList.toggle('hidden', !show);
}


// --- Initialization and Event Listeners Setup ---

function setupEventListeners() {
    // Timer Controls
    startPauseBtn.addEventListener('click', () => {
        const state = timer.getState();
        const settings = timer.getSettings();
        
        if (state.isRunning) {
            timer.stop();
            window.audioManager.pauseAmbientSound();
        } else {
            timer.start();
            window.audioManager.setAmbientSound(settings.defaultSound);
        }
        updateAppView(state.sessionType, !state.isRunning);
    });

    resetBtn.addEventListener('click', () => {
        timer.reset();
        window.audioManager.pauseAmbientSound();
        updateAppView(timer.getState().sessionType, false);
    });

    // Session Selection
    sessionBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            const newSessionType = e.target.dataset.session;
            timer.setSessionType(newSessionType);
            window.audioManager.pauseAmbientSound();
        });
    });

    // Settings Modal
    settingsBtn.addEventListener('click', () => toggleSettingsModal(true));
    closeSettingsBtn.addEventListener('click', () => toggleSettingsModal(false));
    saveSettingsBtn.addEventListener('click', () => {
        saveSettings();
        toggleSettingsModal(false);
    });

    // Close modal on outside click (Advanced UX)
    settingsModal.addEventListener('click', (e) => {
        if (e.target === settingsModal) {
            toggleSettingsModal(false);
        }
    });

    // Ambient Sound Selection
    ambientSelect.addEventListener('change', () => {
        // Save settings immediately when sound changes
        saveSettings(); 

        const state = timer.getState();
        if (state.isRunning) {
            window.audioManager.setAmbientSound(ambientSelect.value);
        } else if (ambientSelect.value === 'none') {
            window.audioManager.pauseAmbientSound();
        }
    });
}

// Main execution function
document.addEventListener('DOMContentLoaded', () => {
    setupDOMElements(); // 1. Get DOM references
    
    // 2. Instantiate the advanced Timer class after DOM is ready
    timer = new window.Timer({ onTick: onTimerTick, onSessionEnd });
    
    loadSettings(); // 3. Load settings and update inputs
    timer.setSessionType('work'); // 4. Initialize view with correct time/colors
    setupEventListeners(); // 5. Attach all event handlers
});
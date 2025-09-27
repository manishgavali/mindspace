// --- Advanced Class-based Audio Manager ---
class AudioManager {
    constructor() {
        // Use a DOMContentLoaded listener to ensure elements exist before accessing them
        document.addEventListener('DOMContentLoaded', () => {
            this.ambientSounds = {
                'rain': document.getElementById('audio-rain'),
                'white-noise': document.getElementById('audio-white-noise'),
                'none': null
            };
            this.alarm = document.getElementById('audio-alarm');
            this.currentAmbient = null;
        });
    }

    /**
     * Sets and plays a new ambient sound, stopping the old one.
     * @param {string} soundName 
     */
    setAmbientSound(soundName) {
        // Wait for DOM to load if the method is called too early
        if (!this.ambientSounds || !this.ambientSounds[soundName]) return;

        if (this.currentAmbient && this.currentAmbient !== this.ambientSounds[soundName]) {
            this.currentAmbient.pause();
            this.currentAmbient.currentTime = 0;
        }

        this.currentAmbient = this.ambientSounds[soundName];

        if (this.currentAmbient) {
            this.currentAmbient.volume = 0.6; 
            // The promise is handled to prevent unhandled rejection warnings
            this.currentAmbient.play().catch(e => console.warn("Ambient sound blocked by browser:", e));
        }
    }

    /**
     * Pauses the current ambient sound.
     */
    pauseAmbientSound() {
        if (this.currentAmbient) {
            this.currentAmbient.pause();
        }
    }

    /**
     * Plays the alarm sound.
     */
    playAlarm() {
        if (!this.alarm) return; 

        this.alarm.volume = 1.0;
        this.alarm.currentTime = 0; 
        this.alarm.play().catch(e => console.error("Alarm sound failed:", e));
    }
}

// Attach to global window object for simple non-module access
window.audioManager = new AudioManager();
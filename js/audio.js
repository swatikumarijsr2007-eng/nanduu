/**
 * Web Audio API Sound Synthesizer for Birthday App
 * Pure procedural audio - works offline, zero external audio asset dependencies!
 */
class BirthdayAudio {
    constructor() {
        this.ctx = null;
        this.isMuted = false;
        this.isPlayingBGM = false;
        this.bgmTimer = null;
        this.currentNoteIndex = 0;
    }

    init() {
        if (!this.ctx) {
            const AudioContext = window.AudioContext || window.webkitAudioContext;
            this.ctx = new AudioContext();
        }
        if (this.ctx.state === 'suspended') {
            this.ctx.resume();
        }
    }

    toggleMute() {
        this.isMuted = !this.isMuted;
        if (this.isMuted && this.isPlayingBGM) {
            this.stopBGM();
        } else if (!this.isMuted && !this.isPlayingBGM) {
            this.startBGM();
        }
        return this.isMuted;
    }

    // Play a single tone with envelope
    playTone(freq, type = 'sine', duration = 0.3, volume = 0.2, attack = 0.02, decay = 0.2) {
        if (this.isMuted) return;
        this.init();

        try {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();

            osc.type = type;
            osc.frequency.setValueAtTime(freq, this.ctx.currentTime);

            gain.gain.setValueAtTime(0.001, this.ctx.currentTime);
            gain.gain.linearRampToValueAtTime(volume, this.ctx.currentTime + attack);
            gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + duration);

            osc.connect(gain);
            gain.connect(this.ctx.destination);

            osc.start(this.ctx.currentTime);
            osc.stop(this.ctx.currentTime + duration);
        } catch (e) {
            console.warn("Audio error:", e);
        }
    }

    // Balloon pop sound effect
    playPop() {
        if (this.isMuted) return;
        this.init();

        try {
            // White noise burst + low thud
            const bufferSize = this.ctx.sampleRate * 0.08;
            const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
            const data = buffer.getChannelData(0);
            for (let i = 0; i < bufferSize; i++) {
                data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.2));
            }

            const noise = this.ctx.createBufferSource();
            noise.buffer = buffer;

            const filter = this.ctx.createBiquadFilter();
            filter.type = 'lowpass';
            filter.frequency.setValueAtTime(1400, this.ctx.currentTime);
            filter.frequency.exponentialRampToValueAtTime(80, this.ctx.currentTime + 0.08);

            const gain = this.ctx.createGain();
            gain.gain.setValueAtTime(0.5, this.ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.08);

            noise.connect(filter);
            filter.connect(gain);
            gain.connect(this.ctx.destination);

            noise.start();
        } catch (e) {}
    }

    // Candle blow sound effect (filtered gentle wind/whoosh)
    playBlow() {
        if (this.isMuted) return;
        this.init();

        try {
            const bufferSize = this.ctx.sampleRate * 0.6;
            const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
            const data = buffer.getChannelData(0);
            for (let i = 0; i < bufferSize; i++) {
                data[i] = (Math.random() * 2 - 1) * 0.5;
            }

            const noise = this.ctx.createBufferSource();
            noise.buffer = buffer;

            const filter = this.ctx.createBiquadFilter();
            filter.type = 'bandpass';
            filter.frequency.setValueAtTime(800, this.ctx.currentTime);
            filter.Q.setValueAtTime(2.0, this.ctx.currentTime);
            filter.frequency.exponentialRampToValueAtTime(200, this.ctx.currentTime + 0.5);

            const gain = this.ctx.createGain();
            gain.gain.setValueAtTime(0.01, this.ctx.currentTime);
            gain.gain.linearRampToValueAtTime(0.35, this.ctx.currentTime + 0.15);
            gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.6);

            noise.connect(filter);
            filter.connect(gain);
            gain.connect(this.ctx.destination);

            noise.start();
        } catch (e) {}
    }

    // Gift unwrap & magical chime
    playSparkle() {
        if (this.isMuted) return;
        this.init();

        const notes = [523.25, 659.25, 783.99, 1046.50, 1318.51, 1567.98]; // C5, E5, G5, C6, E6, G6
        notes.forEach((freq, index) => {
            setTimeout(() => {
                this.playTone(freq, 'triangle', 0.4, 0.15, 0.01, 0.35);
            }, index * 60);
        });
    }

    // Celebration fanfare chord
    playFanfare() {
        if (this.isMuted) return;
        this.init();

        const chords = [
            { freqs: [523.25, 659.25, 783.99], delay: 0, dur: 0.25 },     // C Major
            { freqs: [587.33, 698.46, 880.00], delay: 250, dur: 0.25 },   // D Minor
            { freqs: [523.25, 659.25, 783.99, 1046.50], delay: 500, dur: 0.8 } // C Major octave
        ];

        chords.forEach(c => {
            setTimeout(() => {
                c.freqs.forEach(f => this.playTone(f, 'sine', c.dur, 0.12, 0.02, c.dur - 0.05));
            }, c.delay);
        });
    }

    // Party horn celebratory sound
    playHorn() {
        if (this.isMuted) return;
        this.init();

        try {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();

            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(349.23, this.ctx.currentTime); // F4
            osc.frequency.linearRampToValueAtTime(440, this.ctx.currentTime + 0.15); // A4
            osc.frequency.linearRampToValueAtTime(523.25, this.ctx.currentTime + 0.3); // C5

            gain.gain.setValueAtTime(0.01, this.ctx.currentTime);
            gain.gain.linearRampToValueAtTime(0.18, this.ctx.currentTime + 0.05);
            gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.5);

            osc.connect(gain);
            gain.connect(this.ctx.destination);

            osc.start();
            osc.stop(this.ctx.currentTime + 0.5);
        } catch (e) {}
    }

    // Cake cutting sound (smooth whoosh + cheerful bell ding)
    playCakeCut() {
        if (this.isMuted) return;
        this.init();

        try {
            // Whoosh
            const bufferSize = this.ctx.sampleRate * 0.25;
            const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
            const data = buffer.getChannelData(0);
            for (let i = 0; i < bufferSize; i++) {
                data[i] = (Math.random() * 2 - 1) * 0.3;
            }
            const noise = this.ctx.createBufferSource();
            noise.buffer = buffer;
            const filter = this.ctx.createBiquadFilter();
            filter.type = 'lowpass';
            filter.frequency.setValueAtTime(600, this.ctx.currentTime);
            filter.frequency.exponentialRampToValueAtTime(100, this.ctx.currentTime + 0.2);

            const gain = this.ctx.createGain();
            gain.gain.setValueAtTime(0.3, this.ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.25);

            noise.connect(filter);
            filter.connect(gain);
            gain.connect(this.ctx.destination);
            noise.start();

            // Joyful ding
            setTimeout(() => {
                this.playTone(880, 'sine', 0.4, 0.2, 0.01, 0.35); // A5
                this.playTone(1174.66, 'triangle', 0.5, 0.15, 0.02, 0.45); // D6
            }, 180);
        } catch (e) {}
    }

    // Paper unfolding / rustle sound for handwritten letter
    playPaperRustle() {
        if (this.isMuted) return;
        this.init();

        try {
            const bufferSize = this.ctx.sampleRate * 0.35;
            const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
            const data = buffer.getChannelData(0);
            for (let i = 0; i < bufferSize; i++) {
                data[i] = (Math.random() * 2 - 1) * Math.sin(i / 100) * 0.25;
            }
            const noise = this.ctx.createBufferSource();
            noise.buffer = buffer;
            const filter = this.ctx.createBiquadFilter();
            filter.type = 'bandpass';
            filter.frequency.setValueAtTime(2000, this.ctx.currentTime);
            filter.Q.setValueAtTime(1.5, this.ctx.currentTime);

            const gain = this.ctx.createGain();
            gain.gain.setValueAtTime(0.15, this.ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.35);

            noise.connect(filter);
            filter.connect(gain);
            gain.connect(this.ctx.destination);
            noise.start();
        } catch (e) {}
    }

    // Play procedural Happy Birthday melody loop
    startBGM() {
        if (this.isPlayingBGM) return;
        this.init();
        this.isPlayingBGM = true;

        // Notes and durations for Happy Birthday: [pitchInHz, beatFraction]
        const C4 = 261.63, D4 = 293.66, E4 = 329.63, F4 = 349.23, G4 = 392.00,
              A4 = 440.00, B4 = 493.88, C5 = 523.25, D5 = 587.33, Bb4 = 466.16;

        const melody = [
            // Happy Birthday to you
            { f: G4, d: 0.75 }, { f: G4, d: 0.25 }, { f: A4, d: 1 }, { f: G4, d: 1 }, { f: C5, d: 1 }, { f: B4, d: 2 },
            // Happy Birthday to you
            { f: G4, d: 0.75 }, { f: G4, d: 0.25 }, { f: A4, d: 1 }, { f: G4, d: 1 }, { f: D5, d: 1 }, { f: C5, d: 2 },
            // Happy Birthday dear ...
            { f: G4, d: 0.75 }, { f: G4, d: 0.25 }, { f: G4 * 2, d: 1 }, { f: E4 * 2, d: 1 }, { f: C5, d: 1 }, { f: B4, d: 1 }, { f: A4, d: 1 },
            // Happy Birthday to you!
            { f: F4 * 2, d: 0.75 }, { f: F4 * 2, d: 0.25 }, { f: E4 * 2, d: 1 }, { f: C5, d: 1 }, { f: D5, d: 1 }, { f: C5, d: 2 }
        ];

        const tempo = 380; // duration multiplier in ms

        const playNextStep = () => {
            if (!this.isPlayingBGM) return;

            const note = melody[this.currentNoteIndex];
            const noteDurationSec = (note.d * tempo) / 1000;

            // Play mellow chime tone
            this.playTone(note.f, 'triangle', noteDurationSec * 0.9, 0.12, 0.03, noteDurationSec * 0.8);
            // Gentle sub octave for richness
            this.playTone(note.f / 2, 'sine', noteDurationSec * 0.9, 0.06, 0.05, noteDurationSec * 0.8);

            this.currentNoteIndex = (this.currentNoteIndex + 1) % melody.length;

            const pauseAfterNote = this.currentNoteIndex === 0 ? 1200 : 0; // brief rest before loop restart
            this.bgmTimer = setTimeout(playNextStep, (note.d * tempo) + pauseAfterNote);
        };

        playNextStep();
    }

    stopBGM() {
        this.isPlayingBGM = false;
        if (this.bgmTimer) {
            clearTimeout(this.bgmTimer);
            this.bgmTimer = null;
        }
        this.currentNoteIndex = 0;
    }
}

// Global instance
window.birthdayAudio = new BirthdayAudio();


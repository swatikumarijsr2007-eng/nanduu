/**
 * Interactive Balloon Pop System (Ultra-Smooth & Mobile-Optimized)
 * Instant tap-to-pop response, generous hit-box, physical pop explosion,
 * haptic vibration, satisfying sound effects, and secret fortune wishes!
 */

class BirthdayBalloons {
    constructor(containerId, onPopCallback) {
        this.container = document.getElementById(containerId);
        this.onPopCallback = onPopCallback;
        this.balloons = [];
        this.poppedCount = 0;
        this.spawnTimer = null;
        this.spawnTimeouts = [];
        this.isActive = true;

        this.wishes = [
            "May your year be filled with endless smiles & adventures! 🌟",
            "Wishing you 365 days of crazy laughter & love! 💖",
            "Keep shining bright like the superstar you are! ✨",
            "May all your biggest dreams turn into reality this year! 🚀",
            "Warning: Too awesome for this world! 😎🔥",
            "When is the party treat? We're all waiting! 🍕😋",
            "Cheers to health, prosperity, and pure happiness! 🥂",
            "You bring so much light into everyone's life — Happy Birthday! 🌈",
            "First slice of cake is yours, and the party bill is yours too! 🍰😜",
            "Age is merely the number of years the world has enjoyed you! 🎉"
        ];

        this.colors = [
            { bg: 'linear-gradient(135deg, #ff6b81, #ee5253)', glow: 'rgba(255, 107, 129, 0.55)', hex: '#ff6b81' },
            { bg: 'linear-gradient(135deg, #ffd166, #ff9f43)', glow: 'rgba(255, 209, 102, 0.55)', hex: '#ffd166' },
            { bg: 'linear-gradient(135deg, #48dbfb, #0abde3)', glow: 'rgba(72, 219, 251, 0.55)', hex: '#48dbfb' },
            { bg: 'linear-gradient(135deg, #ff9ff3, #f368e0)', glow: 'rgba(255, 159, 243, 0.55)', hex: '#ff9ff3' },
            { bg: 'linear-gradient(135deg, #1dd1a1, #10ac84)', glow: 'rgba(29, 209, 161, 0.55)', hex: '#1dd1a1' },
            { bg: 'linear-gradient(135deg, #a55eea, #8854d0)', glow: 'rgba(165, 94, 234, 0.55)', hex: '#a55eea' }
        ];

        this.init();
    }

    init() {
        if (!this.container) return;
        this.startSpawning();
    }

    startSpawning() {
        if (!this.isActive || this.spawnTimer) return;
        // Initial batch of balloons
        const isMobile = window.matchMedia('(max-width: 599px)').matches;
        const initialCount = isMobile ? 3 : 6;
        for (let i = 0; i < initialCount; i++) {
            this.scheduleBalloon(i * 350);
        }

        // Keep a steady supply of floating balloons
        this.spawnTimer = setInterval(() => {
            const maxBalloons = window.matchMedia('(max-width: 599px)').matches ? 4 : 8;
            if (this.isActive && this.balloons.length < maxBalloons) {
                this.createBalloon();
            }
        }, 1600);
    }

    setActive(active) {
        this.isActive = Boolean(active);
        if (this.isActive) {
            this.startSpawning();
            return;
        }

        clearInterval(this.spawnTimer);
        this.spawnTimer = null;
        this.spawnTimeouts.forEach(timeout => clearTimeout(timeout));
        this.spawnTimeouts = [];
        this.balloons.forEach(balloon => balloon.remove());
        this.balloons = [];
    }

    spawnBatch(count = 5) {
        for (let i = 0; i < count; i++) {
            this.scheduleBalloon(i * 180);
        }
    }

    scheduleBalloon(delay) {
        const timeout = setTimeout(() => {
            this.spawnTimeouts = this.spawnTimeouts.filter(id => id !== timeout);
            this.createBalloon();
        }, delay);
        this.spawnTimeouts.push(timeout);
    }

    createBalloon() {
        if (!this.container || !this.isActive) return;

        const balloonEl = document.createElement('div');
        balloonEl.className = 'floating-balloon';

        const color = this.colors[Math.floor(Math.random() * this.colors.length)];
        const isMobile = window.matchMedia('(max-width: 599px)').matches;
        const size = isMobile ? 58 + Math.random() * 10 : 62 + Math.random() * 26;
        const leftPercent = 6 + Math.random() * 84;
        const duration = 6.5 + Math.random() * 5.5; // 6.5s to 12s float
        const drift = (Math.random() - 0.5) * 65;

        balloonEl.style.width = `${size}px`;
        balloonEl.style.height = `${size * 1.25}px`;
        balloonEl.style.left = `${leftPercent}%`;
        balloonEl.style.background = color.bg;
        balloonEl.style.boxShadow = `0 10px 25px ${color.glow}, inset -6px -6px 12px rgba(0,0,0,0.15), inset 6px 6px 12px rgba(255,255,255,0.45)`;
        balloonEl.style.setProperty('--drift', `${drift}px`);
        const riseAnimation = isMobile ? 'balloonRiseMobile' : 'balloonRise';
        balloonEl.style.animation = `balloonFloat ${duration}s ease-in-out infinite alternate, ${riseAnimation} ${duration * 1.4}s linear forwards`;

        // Inner knot & string
        const knot = document.createElement('div');
        knot.className = 'balloon-knot';
        balloonEl.appendChild(knot);

        const string = document.createElement('div');
        string.className = 'balloon-string';
        balloonEl.appendChild(string);

        // --- Bulletproof Instant Pop Handlers ---
        let isPopped = false;

        const handlePop = (e) => {
            if (isPopped) return;
            isPopped = true;

            if (e) {
                e.preventDefault();
                e.stopPropagation();
            }

            this.executePop(balloonEl, color);
        };

        // Pointerdown responds instantaneously to both finger touch & mouse click
        balloonEl.setAttribute('role', 'button');
        balloonEl.setAttribute('aria-label', 'Pop balloon');
        balloonEl.tabIndex = 0;
        balloonEl.addEventListener('pointerdown', handlePop, { passive: false });
        balloonEl.addEventListener('touchstart', handlePop, { passive: false });
        balloonEl.addEventListener('click', handlePop);
        balloonEl.addEventListener('keydown', (event) => {
            if (event.key === 'Enter' || event.key === ' ') {
                handlePop(event);
            }
        });

        this.container.appendChild(balloonEl);
        this.balloons.push(balloonEl);

        // Auto remove when offscreen
        setTimeout(() => {
            if (balloonEl.parentNode && !isPopped) {
                balloonEl.parentNode.removeChild(balloonEl);
                this.balloons = this.balloons.filter(b => b !== balloonEl);
            }
        }, duration * 1400);
    }

    executePop(balloonEl, color) {
        if (!balloonEl || !balloonEl.parentNode) return;

        // Bounding rect before animation changes position
        const rect = balloonEl.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;

        // Snappy Pop visual animation
        balloonEl.classList.add('popping');

        // Play pop sound
        if (window.birthdayAudio) {
            window.birthdayAudio.init();
            window.birthdayAudio.playPop();
        }

        // Haptic tap feedback on mobile
        if (navigator.vibrate) {
            navigator.vibrate(35);
        }

        // Localized Confetti Burst from balloon center
        if (window.matchMedia('(max-width: 599px)').matches && window.fireCelebrationConfetti) {
            window.fireCelebrationConfetti(balloonEl);
        } else if (window.confetti) {
            window.confetti({
                particleCount: 26,
                spread: 75,
                origin: {
                    x: Math.max(0.05, Math.min(0.95, centerX / window.innerWidth)),
                    y: Math.max(0.05, Math.min(0.95, centerY / window.innerHeight))
                },
                colors: [color.hex, '#ffd166', '#ffffff', '#ff6b81'],
                startVelocity: 24,
                ticks: 120
            });
        }

        // Pick a surprise wish toast
        const wishText = this.wishes[Math.floor(Math.random() * this.wishes.length)];
        this.showWishToast(wishText, centerX, centerY);

        this.poppedCount++;
        if (typeof this.onPopCallback === 'function') {
            this.onPopCallback(this.poppedCount, wishText);
        }

        // Keep the balloon mounted until its pop animation finishes.
        setTimeout(() => {
            if (balloonEl.parentNode) {
                balloonEl.parentNode.removeChild(balloonEl);
            }
            this.balloons = this.balloons.filter(b => b !== balloonEl);
        }, 190);
    }

    showWishToast(text, x, y) {
        const toast = document.createElement('div');
        toast.className = 'balloon-wish-toast';
        toast.innerHTML = `<span>🎈</span> ${text}`;

        // Keep inside viewport bounds
        const safeX = Math.max(16, Math.min(window.innerWidth - 260, x - 120));
        const safeY = Math.max(60, Math.min(window.innerHeight - 90, y - 45));

        toast.style.left = `${safeX}px`;
        toast.style.top = `${safeY}px`;

        document.body.appendChild(toast);

        setTimeout(() => {
            toast.classList.add('fade-out');
            setTimeout(() => {
                if (toast.parentNode) toast.parentNode.removeChild(toast);
            }, 350);
        }, 2800);
    }
}

window.BirthdayBalloons = BirthdayBalloons;

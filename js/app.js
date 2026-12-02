/**
 * Main Application Controller for Birthday Celebration App
 * Handcrafted, human-made aesthetic with photo uploads, cake slicing, party horn & heartfelt letter
 */

document.addEventListener('DOMContentLoaded', () => {
    // --- State & Personalization Config ---
    const defaultData = {
        name: "Birthday Star",
        age: "21",
        title: "Happy Birthday!",
        message: `Happy Birthday! 🎉

My only wish for you today is that you always keep smiling, no matter what! Your presence and that bright smile genuinely light up every room you walk into.

May this year bring you boundless happiness, great health, late-night food treats, and may every single dream you hold close turn into reality!

(And remember: another year older, but you better stay just as delightfully crazy 😉 Party treat is pending!)`,
        theme: "cozy"
    };

    // Load from URL params or localStorage
    const urlParams = new URLSearchParams(window.location.search);
    const appState = {
        name: urlParams.get('name') || localStorage.getItem('bday_name') || defaultData.name,
        age: urlParams.get('age') || localStorage.getItem('bday_age') || defaultData.age,
        message: urlParams.get('msg') || localStorage.getItem('bday_msg') || defaultData.message,
        theme: urlParams.get('theme') || localStorage.getItem('bday_theme') || defaultData.theme,
        hasEntered: false,
        activeTab: 'cake',
        cakeInstance: null,
        giftInstance: null,
        balloonInstance: null
    };

    // --- DOM Elements ---
    const introOverlay = document.getElementById('intro-overlay');
    const startCelebrationBtn = document.getElementById('start-celebration-btn');
    const bdayNameDisplays = document.querySelectorAll('.bday-person-name');
    const bdayAgeDisplays = document.querySelectorAll('.bday-person-age');
    const bdayMessageDisplays = document.querySelectorAll('.bday-custom-message');
    const soundToggleBtn = document.getElementById('sound-toggle-btn');
    const partyHornBtn = document.getElementById('party-horn-btn');
    const confettiBtn = document.getElementById('confetti-trigger-btn');
    const customizeBtn = document.getElementById('customize-btn');
    const customizeModal = document.getElementById('customize-modal');
    const closeCustomizeModal = document.getElementById('close-customize-modal');
    const saveCustomizeBtn = document.getElementById('save-customize-btn');
    const shareLinkBtn = document.getElementById('share-link-btn');

    // Inputs
    const inputName = document.getElementById('input-name');
    const inputAge = document.getElementById('input-age');
    const inputMessage = document.getElementById('input-message');
    const themeSelect = document.getElementById('select-theme');

    // Tabs & Navigation
    const navItems = document.querySelectorAll('.nav-item');
    const tabSections = document.querySelectorAll('.tab-section');

    // Action buttons in sections
    const blowCandlesBtn = document.getElementById('blow-candles-btn');
    const cutCakeBtn = document.getElementById('cut-cake-btn');
    const relightCandlesBtn = document.getElementById('relight-candles-btn');
    const cakeWishBanner = document.getElementById('cake-wish-banner');

    const openGiftBtn = document.getElementById('open-gift-btn');
    const resetGiftBtn = document.getElementById('reset-gift-btn');
    const giftSurpriseCard = document.getElementById('gift-surprise-card');
    const closeGiftCardBtn = document.getElementById('close-gift-card-btn');

    // --- Apply Personalization to UI ---
    function updatePersonalizedContent() {
        bdayNameDisplays.forEach(el => el.textContent = appState.name);
        bdayAgeDisplays.forEach(el => el.textContent = appState.age);
        bdayMessageDisplays.forEach(el => {
            el.innerHTML = appState.message.replace(/\n/g, '<br>');
        });

        // Apply theme
        document.body.setAttribute('data-theme', appState.theme);

        // Fill form fields
        if (inputName) inputName.value = appState.name;
        if (inputAge) inputAge.value = appState.age;
        if (inputMessage) inputMessage.value = appState.message;
        if (themeSelect) themeSelect.value = appState.theme;
    }

    updatePersonalizedContent();

    // --- Initialize Saved Photos from LocalStorage ---
    for (let i = 1; i <= 5; i++) {
        const savedImg = localStorage.getItem(`bday_photo_${i}`);
        if (savedImg) {
            const imgEl = document.getElementById(`polaroid-img-${i}`);
            if (imgEl) imgEl.src = savedImg;
        }
    }

    // --- Background Stars Canvas ---
    initStarsCanvas();

    // --- Start Celebration Entrance ---
    startCelebrationBtn.addEventListener('click', () => {
        if (appState.hasEntered) return;
        appState.hasEntered = true;

        // Start BGM
        if (window.birthdayAudio) {
            window.birthdayAudio.init();
            window.birthdayAudio.startBGM();
            window.birthdayAudio.playFanfare();
        }

        // Grand Confetti Blast
        fireCelebrationConfetti();

        // Fade out intro overlay
        introOverlay.classList.add('hide');
        setTimeout(() => {
            introOverlay.style.display = 'none';
        }, 500);

        // Initialize 3D Cake
        if (!appState.cakeInstance) {
            setTimeout(() => {
                appState.cakeInstance = new BirthdayCake3D('cake-canvas-container', onCandlesBlown);
                requestAnimationFrame(() => window.dispatchEvent(new Event('resize')));
            }, 420);
        }
    });

    // --- 3D Cake Handlers ---
    function onCandlesBlown() {
        if (navigator.vibrate) navigator.vibrate([100, 50, 150]);
        if (!appState.cakeInstance || !appState.cakeInstance.isCutting) {
            fireCelebrationConfetti();
        }

        if (window.birthdayAudio) {
            window.birthdayAudio.playFanfare();
        }

        if (cakeWishBanner) cakeWishBanner.classList.add('show');
        if (blowCandlesBtn) blowCandlesBtn.style.display = 'none';
        if (relightCandlesBtn) relightCandlesBtn.style.display = 'inline-flex';
    }

    if (blowCandlesBtn) {
        blowCandlesBtn.addEventListener('click', () => {
            if (appState.cakeInstance) {
                appState.cakeInstance.blowCandles();
            }
        });
    }

    if (cutCakeBtn) {
        cutCakeBtn.addEventListener('click', () => {
            if (appState.cakeInstance) {
                cutCakeBtn.disabled = true;
                appState.cakeInstance.cutCake(() => {
                    cutCakeBtn.disabled = false;
                    cutCakeBtn.innerHTML = `<span>🍰 Piece Cut!</span>`;
                    if (navigator.vibrate) navigator.vibrate([120, 60, 200]);
                    fireCelebrationConfetti();
                    if (window.birthdayAudio) {
                        window.birthdayAudio.playFanfare();
                    }
                    if (cakeWishBanner) cakeWishBanner.classList.add('show');
                });
            }
        });
    }

    if (relightCandlesBtn) {
        relightCandlesBtn.addEventListener('click', () => {
            if (appState.cakeInstance) {
                appState.cakeInstance.relightCandles();
                if (cakeWishBanner) cakeWishBanner.classList.remove('show');
                relightCandlesBtn.style.display = 'none';
                blowCandlesBtn.style.display = 'inline-flex';
                if (cutCakeBtn) cutCakeBtn.innerHTML = `<span>🔪 Cut The Cake!</span>`;
            }
        });
    }

    // --- 3D Gift Box Handlers ---
    function onGiftOpened() {
        if (navigator.vibrate) navigator.vibrate([80, 40, 120]);
        fireCelebrationConfetti();

        if (window.birthdayAudio && window.birthdayAudio.playPaperRustle) {
            window.birthdayAudio.playPaperRustle();
        }

        if (giftSurpriseCard) {
            setTimeout(() => {
                giftSurpriseCard.classList.add('show');
            }, window.matchMedia('(max-width: 599px)').matches ? 180 : 260);
        }
        if (openGiftBtn) openGiftBtn.style.display = 'none';
        if (resetGiftBtn) resetGiftBtn.style.display = 'inline-flex';
    }

    if (openGiftBtn) {
        openGiftBtn.addEventListener('click', () => {
            if (appState.giftInstance) {
                appState.giftInstance.openGift();
            }
        });
    }

    if (resetGiftBtn) {
        resetGiftBtn.addEventListener('click', () => {
            if (appState.giftInstance) {
                appState.giftInstance.resetGift();
                if (giftSurpriseCard) giftSurpriseCard.classList.remove('show');
                resetGiftBtn.style.display = 'none';
                openGiftBtn.style.display = 'inline-flex';
            }
        });
    }

    if (closeGiftCardBtn) {
        closeGiftCardBtn.addEventListener('click', () => {
            if (giftSurpriseCard) giftSurpriseCard.classList.remove('show');
        });
    }

    // --- Funny Party Horn (Bhonpu 🎺) ---
    if (partyHornBtn) {
        partyHornBtn.addEventListener('click', () => {
            if (window.birthdayAudio) {
                window.birthdayAudio.playHorn();
            }

            if (window.matchMedia('(max-width: 599px)').matches) {
                partyHornBtn.classList.add('celebration-tap');
                setTimeout(() => partyHornBtn.classList.remove('celebration-tap'), 350);
                fireCelebrationConfetti(partyHornBtn);
            } else {
                document.body.classList.add('screen-shake');
                setTimeout(() => {
                    document.body.classList.remove('screen-shake');
                }, 350);

                // Mini burst of stars
                if (!window.confetti) return;
                window.confetti({
                    particleCount: 22,
                    spread: 60,
                    origin: { y: 0.2, x: 0.85 }
                });
            }
        });
    }

    // --- Balloon Pop Handlers ---
    function onBalloonPopped(count) {
        const scoreEl = document.getElementById('balloons-popped-count');
        if (scoreEl) {
            scoreEl.textContent = count;
        }
    }

    const spawnBalloonsBtn = document.getElementById('spawn-balloons-btn');
    if (spawnBalloonsBtn) {
        spawnBalloonsBtn.addEventListener('click', () => {
            if (appState.balloonInstance) {
                appState.balloonInstance.spawnBatch(6);
                if (window.birthdayAudio) {
                    window.birthdayAudio.playSparkle();
                }
            }
        });
    }

    // --- Navigation Tabs Switcher ---
    navItems.forEach(item => {
        item.addEventListener('click', () => {
            const targetTab = item.getAttribute('data-tab');
            switchTab(targetTab);
        });
    });

    function switchTab(tabId) {
        appState.activeTab = tabId;

        navItems.forEach(n => {
            if (n.getAttribute('data-tab') === tabId) {
                n.classList.add('active');
            } else {
                n.classList.remove('active');
            }
        });

        tabSections.forEach(sec => {
            if (sec.id === `section-${tabId}`) {
                sec.classList.add('active');
            } else {
                sec.classList.remove('active');
            }
        });

        if (appState.cakeInstance) {
            appState.cakeInstance.setPaused(tabId !== 'cake');
        }
        if (appState.giftInstance) {
            appState.giftInstance.setPaused(tabId !== 'gift');
        }
        if (appState.balloonInstance) {
            appState.balloonInstance.setActive(tabId === 'balloons');
        }

        if (tabId === 'gift' && !appState.giftInstance) {
            setTimeout(() => {
                appState.giftInstance = new BirthdayGift3D('gift-canvas-container', onGiftOpened);
            }, 100);
        }
        if (tabId === 'balloons' && !appState.balloonInstance) {
            appState.balloonInstance = new BirthdayBalloons('balloons-game-container', onBalloonPopped);
        }

        // Pause videos when leaving videos tab
        if (tabId !== 'videos') {
            const vid1 = document.getElementById('bday-video-1');
            const vid2 = document.getElementById('bday-video-2');
            if (vid1 && !vid1.paused) vid1.pause();
            if (vid2 && !vid2.paused) vid2.pause();
        }

        if (window.birthdayAudio) {
            window.birthdayAudio.playTone(659.25, 'sine', 0.08, 0.08);
        }
    }

    // --- Sound Controls ---
    soundToggleBtn.addEventListener('click', () => {
        if (!window.birthdayAudio) return;
        const isMuted = window.birthdayAudio.toggleMute();
        soundToggleBtn.classList.toggle('muted', isMuted);
    });

    // --- Confetti Cannon Button ---
    confettiBtn.addEventListener('click', () => {
        if (window.matchMedia('(max-width: 599px)').matches) {
            confettiBtn.classList.add('celebration-tap');
            setTimeout(() => confettiBtn.classList.remove('celebration-tap'), 350);
            fireCelebrationConfetti(confettiBtn);
        } else {
            fireCelebrationConfetti();
        }
        if (window.birthdayAudio) {
            window.birthdayAudio.playHorn();
        }
    });

    function fireCelebrationConfetti(originElement) {
        const isMobile = window.matchMedia('(max-width: 599px)').matches;
        if (isMobile) {
            const existingLayers = document.querySelectorAll('.mobile-confetti-layer');
            if (existingLayers.length >= 2) existingLayers[0].remove();

            const originRect = originElement ? originElement.getBoundingClientRect() : null;
            const originX = originRect ? originRect.left + originRect.width / 2 : window.innerWidth / 2;
            const originY = originRect ? originRect.top + originRect.height / 2 : window.innerHeight * 0.3;
            const colors = ['#ff6b81', '#ffd166', '#48dbfb', '#ff9ff3', '#1dd1a1', '#ffffff'];
            const layer = document.createElement('div');
            layer.className = 'mobile-confetti-layer';
            layer.setAttribute('aria-hidden', 'true');

            for (let i = 0; i < 28; i++) {
                const piece = document.createElement('span');
                const burstX = (Math.random() - 0.5) * Math.min(window.innerWidth * 0.9, 320);
                const burstY = -(70 + Math.random() * 190);
                piece.className = 'mobile-confetti-piece';
                piece.style.left = `${originX}px`;
                piece.style.top = `${originY}px`;
                piece.style.backgroundColor = colors[i % colors.length];
                if (i % 4 === 0) {
                    piece.style.width = '7px';
                    piece.style.height = '7px';
                    piece.style.borderRadius = '50%';
                }
                piece.style.setProperty('--burst-x', `${burstX}px`);
                piece.style.setProperty('--burst-y', `${burstY}px`);
                piece.style.setProperty('--fall-x', `${burstX * 1.25}px`);
                piece.style.setProperty('--fall-y', `${window.innerHeight - originY + 20}px`);
                piece.style.animationDelay = `${Math.random() * 100}ms`;
                layer.appendChild(piece);
            }

            document.body.appendChild(layer);
            setTimeout(() => layer.remove(), 1900);
            return;
        }

        if (!window.confetti) return;

        const duration = 2.2 * 1000;
        const end = Date.now() + duration;

        (function frame() {
            window.confetti({
                particleCount: 5,
                angle: 60,
                spread: 55,
                origin: { x: 0, y: 0.8 },
                colors: ['#ff6b81', '#ffd166', '#48dbfb', '#ff9ff3', '#1dd1a1', '#ffd700']
            });
            window.confetti({
                particleCount: 5,
                angle: 120,
                spread: 55,
                origin: { x: 1, y: 0.8 },
                colors: ['#ff6b81', '#ffd166', '#48dbfb', '#ff9ff3', '#1dd1a1', '#ffd700']
            });

            if (Date.now() < end) {
                requestAnimationFrame(frame);
            }
        }());
    }

    window.fireCelebrationConfetti = fireCelebrationConfetti;

    // --- Real Photo Upload Handling for Polaroid Cards ---
    for (let i = 1; i <= 5; i++) {
        const fileInput = document.getElementById(`upload-photo-${i}`);
        const imgEl = document.getElementById(`polaroid-img-${i}`);

        if (fileInput && imgEl) {
            fileInput.addEventListener('change', (e) => {
                const file = e.target.files[0];
                if (!file) return;

                const reader = new FileReader();
                reader.onload = (event) => {
                    const resultData = event.target.result;
                    imgEl.src = resultData;
                    // Persist in localStorage
                    try {
                        localStorage.setItem(`bday_photo_${i}`, resultData);
                    } catch (err) {
                        console.warn("Storage quota full:", err);
                    }
                    if (window.birthdayAudio) {
                        window.birthdayAudio.playSparkle();
                    }
                    if (window.confetti) {
                        window.confetti({ particleCount: 25, spread: 50, origin: { y: 0.6 } });
                    }
                };
                reader.readAsDataURL(file);
            });
        }
    }

    // --- Video Moment Upload Handling ---
    for (let v = 1; v <= 1; v++) {
        const videoInput = document.getElementById(`upload-video-${v}`);
        const videoEl = document.getElementById(`bday-video-${v}`);

        if (videoInput && videoEl) {
            videoInput.addEventListener('change', (e) => {
                const file = e.target.files[0];
                if (!file) return;

                const videoUrl = URL.createObjectURL(file);
                videoEl.src = videoUrl;
                videoEl.load();
                videoEl.play().catch(() => {});

                if (window.birthdayAudio) {
                    window.birthdayAudio.playSparkle();
                    window.birthdayAudio.playFanfare();
                }
                if (window.confetti) {
                    window.confetti({ particleCount: 30, spread: 60, origin: { y: 0.6 } });
                }
            });
        }
    }

    // --- Like Memory Button ---
    const polaroidCards = document.querySelectorAll('.polaroid-card');
    polaroidCards.forEach(card => {
        const heartBtn = card.querySelector('.like-memory-btn');
        if (heartBtn) {
            heartBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                heartBtn.classList.toggle('liked');
                if (window.birthdayAudio) {
                    window.birthdayAudio.playTone(880, 'sine', 0.15, 0.1);
                }
            });
        }
    });

    // --- Customization Modal & Shareable Link ---
    customizeBtn.addEventListener('click', () => {
        customizeModal.classList.add('show');
    });

    closeCustomizeModal.addEventListener('click', () => {
        customizeModal.classList.remove('show');
    });

    saveCustomizeBtn.addEventListener('click', () => {
        appState.name = inputName.value.trim() || defaultData.name;
        appState.age = inputAge.value.trim() || defaultData.age;
        appState.message = inputMessage.value.trim() || defaultData.message;
        appState.theme = themeSelect.value;

        localStorage.setItem('bday_name', appState.name);
        localStorage.setItem('bday_age', appState.age);
        localStorage.setItem('bday_msg', appState.message);
        localStorage.setItem('bday_theme', appState.theme);

        updatePersonalizedContent();
        customizeModal.classList.remove('show');

        if (window.birthdayAudio) {
            window.birthdayAudio.playFanfare();
        }
    });

    shareLinkBtn.addEventListener('click', () => {
        const url = new URL(window.location.origin + window.location.pathname);
        url.searchParams.set('name', appState.name);
        url.searchParams.set('age', appState.age);
        url.searchParams.set('theme', appState.theme);
        url.searchParams.set('msg', appState.message);

        navigator.clipboard.writeText(url.toString()).then(() => {
            const originalText = shareLinkBtn.innerHTML;
            shareLinkBtn.innerHTML = `✓ Link Copied!`;
            setTimeout(() => {
                shareLinkBtn.innerHTML = originalText;
            }, 2500);
        }).catch(() => {
            prompt("Copy this shareable celebration link:", url.toString());
        });
    });

    // --- Background Twinkling Fairy Stars Canvas ---
    function initStarsCanvas() {
        const canvas = document.getElementById('bg-stars-canvas');
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        const isMobile = window.matchMedia('(max-width: 599px)').matches;

        let width = canvas.width = window.innerWidth;
        let height = canvas.height = window.innerHeight;

        window.addEventListener('resize', () => {
            width = canvas.width = window.innerWidth;
            height = canvas.height = window.innerHeight;
        });

        const stars = [];
        for (let i = 0; i < (isMobile ? 32 : 75); i++) {
            stars.push({
                x: Math.random() * width,
                y: Math.random() * height,
                radius: Math.random() * 1.8 + 0.6,
                alpha: Math.random(),
                speed: 0.006 + Math.random() * 0.012
            });
        }

        let lastStarFrame = 0;
        function drawStars(now = 0) {
            requestAnimationFrame(drawStars);
            if (document.hidden || (isMobile && now - lastStarFrame < 33)) return;
            lastStarFrame = now;

            ctx.clearRect(0, 0, width, height);
            stars.forEach(s => {
                s.alpha += s.speed;
                const brightness = (Math.sin(s.alpha) + 1) / 2;
                ctx.fillStyle = `rgba(255, 235, 180, ${brightness * 0.6 + 0.15})`;
                ctx.beginPath();
                ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
                ctx.fill();
            });
        }
        drawStars();
    }
});

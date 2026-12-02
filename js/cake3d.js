/**
 * 3D Interactive Birthday Cake using Three.js
 * Multi-tiered cake, realistic lighting, interactive flickering candles, smoke particles, and 360 touch rotation
 */

class BirthdayCake3D {
    constructor(canvasContainerId, onBlowComplete) {
        this.container = document.getElementById(canvasContainerId);
        this.onBlowComplete = onBlowComplete;

        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.cakeGroup = null;
        this.flames = [];
        this.flameLights = [];
        this.smokeParticles = [];

        this.isBlown = false;
        this.isInteracting = false;
        this.rotationSpeed = 0.005;
        this.isPaused = false;
        this.isMobile = window.matchMedia('(max-width: 599px)').matches;
        this.lastFrameTime = 0;

        // Touch & Mouse rotation controls
        this.isPointerDown = false;
        this.pointerStartX = 0;
        this.pointerStartY = 0;
        this.targetRotationY = 0;
        this.targetRotationX = 0.2;
        this.currentRotationY = 0;
        this.currentRotationX = 0.2;

        this.init();
    }

    init() {
        if (!this.container) return;

        const rect = this.container.getBoundingClientRect();
        const width = rect.width || this.container.clientWidth || 360;
        const height = rect.height || this.container.clientHeight || 300;

        // Scene
        this.scene = new THREE.Scene();

        // Camera
        this.camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
        this.camera.position.set(0, 3.5, width < 400 ? 7.8 : 6.5);
        this.camera.fov = width < 400 ? 50 : 45;
        this.camera.updateProjectionMatrix();
        this.camera.lookAt(0, 0.6, 0);

        // Renderer
        this.renderer = new THREE.WebGLRenderer({
            antialias: !this.isMobile,
            alpha: true,
            powerPreference: 'low-power'
        });
        this.renderer.setSize(width, height);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, this.isMobile ? 1 : 1.75));
        this.renderer.shadowMap.enabled = !this.isMobile;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        this.container.appendChild(this.renderer.domElement);

        // Lighting
        this.setupLights();

        // Build Cake
        this.buildCake();

        // Setup Smoke Particle Pool
        this.setupSmoke();

        // Setup Events
        this.setupEvents();

        // Start Animation Loop
        this.animate = this.animate.bind(this);
        requestAnimationFrame(this.animate);
    }

    setupLights() {
        // Soft ambient light
        const ambientLight = new THREE.AmbientLight(0xfff5ea, 0.9);
        this.scene.add(ambientLight);

        // Key light with shadow
        const dirLight = new THREE.DirectionalLight(0xffecd2, 1.2);
        dirLight.position.set(4, 7, 5);
        dirLight.castShadow = true;
        dirLight.shadow.mapSize.width = 1024;
        dirLight.shadow.mapSize.height = 1024;
        dirLight.shadow.camera.near = 0.5;
        dirLight.shadow.camera.far = 20;
        dirLight.shadow.bias = -0.001;
        this.scene.add(dirLight);

        // Soft back rim light
        const rimLight = new THREE.DirectionalLight(0xa5c4ff, 0.6);
        rimLight.position.set(-4, 3, -4);
        this.scene.add(rimLight);
    }

    buildCake() {
        this.cakeGroup = new THREE.Group();
        this.scene.add(this.cakeGroup);

        // --- Materials ---
        const goldMaterial = new THREE.MeshStandardMaterial({
            color: 0xd4af37,
            metalness: 0.85,
            roughness: 0.25
        });

        const cakeBaseMaterial = new THREE.MeshStandardMaterial({
            color: 0xfff9f0, // Creamy vanilla sponge
            roughness: 0.6,
            metalness: 0.05
        });

        const chocolateFrosting = new THREE.MeshStandardMaterial({
            color: 0x5a3825, // Rich cocoa chocolate drip
            roughness: 0.3,
            metalness: 0.1
        });

        const strawberryCream = new THREE.MeshStandardMaterial({
            color: 0xff4b72, // Vibrant strawberry frosting
            roughness: 0.35,
            metalness: 0.05
        });

        const cherryMaterial = new THREE.MeshStandardMaterial({
            color: 0xcc0033,
            roughness: 0.15,
            metalness: 0.1
        });

        // 1. Pedestal Stand
        const plateGeo = new THREE.CylinderGeometry(2.3, 2.1, 0.14, 48);
        const plate = new THREE.Mesh(plateGeo, goldMaterial);
        plate.position.y = -0.07;
        plate.receiveShadow = true;
        plate.castShadow = true;
        this.cakeGroup.add(plate);

        const stemGeo = new THREE.CylinderGeometry(0.8, 1.3, 0.4, 32);
        const stem = new THREE.Mesh(stemGeo, goldMaterial);
        stem.position.y = -0.34;
        stem.castShadow = true;
        this.cakeGroup.add(stem);

        // 2. Bottom Tier Cake
        const tier1Geo = new THREE.CylinderGeometry(1.85, 1.85, 0.95, 48);
        const tier1 = new THREE.Mesh(tier1Geo, cakeBaseMaterial);
        tier1.position.y = 0.48;
        tier1.castShadow = true;
        tier1.receiveShadow = true;
        this.cakeGroup.add(tier1);

        // Bottom Frosting border (cream pearls)
        const pearlsCount = 28;
        const pearlGeo = new THREE.SphereGeometry(0.09, 16, 16);
        for (let i = 0; i < pearlsCount; i++) {
            const angle = (i / pearlsCount) * Math.PI * 2;
            const px = Math.cos(angle) * 1.84;
            const pz = Math.sin(angle) * 1.84;
            const pearl = new THREE.Mesh(pearlGeo, strawberryCream);
            pearl.position.set(px, 0.08, pz);
            this.cakeGroup.add(pearl);
        }

        // Tier 1 Chocolate Glaze Ribbon
        const dripRingGeo = new THREE.TorusGeometry(1.87, 0.08, 16, 48);
        const dripRing = new THREE.Mesh(dripRingGeo, chocolateFrosting);
        dripRing.rotation.x = Math.PI / 2;
        dripRing.position.y = 0.92;
        this.cakeGroup.add(dripRing);

        // 3. Top Tier Cake
        const tier2Geo = new THREE.CylinderGeometry(1.25, 1.25, 0.8, 48);
        const tier2 = new THREE.Mesh(tier2Geo, cakeBaseMaterial);
        tier2.position.y = 1.35;
        tier2.castShadow = true;
        tier2.receiveShadow = true;
        this.cakeGroup.add(tier2);

        // Top Tier Rosettes
        const rosetteCount = 18;
        const rosetteGeo = new THREE.SphereGeometry(0.08, 16, 16);
        for (let i = 0; i < rosetteCount; i++) {
            const angle = (i / rosetteCount) * Math.PI * 2;
            const rx = Math.cos(angle) * 1.25;
            const rz = Math.sin(angle) * 1.25;
            const rosette = new THREE.Mesh(rosetteGeo, chocolateFrosting);
            rosette.position.set(rx, 0.98, rz);
            this.cakeGroup.add(rosette);
        }

        // Decorative Cherries on top
        const cherryPositions = [
            [-0.7, 1.77, 0.3],
            [0.6, 1.77, 0.5],
            [0.1, 1.77, -0.75],
            [-0.5, 1.77, -0.5],
            [0.7, 1.77, -0.3]
        ];
        const cherryGeo = new THREE.SphereGeometry(0.12, 16, 16);
        cherryPositions.forEach(pos => {
            const cherry = new THREE.Mesh(cherryGeo, cherryMaterial);
            cherry.position.set(pos[0], pos[1], pos[2]);
            cherry.castShadow = true;
            this.cakeGroup.add(cherry);
        });

        // 4. Birthday Candles & Glowing Flames
        const candlePositions = [
            { x: 0, z: 0, color: 0xff6b81 },
            { x: -0.45, z: 0.3, color: 0x48dbfb },
            { x: 0.45, z: 0.3, color: 0xfeca57 }
        ];

        candlePositions.forEach((pos, index) => {
            // Candle Body
            const candleGeo = new THREE.CylinderGeometry(0.055, 0.055, 0.65, 24);
            const candleMat = new THREE.MeshStandardMaterial({
                color: pos.color,
                roughness: 0.4
            });
            const candle = new THREE.Mesh(candleGeo, candleMat);
            candle.position.set(pos.x, 2.05, pos.z);
            candle.castShadow = true;
            this.cakeGroup.add(candle);

            // Candle Wick
            const wickGeo = new THREE.CylinderGeometry(0.012, 0.012, 0.1, 8);
            const wickMat = new THREE.MeshBasicMaterial({ color: 0x222222 });
            const wick = new THREE.Mesh(wickGeo, wickMat);
            wick.position.set(pos.x, 2.42, pos.z);
            this.cakeGroup.add(wick);

            // 3D Teardrop Candle Flame
            const flameGroup = new THREE.Group();
            flameGroup.position.set(pos.x, 2.52, pos.z);

            // Outer flame glow
            const flameOuterGeo = new THREE.ConeGeometry(0.07, 0.22, 16);
            flameOuterGeo.translate(0, 0.11, 0);
            const flameOuterMat = new THREE.MeshBasicMaterial({
                color: 0xff7700,
                transparent: true,
                opacity: 0.85
            });
            const flameOuter = new THREE.Mesh(flameOuterGeo, flameOuterMat);
            flameGroup.add(flameOuter);

            // Inner core flame
            const flameInnerGeo = new THREE.ConeGeometry(0.04, 0.16, 16);
            flameInnerGeo.translate(0, 0.08, 0);
            const flameInnerMat = new THREE.MeshBasicMaterial({
                color: 0xfff6a2,
                transparent: true,
                opacity: 0.95
            });
            const flameInner = new THREE.Mesh(flameInnerGeo, flameInnerMat);
            flameGroup.add(flameInner);

            this.cakeGroup.add(flameGroup);
            this.flames.push({
                group: flameGroup,
                baseY: 2.52,
                originalScale: 1.0,
                seed: index * 10
            });

            // Realistic PointLight cast by flame
            if (!this.isMobile) {
                const flameLight = new THREE.PointLight(0xffa502, 1.4, 3.5, 2);
                flameLight.position.set(pos.x, 2.6, pos.z);
                this.cakeGroup.add(flameLight);
                this.flameLights.push(flameLight);
            }
        });

        // 5. 3D Animated Cake Knife
        this.knifeGroup = new THREE.Group();
        const bladeGeo = new THREE.BoxGeometry(0.04, 0.45, 1.4);
        const bladeMat = new THREE.MeshStandardMaterial({ color: 0xeeeeee, metalness: 0.9, roughness: 0.1 });
        const blade = new THREE.Mesh(bladeGeo, bladeMat);
        blade.position.set(0, 0, 0);

        const handleGeo = new THREE.CylinderGeometry(0.06, 0.06, 0.7, 16);
        const handleMat = new THREE.MeshStandardMaterial({ color: 0xc0392b, roughness: 0.5 });
        const handle = new THREE.Mesh(handleGeo, handleMat);
        handle.rotation.x = Math.PI / 2;
        handle.position.set(0, 0.05, 0.95);

        const bolsterGeo = new THREE.CylinderGeometry(0.08, 0.08, 0.1, 16);
        const bolsterMat = new THREE.MeshStandardMaterial({ color: 0xffd700, metalness: 0.8 });
        const bolster = new THREE.Mesh(bolsterGeo, bolsterMat);
        bolster.rotation.x = Math.PI / 2;
        bolster.position.set(0, 0.05, 0.6);

        this.knifeGroup.add(blade);
        this.knifeGroup.add(handle);
        this.knifeGroup.add(bolster);
        this.knifeGroup.position.set(1.4, 4.0, 1.0);
        this.knifeGroup.rotation.set(-0.35, 0.4, 0.4);
        this.knifeGroup.visible = false;
        this.scene.add(this.knifeGroup);
    }

    setupSmoke() {
        const smokeMat = new THREE.MeshBasicMaterial({
            color: 0xcccccc,
            transparent: true,
            opacity: 0,
            depthWrite: false
        });
        const smokeGeo = new THREE.SphereGeometry(0.05, 8, 8);

        const particleCount = this.isMobile ? 8 : 24;
        for (let i = 0; i < particleCount; i++) {
            const p = new THREE.Mesh(smokeGeo, smokeMat.clone());
            p.visible = false;
            this.scene.add(p);
            this.smokeParticles.push({
                mesh: p,
                active: false,
                life: 0,
                maxLife: 1.0,
                vx: 0,
                vy: 0,
                vz: 0
            });
        }
    }

    triggerSmoke(pos) {
        let spawned = 0;
        for (let p of this.smokeParticles) {
            const maxSmokeParticles = this.isMobile ? 2 : 6;
            if (!p.active && spawned < maxSmokeParticles) {
                p.active = true;
                p.life = 0;
                p.maxLife = 0.8 + Math.random() * 0.6;
                p.mesh.position.set(pos.x + (Math.random() - 0.5) * 0.1, pos.y, pos.z + (Math.random() - 0.5) * 0.1);
                p.mesh.scale.setScalar(0.4);
                p.mesh.visible = true;
                p.mesh.material.opacity = 0.6;
                p.vx = (Math.random() - 0.5) * 0.015;
                p.vy = 0.025 + Math.random() * 0.03;
                p.vz = (Math.random() - 0.5) * 0.015;
                spawned++;
            }
        }
    }

    blowCandles() {
        if (this.isBlown) return;
        this.isBlown = true;

        // Play blow audio
        if (window.birthdayAudio) {
            window.birthdayAudio.playBlow();
        }

        // Animate extinguishing flames & spawn smoke
        const startTime = performance.now();
        const duration = 400; // ms

        const extinguish = () => {
            const elapsed = performance.now() - startTime;
            const progress = Math.min(elapsed / duration, 1);

            // Scale down flames
            this.flames.forEach(f => {
                f.group.scale.setScalar(1 - progress);
                if (progress >= 1) {
                    f.group.visible = false;
                }
            });

            // Dim lights
            this.flameLights.forEach(l => {
                l.intensity = 1.4 * (1 - progress);
            });

            if (progress < 1) {
                requestAnimationFrame(extinguish);
            } else {
                // Smoke bursts
                this.flames.forEach(f => {
                    this.triggerSmoke(f.group.position);
                });

                if (typeof this.onBlowComplete === 'function') {
                    this.onBlowComplete();
                }
            }
        };

        extinguish();
    }

    relightCandles() {
        this.isBlown = false;
        this.flames.forEach(f => {
            f.group.visible = true;
            f.group.scale.setScalar(1);
        });
        this.flameLights.forEach(l => {
            l.intensity = 1.4;
        });
    }

    cutCake(onComplete) {
        if (this.isCutting) return;
        this.isCutting = true;
        this.knifeGroup.visible = true;
        this.knifeGroup.scale.setScalar(1);

        if (window.birthdayAudio && window.birthdayAudio.playCakeCut) {
            window.birthdayAudio.playCakeCut();
        }

        const startPos = { x: 0.8, y: 3.5, z: 0.8 };
        const cutPos = { x: 0.2, y: 1.6, z: 0.2 };
        const endPos = { x: 1.5, y: 3.8, z: 1.5 };
        const startTime = performance.now();
        const duration = 1200;

        const animateCut = (now) => {
            const elapsed = now - startTime;
            const t = Math.min(elapsed / duration, 1);

            if (t < 0.45) {
                const subT = t / 0.45;
                const ease = Math.pow(subT, 2);
                this.knifeGroup.position.set(
                    THREE.MathUtils.lerp(startPos.x, cutPos.x, ease),
                    THREE.MathUtils.lerp(startPos.y, cutPos.y, ease),
                    THREE.MathUtils.lerp(startPos.z, cutPos.z, ease)
                );
                this.knifeGroup.rotation.z = 0.4 - ease * 0.2;
            } else if (t < 0.6) {
                if (!this.isBlown) {
                    this.blowCandles();
                }
            } else {
                const subT = (t - 0.6) / 0.4;
                const ease = 1 - Math.pow(1 - subT, 3);
                this.knifeGroup.position.set(
                    THREE.MathUtils.lerp(cutPos.x, endPos.x, ease),
                    THREE.MathUtils.lerp(cutPos.y, endPos.y, ease),
                    THREE.MathUtils.lerp(cutPos.z, endPos.z, ease)
                );
                this.knifeGroup.scale.setScalar(Math.max(0.01, 1 - ease));
            }

            if (t < 1) {
                requestAnimationFrame(animateCut);
            } else {
                this.knifeGroup.visible = false;
                this.knifeGroup.scale.setScalar(1);
                this.isCutting = false;
                if (typeof onComplete === 'function') {
                    onComplete();
                }
            }
        };

        requestAnimationFrame(animateCut);
    }

    setupEvents() {
        const dom = this.renderer.domElement;

        const onPointerDown = (clientX, clientY) => {
            this.isPointerDown = true;
            this.pointerStartX = clientX;
            this.pointerStartY = clientY;
        };

        const onPointerMove = (clientX, clientY) => {
            if (!this.isPointerDown) return;
            const deltaX = clientX - this.pointerStartX;
            const deltaY = clientY - this.pointerStartY;
            this.pointerStartX = clientX;
            this.pointerStartY = clientY;

            this.targetRotationY += deltaX * 0.008;
            this.targetRotationX = Math.max(0.05, Math.min(0.65, this.targetRotationX + deltaY * 0.005));
        };

        const onPointerUp = () => {
            this.isPointerDown = false;
        };

        // Mouse events
        dom.addEventListener('mousedown', (e) => onPointerDown(e.clientX, e.clientY));
        window.addEventListener('mousemove', (e) => onPointerMove(e.clientX, e.clientY));
        window.addEventListener('mouseup', onPointerUp);

        // Touch events
        dom.addEventListener('touchstart', (e) => {
            if (e.touches.length === 1) {
                onPointerDown(e.touches[0].clientX, e.touches[0].clientY);
            }
        }, { passive: true });

        window.addEventListener('touchmove', (e) => {
            if (e.touches.length === 1) {
                onPointerMove(e.touches[0].clientX, e.touches[0].clientY);
            }
        }, { passive: true });

        window.addEventListener('touchend', onPointerUp);

        // Click on cake directly blows candle
        dom.addEventListener('click', () => {
            if (!this.isBlown) {
                this.blowCandles();
            }
        });

        // Window resize
        window.addEventListener('resize', () => {
            if (!this.container) return;
            const rect = this.container.getBoundingClientRect();
            const w = rect.width || this.container.clientWidth;
            const h = rect.height || this.container.clientHeight;
            if (!w || !h) return;
            this.camera.aspect = w / h;
            this.camera.fov = w < 400 ? 50 : 45;
            this.camera.position.z = w < 400 ? 7.8 : 6.5;
            this.camera.updateProjectionMatrix();
            this.renderer.setSize(w, h);
            this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, this.isMobile ? 1 : 1.75));
        });
    }

    setPaused(paused) {
        this.isPaused = Boolean(paused);
    }

    animate() {
        requestAnimationFrame(this.animate);

        if (this.isPaused || document.hidden) return;

        const now = performance.now();
        if (this.isMobile && now - this.lastFrameTime < 33) return;
        this.lastFrameTime = now;

        const time = performance.now() * 0.003;

        // Auto slow rotation if not dragging
        if (!this.isPointerDown) {
            this.targetRotationY += this.rotationSpeed;
        }

        // Smooth damping
        this.currentRotationY += (this.targetRotationY - this.currentRotationY) * 0.08;
        this.currentRotationX += (this.targetRotationX - this.currentRotationX) * 0.08;

        if (this.cakeGroup) {
            this.cakeGroup.rotation.y = this.currentRotationY;
            this.cakeGroup.rotation.x = this.currentRotationX;
        }

        // Flame flickering animation
        if (!this.isBlown) {
            this.flames.forEach(f => {
                const flicker = Math.sin(time * 8 + f.seed) * 0.12 + Math.cos(time * 14 + f.seed) * 0.06;
                const scaleY = 1.0 + flicker;
                const scaleXZ = 1.0 - flicker * 0.5;
                f.group.scale.set(scaleXZ, scaleY, scaleXZ);
            });

            this.flameLights.forEach((l, idx) => {
                l.intensity = 1.3 + Math.sin(time * 10 + idx * 2) * 0.35;
            });
        }

        // Update smoke particles
        this.smokeParticles.forEach(p => {
            if (p.active) {
                p.life += 0.016;
                const progress = p.life / p.maxLife;

                p.mesh.position.x += p.vx;
                p.mesh.position.y += p.vy;
                p.mesh.position.z += p.vz;

                p.mesh.scale.setScalar(0.4 + progress * 1.8);
                p.mesh.material.opacity = Math.max(0, (1 - progress) * 0.5);

                if (progress >= 1) {
                    p.active = false;
                    p.mesh.visible = false;
                }
            }
        });

        this.renderer.render(this.scene, this.camera);
    }
}

window.BirthdayCake3D = BirthdayCake3D;


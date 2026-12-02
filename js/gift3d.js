/**
 * 3D Mystery Gift Box using Three.js
 * Interactive gift box with luxury ribbon, shake animation, 3D lid opening,
 * shooting star/confetti particles, and floating surprise heart.
 */

class BirthdayGift3D {
    constructor(canvasContainerId, onOpenComplete) {
        this.container = document.getElementById(canvasContainerId);
        this.onOpenComplete = onOpenComplete;

        this.scene = null;
        this.camera = null;
        this.renderer = null;

        this.giftGroup = null;
        this.boxBase = null;
        this.boxLid = null;
        this.floatingSurprise = null;
        this.sparkleParticles = [];

        this.isOpen = false;
        this.isOpening = false;
        this.isShaking = false;
        this.isPaused = false;
        this.isMobile = window.matchMedia('(max-width: 599px)').matches;
        this.lastFrameTime = 0;

        // Pointer controls
        this.isPointerDown = false;
        this.pointerStartX = 0;
        this.pointerStartY = 0;
        this.targetRotationY = 0.5;
        this.targetRotationX = 0.2;
        this.currentRotationY = 0.5;
        this.currentRotationX = 0.2;

        this.init();
    }

    init() {
        if (!this.container) return;

        const width = this.container.clientWidth || 340;
        const height = this.container.clientHeight || 340;

        // Scene
        this.scene = new THREE.Scene();

        // Camera
        this.camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
        this.camera.position.set(0, 3.2, 5.8);
        this.camera.lookAt(0, 0.5, 0);

        // Renderer
        this.renderer = new THREE.WebGLRenderer({
            antialias: !this.isMobile,
            alpha: true,
            powerPreference: 'low-power'
        });
        this.renderer.setSize(width, height);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, this.isMobile ? 1.25 : 1.75));
        this.renderer.shadowMap.enabled = !this.isMobile;
        this.container.appendChild(this.renderer.domElement);

        // Lights
        const ambientLight = new THREE.AmbientLight(0xfff0ea, 0.95);
        this.scene.add(ambientLight);

        const dirLight = new THREE.DirectionalLight(0xffffff, 1.3);
        dirLight.position.set(4, 8, 4);
        dirLight.castShadow = true;
        this.scene.add(dirLight);

        const colorLight = new THREE.PointLight(0xff758c, 1.2, 6);
        colorLight.position.set(-2, 2, 2);
        this.scene.add(colorLight);

        // Build Gift Box
        this.buildGiftBox();

        // Setup 3D Sparkle particles inside the box
        this.setupSparkles();

        // Setup Events
        this.setupEvents();

        this.animate = this.animate.bind(this);
        requestAnimationFrame(this.animate);
    }

    buildGiftBox() {
        this.giftGroup = new THREE.Group();
        this.scene.add(this.giftGroup);

        // Box Materials
        const boxMaterial = new THREE.MeshStandardMaterial({
            color: 0x9b51e0, // Royal purple/magenta box
            roughness: 0.3,
            metalness: 0.15
        });

        const ribbonMaterial = new THREE.MeshStandardMaterial({
            color: 0xffd700, // Shiny gold ribbon
            roughness: 0.2,
            metalness: 0.8
        });

        // 1. Box Bottom Base (open top)
        const baseGeo = new THREE.BoxGeometry(2.0, 1.6, 2.0);
        this.boxBase = new THREE.Mesh(baseGeo, boxMaterial);
        this.boxBase.position.y = 0.8;
        this.boxBase.castShadow = true;
        this.boxBase.receiveShadow = true;
        this.giftGroup.add(this.boxBase);

        // Base Ribbons (X and Z stripes)
        const ribbonXGeo = new THREE.BoxGeometry(2.02, 1.62, 0.35);
        const ribbonX = new THREE.Mesh(ribbonXGeo, ribbonMaterial);
        ribbonX.position.y = 0.8;
        this.giftGroup.add(ribbonX);

        const ribbonZGeo = new THREE.BoxGeometry(0.35, 1.62, 2.02);
        const ribbonZ = new THREE.Mesh(ribbonZGeo, ribbonMaterial);
        ribbonZ.position.y = 0.8;
        this.giftGroup.add(ribbonZ);

        // 2. Box Lid Group (Lid + Ribbons + 3D Bow)
        this.boxLid = new THREE.Group();
        this.boxLid.position.set(0, 1.65, 0);

        const lidCapGeo = new THREE.BoxGeometry(2.14, 0.4, 2.14);
        const lidCap = new THREE.Mesh(lidCapGeo, boxMaterial);
        lidCap.position.y = 0.2;
        lidCap.castShadow = true;
        this.boxLid.add(lidCap);

        // Lid Ribbons
        const lidRibXGeo = new THREE.BoxGeometry(2.16, 0.42, 0.37);
        const lidRibX = new THREE.Mesh(lidRibXGeo, ribbonMaterial);
        lidRibX.position.y = 0.2;
        this.boxLid.add(lidRibX);

        const lidRibZGeo = new THREE.BoxGeometry(0.37, 0.42, 2.16);
        const lidRibZ = new THREE.Mesh(lidRibZGeo, ribbonMaterial);
        lidRibZ.position.y = 0.2;
        this.boxLid.add(lidRibZ);

        // 3D Ribbon Bow loops on top
        const bowGroup = new THREE.Group();
        bowGroup.position.set(0, 0.42, 0);

        // Bow Center Knot
        const knotGeo = new THREE.SphereGeometry(0.18, 16, 16);
        const knot = new THREE.Mesh(knotGeo, ribbonMaterial);
        bowGroup.add(knot);

        // Bow loops
        for (let angle of [0.4, -0.4, 1.9, -1.9]) {
            const loopGeo = new THREE.TorusGeometry(0.24, 0.08, 16, 32);
            const loop = new THREE.Mesh(loopGeo, ribbonMaterial);
            loop.rotation.y = angle;
            loop.rotation.x = Math.PI / 4;
            bowGroup.add(loop);
        }

        this.boxLid.add(bowGroup);
        this.giftGroup.add(this.boxLid);

        // 3. Floating Surprise (Golden Glowing Heart / Star inside)
        const heartShape = new THREE.Shape();
        const x = -0.25, y = -0.25;
        heartShape.moveTo(x + 0.25, y + 0.25);
        heartShape.bezierCurveTo(x + 0.25, y + 0.25, x + 0.2, y, x, y);
        heartShape.bezierCurveTo(x - 0.3, y, x - 0.3, y + 0.35, x - 0.3, y + 0.35);
        heartShape.bezierCurveTo(x - 0.3, y + 0.55, x - 0.1, y + 0.77, x + 0.25, y + 0.95);
        heartShape.bezierCurveTo(x + 0.6, y + 0.77, x + 0.8, y + 0.55, x + 0.8, y + 0.35);
        heartShape.bezierCurveTo(x + 0.8, y + 0.35, x + 0.8, y, x + 0.5, y);
        heartShape.bezierCurveTo(x + 0.35, y, x + 0.25, y + 0.25, x + 0.25, y + 0.25);

        const extrudeSettings = { depth: 0.16, bevelEnabled: true, bevelSegments: 3, steps: 1, bevelSize: 0.04, bevelThickness: 0.04 };
        const heartGeo = new THREE.ExtrudeGeometry(heartShape, extrudeSettings);
        heartGeo.center();

        const heartMat = new THREE.MeshStandardMaterial({
            color: 0xff3366,
            emissive: 0xff1144,
            emissiveIntensity: 0.4,
            metalness: 0.4,
            roughness: 0.2
        });

        this.floatingSurprise = new THREE.Mesh(heartGeo, heartMat);
        this.floatingSurprise.position.set(0, 0.8, 0);
        this.floatingSurprise.scale.set(0.01, 0.01, 0.01);
        this.floatingSurprise.visible = false;
        this.giftGroup.add(this.floatingSurprise);
    }

    setupSparkles() {
        const pGeo = new THREE.OctahedronGeometry(0.08, 0);
        const colors = [0xffd700, 0xff6b81, 0x00d2d3, 0xff9ff3, 0x54a0ff];

        for (let i = 0; i < 40; i++) {
            const pMat = new THREE.MeshStandardMaterial({
                color: colors[i % colors.length],
                roughness: 0.2,
                metalness: 0.7,
                emissive: colors[i % colors.length],
                emissiveIntensity: 0.3
            });
            const p = new THREE.Mesh(pGeo, pMat);
            p.visible = false;
            this.scene.add(p);
            this.sparkleParticles.push({
                mesh: p,
                active: false,
                life: 0,
                maxLife: 1.5,
                vx: 0, vy: 0, vz: 0,
                rotSpeed: Math.random() * 0.2
            });
        }
    }

    triggerBurst() {
        this.sparkleParticles.forEach(p => {
            p.active = true;
            p.life = 0;
            p.maxLife = 1.0 + Math.random() * 0.8;
            p.mesh.position.set(0, 1.5, 0);
            p.mesh.visible = true;

            const angle = Math.random() * Math.PI * 2;
            const speed = 0.04 + Math.random() * 0.07;
            p.vx = Math.cos(angle) * speed;
            p.vy = 0.06 + Math.random() * 0.08;
            p.vz = Math.sin(angle) * speed;
        });
    }

    openGift() {
        if (this.isOpen || this.isOpening) return;
        this.isOpening = true;

        if (window.birthdayAudio) {
            window.birthdayAudio.playSparkle();
            window.birthdayAudio.playFanfare();
        }

        // 1. Shake animation
        let shakeStart = performance.now();
        const shakeDuration = 500;

        const shake = (now) => {
            const elapsed = now - shakeStart;
            if (elapsed < shakeDuration) {
                const progress = elapsed / shakeDuration;
                const intensity = (1 - progress) * 0.055;
                const angle = progress * Math.PI * 8;
                this.giftGroup.rotation.z = Math.sin(angle) * intensity;
                this.giftGroup.rotation.x = this.currentRotationX + Math.sin(angle * 0.5) * intensity;
                requestAnimationFrame(shake);
            } else {
                this.giftGroup.rotation.z = 0;
                this.animateLidOpening();
            }
        };
        requestAnimationFrame(shake);
    }

    animateLidOpening() {
        const startLidY = this.boxLid.position.y;
        const targetLidY = startLidY + 2.5;
        const targetRotX = -Math.PI / 2.5;
        const startTime = performance.now();
        const duration = this.isMobile ? 1100 : 900;

        // Trigger particles
        this.triggerBurst();

        // Make floating surprise visible
        this.floatingSurprise.visible = true;

        const animateOpen = (now) => {
            const elapsed = now - startTime;
            const t = Math.min(elapsed / duration, 1);
            // Smooth ease-in-out for stable mobile motion
            const ease = t < 0.5
                ? 4 * t * t * t
                : 1 - Math.pow(-2 * t + 2, 3) / 2;

            this.boxLid.position.y = startLidY + (targetLidY - startLidY) * ease;
            this.boxLid.position.z = -1.2 * ease;
            this.boxLid.rotation.x = targetRotX * ease;

            // Heart grows and floats up
            const heartScale = THREE.MathUtils.lerp(0.01, 1.3, ease);
            this.floatingSurprise.scale.set(heartScale, heartScale, heartScale);
            this.floatingSurprise.position.y = 0.8 + ease * 1.5;

            if (t < 1) {
                requestAnimationFrame(animateOpen);
            } else {
                this.isOpen = true;
                this.isOpening = false;
                if (typeof this.onOpenComplete === 'function') {
                    this.onOpenComplete();
                }
            }
        };

        requestAnimationFrame(animateOpen);
    }

    resetGift() {
        this.isOpen = false;
        this.isOpening = false;
        this.boxLid.position.set(0, 1.65, 0);
        this.boxLid.rotation.set(0, 0, 0);
        this.floatingSurprise.visible = false;
        this.floatingSurprise.scale.set(0.01, 0.01, 0.01);
        this.floatingSurprise.position.set(0, 0.8, 0);
        this.sparkleParticles.forEach(p => {
            p.active = false;
            p.mesh.visible = false;
        });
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

        dom.addEventListener('mousedown', (e) => onPointerDown(e.clientX, e.clientY));
        window.addEventListener('mousemove', (e) => onPointerMove(e.clientX, e.clientY));
        window.addEventListener('mouseup', onPointerUp);

        dom.addEventListener('touchstart', (e) => {
            if (e.touches.length === 1) onPointerDown(e.touches[0].clientX, e.touches[0].clientY);
        }, { passive: true });

        window.addEventListener('touchmove', (e) => {
            if (e.touches.length === 1) onPointerMove(e.touches[0].clientX, e.touches[0].clientY);
        }, { passive: true });

        window.addEventListener('touchend', onPointerUp);

        dom.addEventListener('click', () => {
            if (!this.isOpen && !this.isOpening) {
                this.openGift();
            }
        });

        window.addEventListener('resize', () => {
            if (!this.container) return;
            const w = this.container.clientWidth;
            const h = this.container.clientHeight;
            this.camera.aspect = w / h;
            this.camera.updateProjectionMatrix();
            this.renderer.setSize(w, h);
        });
    }

    animate() {
        requestAnimationFrame(this.animate);

        if (this.isPaused || document.hidden) return;

        const now = performance.now();
        if (this.isMobile && now - this.lastFrameTime < 33) return;
        this.lastFrameTime = now;

        const time = performance.now() * 0.002;

        if (!this.isPointerDown && !this.isOpening) {
            this.targetRotationY += 0.006;
            // Gentle floating bob
            if (!this.isOpen) {
                this.giftGroup.position.y = Math.sin(time * 3) * 0.08;
            }
        }

        this.currentRotationY += (this.targetRotationY - this.currentRotationY) * 0.08;
        this.currentRotationX += (this.targetRotationX - this.currentRotationX) * 0.08;

        if (this.giftGroup) {
            this.giftGroup.rotation.y = this.currentRotationY;
            this.giftGroup.rotation.x = this.currentRotationX;
        }

        // Animate floating surprise heart
        if (this.isOpen && this.floatingSurprise.visible) {
            this.floatingSurprise.rotation.y += 0.03;
            this.floatingSurprise.position.y = 2.3 + Math.sin(time * 4) * 0.12;
        }

        // Animate particle sparks
        this.sparkleParticles.forEach(p => {
            if (p.active) {
                p.life += 0.016;
                const progress = p.life / p.maxLife;

                p.mesh.position.x += p.vx;
                p.mesh.position.y += p.vy;
                p.mesh.position.z += p.vz;

                p.vy -= 0.002; // gentle gravity
                p.mesh.rotation.x += p.rotSpeed;
                p.mesh.rotation.y += p.rotSpeed;

                p.mesh.scale.setScalar(Math.max(0.01, (1 - progress)));

                if (progress >= 1) {
                    p.active = false;
                    p.mesh.visible = false;
                }
            }
        });

        this.renderer.render(this.scene, this.camera);
    }
}

window.BirthdayGift3D = BirthdayGift3D;


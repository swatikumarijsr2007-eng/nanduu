# 🎂 3D Birthday Celebration Web App (Mobile-Friendly & Interactive)

An ultra-modern, interactive 3D birthday celebration mobile-first web app with Three.js graphics, motion animations, procedural sound synthesis, and real-time personalization.

---

## ✨ Features & Highlights

1. **📱 100% Mobile-Friendly UI/UX**:
   - Designed mobile-first with native-like bottom navigation, smooth fluid transitions, and glassmorphism cards (`backdrop-filter: blur(16px)`).
   - Supports touch gestures, 360° swipe rotation, and mobile safe areas.

2. **🎂 Interactive 3D Birthday Cake (Three.js)**:
   - Multi-tiered gourmet cake with golden pedestal, creamy swirls, chocolate glaze, and realistic lighting.
   - Realistic 3D candle flames with dynamic light flickering.
   - **Interactive Blow Feature**: Tap the "Blow Candles" button or tap individual candles directly to extinguish the flame, generate rising smoke particles, play sound effects, and unlock the "Wish Made!" celebratory banner.

3. **🎁 Interactive 3D Mystery Gift Box (Three.js)**:
   - Luxury gift box wrapped in silk gold ribbons and a 3D bow knot.
   - Realistic physics wobble and shake animation.
   - Tap to unwrap: The lid lifts off, golden sparkles and 3D star particles shoot out, revealing a floating glowing heart and a personalized parchment greeting letter card.

4. **🎈 Interactive Floating Balloons Game**:
   - Colorful shiny balloons with strings float upwards from the bottom of the screen.
   - **Tap to Pop**: Satisfying pop sound effect, targeted confetti burst, and secret birthday fortune/wish revealed in a floating toast.
   - Live balloons popped counter.

5. **📸 3D Tilt Memories Gallery & 🎬 2 Video Moments**:
   - Polaroid-style photo cards with 3D perspective tilt on touch and mouse move with instant photo upload.
   - **Special 2-Video Section**: Exactly 2 clean video players with mobile-friendly controls and instant "Change Video" file upload to play personal videos from your gallery!

6. **🎵 Zero-Dependency Web Audio API Sound Engine**:
   - Procedural sound synthesizer:
     - Polyphonic "Happy Birthday" celebratory melody.
     - Candle blow wind whoosh sound.
     - Balloon popping sound.
     - Gift sparkle chimes and celebration fanfares.
     - Works 100% offline without relying on external MP3 audio files.
     - Includes a mute/unmute toggle button.

7. **⚙️ Personalization & Shareable Links**:
   - Click the ⚙️ gear icon to customize:
     - Birthday person's name
     - Age / milestone
     - Heartfelt custom letter
     - Color theme (Golden Luxury, Romantic Rose, Cyber Neon, Midnight Sparkle)
   - **Share Link Button**: Generates a custom URL with parameters (`?name=Swati&age=21&theme=gold`) so you can send it via WhatsApp, Instagram, or email!

---

## 🚀 How to Run the App

### Option 1: Direct Browser Launch

Simply open `index.html` directly in any web browser (Chrome, Safari, Firefox, Edge).

### Option 2: Run with Local Server

Open your terminal in the `birthday-3d-app` folder and run:

```bash
# Using Python
python -m http.server 8080

# Or using Node.js
npx serve .
```

Then open `http://localhost:8080` on your PC or mobile browser on the same Wi-Fi network!

---

## 📁 File Structure

```
birthday-3d-app/
├── index.html          # Semantic HTML5 markup, CDN links, responsive containers
├── style.css           # Glassmorphism, themes, animations, mobile bottom navigation
├── js/
│   ├── audio.js        # Web Audio API procedural sound engine
│   ├── cake3d.js       # Three.js 3D Birthday Cake, candles, and smoke particles
│   ├── gift3d.js       # Three.js 3D Gift Box, lid animation, and starburst
│   ├── balloons.js     # Floating balloons physics, popping sound, and fortunes
│   └── app.js          # App lifecycle, personalization, confetti, and navigation
└── README.md           # Documentation and guide
```

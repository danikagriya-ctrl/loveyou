/**
 * Word Love Code - Cyber Romantic Matrix Animation (Highly Aesthetic v5)
 * Integrates the exact classic flying particle heart and namebox from index1.html
 * on a dedicated second canvas overlay. Keeps centered square-cell LED grid text,
 * 3D Parallax Matrix Rain, and a customized responsive layout.
 */

// --- STATE & CONFIGURATION ---
const state = {
    words: ["You", "Are", "My", "Love"], // 4-word sequence
    speed: 30, // FPS/Interval speed
    currentPhase: "idle", // 'idle', 'countdown-3', 'countdown-2', 'countdown-1', 'word-1', 'word-2', 'word-3', 'word-4', 'heart'
    isPlaying: false,
    audioSelected: "none",
    musicPlaying: false,
    fontSize: 14,
};

// Elements
const canvas = document.getElementById("matrixCanvas");
const ctx = canvas.getContext("2d");
const pinkboard = document.getElementById("pinkboard");
const pinkCtx = pinkboard.getContext("2d");

const heartNamebox = document.getElementById("heartNamebox");
const heartTitle = document.getElementById("heartTitle");
const heartSub = document.getElementById("heartSub");

// Simpan teks awal dari HTML sebagai default agar perubahan di index.html tidak tertimpa javascript
const defaultTitle = heartTitle ? heartTitle.innerHTML : "Danakeli ❤️ Sudharsani";
const defaultSub = heartSub ? heartSub.innerHTML : "I will always be by your side 💕";

const startOverlay = document.getElementById("startOverlay");
const startButton = document.getElementById("startButton");
const controlCenter = document.getElementById("controlCenter");
const activeWordDisplay = document.getElementById("activeWordDisplay");
const playPauseMusicBtn = document.getElementById("playPauseMusicBtn");
const musicPlayIcon = document.getElementById("musicPlayIcon");
const musicMuteIcon = document.getElementById("musicMuteIcon");
const replayBtn = document.getElementById("replayBtn");
const settingsBtn = document.getElementById("settingsBtn");
const settingsModal = document.getElementById("settingsModal");
const saveSettingsBtn = document.getElementById("saveSettingsBtn");
const closeSettingsBtn = document.getElementById("closeSettingsBtn");
const bgAudio = document.getElementById("bgAudio");

// Inputs
const textInput1 = document.getElementById("textInput1");
const textInput2 = document.getElementById("textInput2");
const textInput3 = document.getElementById("textInput3");
const textInput4 = document.getElementById("textInput4");
const speedSlider = document.getElementById("speedSlider");
const speedVal = document.getElementById("speedVal");
const musicSelect = document.getElementById("musicSelect");

// --- SILENT AUDIO SYNTH ---
class CozySynth {
    constructor() {
        this.ctx = null;
        this.isActive = false;
    }
    init() { }
    playNote() { }
    playTransitionChime() { }
    startSequence() { }
    stopSequence() { }
}
const synth = new CozySynth();

// --- 3D PARALLAX MATRIX ENGINE ---
const wordDataset = ["ILOVEYOU", "SAYANG", "LOVE", "YOU", "❤", "💕", "HEART", "CINTA"];

class WordDrop {
    constructor(x, canvasHeight) {
        this.x = x;
        this.canvasHeight = canvasHeight;
        this.reset();
        this.y = Math.random() * (canvasHeight + 300) - 100;
    }

    reset() {
        this.y = Math.random() * -150;
        this.depth = 0.25 + Math.random() * 0.75; // 3D Depth parameter

        this.fontSize = Math.floor(15 * this.depth);
        this.speed = (0.6 + Math.random() * 1.2) * this.depth * 2.8;
        this.opacity = (0.12 + Math.random() * 0.38) * this.depth;

        const rawWord = wordDataset[Math.floor(Math.random() * wordDataset.length)];
        this.word = rawWord.split("");
    }

    draw() {
        ctx.font = `600 ${this.fontSize}px 'Space Mono', monospace`;

        for (let i = 0; i < this.word.length; i++) {
            const charOpacity = this.opacity * Math.max(0.08, 1 - i / this.word.length);
            ctx.fillStyle = `rgba(255, 42, 141, ${charOpacity})`;

            const drawY = this.y - i * this.fontSize * 1.25;

            if (drawY > -20 && drawY < this.canvasHeight + 20) {
                ctx.fillText(this.word[i], this.x, drawY);
            }
        }

        this.y += this.speed;

        const tailY = this.y - this.word.length * this.fontSize * 1.25;
        if (tailY > this.canvasHeight + 20) {
            this.reset();
        }
    }
}

let columns = [];

function initMatrix() {
    columns = [];
    const numColumns = Math.floor(canvas.width / 18);
    for (let i = 0; i < numColumns; i++) {
        columns.push(new WordDrop(i * 18, canvas.height));
    }
}

// --- OFF-SCREEN SCANNING FOR TARGET SHAPES/TEXT ---
const offscreenCanvas = document.createElement("canvas");
const offCtx = offscreenCanvas.getContext("2d");

// Grid settings (Perfect resolution for a neat, elegant dot grid size)
const gridCols = 80;
const gridRows = 45;
let cellWidth = 0;
let cellHeight = 0;
let dotGrid = [];

// Floating particles for transition effects
let particles = [];

class Particle {
    constructor(x, y, color) {
        this.x = x;
        this.y = y;
        this.vx = (Math.random() - 0.5) * 6;
        this.vy = (Math.random() - 0.7) * 4 - 0.5; // gentle upward drift
        this.radius = 1.5 + Math.random() * 2.5;
        this.alpha = 1.0;
        this.color = color;
        this.decay = 0.015 + Math.random() * 0.025;
    }

    update() {
        this.x += this.vx;
        this.y += this.vy;
        this.alpha -= this.decay;
    }

    draw() {
        ctx.save();
        ctx.globalAlpha = this.alpha;
        ctx.shadowBlur = 10;
        ctx.shadowColor = this.color;
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }
}

// Trigger explosion from active dots
function explodeActiveDots(color) {
    dotGrid.forEach(dot => {
        if (dot.active) {
            for (let i = 0; i < 2; i++) {
                particles.push(new Particle(dot.x, dot.y, color));
            }
        }
    });
}

// --- CLASSIC FLYING PARTICLE HEART IMPLEMENTATION (from index1.html) ---
class Point {
    constructor(x = 0, y = 0) {
        this.x = x;
        this.y = y;
    }
    clone() {
        return new Point(this.x, this.y);
    }
    length(length) {
        if (typeof length === "undefined") {
            return Math.sqrt(this.x * this.x + this.y * this.y);
        }
        this.normalize();
        this.x *= length;
        this.y *= length;
        return this;
    }
    normalize() {
        const len = this.length();
        if (len !== 0) {
            this.x /= len;
            this.y /= len;
        }
        return this;
    }
}

class HeartParticle {
    constructor() {
        this.position = new Point();
        this.velocity = new Point();
        this.acceleration = new Point();
        this.age = 0;
    }
    initialize(x, y, dx, dy) {
        this.position.x = x;
        this.position.y = y;
        this.velocity.x = dx;
        this.velocity.y = dy;
        this.acceleration.x = dx * -0.75; // settings.particles.effect
        this.acceleration.y = dy * -0.75;
        this.age = 0;
    }
    update(deltaTime) {
        this.position.x += this.velocity.x * deltaTime;
        this.position.y += this.velocity.y * deltaTime;
        this.velocity.x += this.acceleration.x * deltaTime;
        this.velocity.y += this.acceleration.y * deltaTime;
        this.age += deltaTime;
    }
    draw(context, image) {
        function ease(t) {
            return --t * t * t + 1;
        }
        const size = image.width * ease(this.age / 2.0); // duration = 2.0
        context.save();
        context.globalAlpha = Math.max(0, 1 - this.age / 2.0);
        context.drawImage(
            image,
            this.position.x - size / 2,
            this.position.y - size / 2,
            size,
            size
        );
        context.restore();
    }
}

class HeartParticlePool {
    constructor(length) {
        this.particles = new Array(length);
        for (let i = 0; i < length; i++) {
            this.particles[i] = new HeartParticle();
        }
        this.firstActive = 0;
        this.firstFree = 0;
        this.duration = 2.0;
    }
    add(x, y, dx, dy) {
        this.particles[this.firstFree].initialize(x, y, dx, dy);
        this.firstFree++;
        if (this.firstFree === this.particles.length) this.firstFree = 0;
        if (this.firstActive === this.firstFree) this.firstActive++;
        if (this.firstActive === this.particles.length) this.firstActive = 0;
    }
    update(deltaTime) {
        if (this.firstActive < this.firstFree) {
            for (let i = this.firstActive; i < this.firstFree; i++) {
                this.particles[i].update(deltaTime);
            }
        }
        if (this.firstFree < this.firstActive) {
            for (let i = this.firstActive; i < this.particles.length; i++) {
                this.particles[i].update(deltaTime);
            }
            for (let i = 0; i < this.firstFree; i++) {
                this.particles[i].update(deltaTime);
            }
        }
        while (
            this.particles[this.firstActive].age >= this.duration &&
            this.firstActive !== this.firstFree
        ) {
            this.firstActive++;
            if (this.firstActive === this.particles.length) this.firstActive = 0;
        }
    }
    draw(context, image) {
        if (this.firstActive < this.firstFree) {
            for (let i = this.firstActive; i < this.firstFree; i++) {
                this.particles[i].draw(context, image);
            }
        }
        if (this.firstFree < this.firstActive) {
            for (let i = this.firstActive; i < this.particles.length; i++) {
                this.particles[i].draw(context, image);
            }
            for (let i = 0; i < this.firstFree; i++) {
                this.particles[i].draw(context, image);
            }
        }
    }
}

// Particle pool for the classic heart (500 maximum particles)
const heartPool = new HeartParticlePool(500);
let heartTextureImage;

function createHeartTexture() {
    const textureCanvas = document.createElement("canvas");
    const textureCtx = textureCanvas.getContext("2d");
    const size = 45; // particle size (diperbesar dari 30 agar lebih terlihat jelas)
    textureCanvas.width = size;
    textureCanvas.height = size;

    function to(t) {
        const x = 16 * Math.pow(Math.sin(t), 3);
        const y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);

        return {
            x: size / 2 + (x * size) / 38,
            y: size / 2 - (y * size) / 38
        };
    }

    textureCtx.beginPath();
    let t = -Math.PI;
    let p = to(t);
    textureCtx.moveTo(p.x, p.y);
    while (t < Math.PI) {
        t += 0.01;
        p = to(t);
        textureCtx.lineTo(p.x, p.y);
    }
    textureCtx.closePath();
    textureCtx.fillStyle = "#ff2a8d"; // Aesthetic pink
    textureCtx.fill();

    heartTextureImage = new Image();
    heartTextureImage.src = textureCanvas.toDataURL();
}

// --- SETUP CANVAS & SQUARED GRID ---
function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    pinkboard.width = window.innerWidth;
    pinkboard.height = window.innerHeight;

    // PERFECT SQUARES grid cells: makes letters not stretch horizontally
    cellWidth = Math.min(canvas.width / gridCols, canvas.height / gridRows);
    cellHeight = cellWidth;

    // Centering offsets
    const startX = (canvas.width - gridCols * cellWidth) / 2;
    const startY = (canvas.height - gridRows * cellHeight) / 2;

    initMatrix();

    // Rebuild grid cell coordinates centered in viewport
    dotGrid = [];
    for (let r = 0; r < gridRows; r++) {
        for (let c = 0; c < gridCols; c++) {
            dotGrid.push({
                r: r,
                c: c,
                x: startX + c * cellWidth + cellWidth / 2,
                y: startY + r * cellHeight + cellHeight / 2,
                active: false,
                color: "#ffffff",
                pulse: Math.random() * Math.PI
            });
        }
    }

    if (state.currentPhase !== "idle" && state.currentPhase !== "heart") {
        renderPhaseMask(state.currentPhase);
    }
}

// Draw text on hidden canvas and extract alpha map
// Uses Google Montserrat for beautiful bold character geometries in LED dots.
function scanTextGrid(text, isPink = false) {
    offscreenCanvas.width = gridCols;
    offscreenCanvas.height = gridRows;

    offCtx.clearRect(0, 0, gridCols, gridRows);
    offCtx.fillStyle = "#ffffff";

    // Proportional shrunken font sizes for clean centered bounds in 80x45 grid
    let fontSize = 11.0;
    if (text.length > 5) fontSize = 8.5;
    if (text.length > 8) fontSize = 7.0;

    offCtx.font = `900 ${fontSize}px 'Montserrat', sans-serif`;
    offCtx.textAlign = "center";
    offCtx.textBaseline = "middle";

    offCtx.fillText(text, gridCols / 2, gridRows / 2);

    const imgData = offCtx.getImageData(0, 0, gridCols, gridRows);
    const data = imgData.data;

    dotGrid.forEach(dot => {
        const idx = (dot.r * gridCols + dot.c) * 4;
        const alpha = data[idx + 3];
        dot.active = alpha > 120;
        dot.color = isPink ? "rgba(255, 0, 127, 0.95)" : "rgba(255, 255, 255, 0.95)";
    });
}

// Clear all active dots
function clearGridMask() {
    dotGrid.forEach(dot => {
        dot.active = false;
    });
}

// Get raw word or number string corresponding to the current phase
function getPhaseString(phase) {
    switch (phase) {
        case "countdown-3": return "3";
        case "countdown-2": return "2";
        case "countdown-1": return "1";
        case "word-1": return state.words[0];
        case "word-2": return state.words[1];
        case "word-3": return state.words[2];
        case "word-4": return state.words[3];
        default: return "";
    }
}

// Map the phases to offscreen scans
function renderPhaseMask(phase) {
    clearGridMask();
    const isPink = (phase === "word-4");
    const str = getPhaseString(phase);
    if (str) {
        scanTextGrid(str, isPink);
    }
}

// Draw the beating heart using classic flying particle system (from index1.html)
function drawClassicBeatingHeart(deltaTime) {
    const cx = pinkboard.width / 2;
    const cy = pinkboard.height / 2; // Exact center

    // Scale untuk memperbesar bentuk hati secara keseluruhan (diperbesar dari 0.0125 ke 0.022)
    const scale = Math.min(pinkboard.width, pinkboard.height) * 0.022;

    // Generate new flying heart particles along the shape (250 particles/sec)
    const amount = (500 / 2.0) * deltaTime;
    for (let i = 0; i < amount; i++) {
        const t = Math.PI - 2 * Math.PI * Math.random();

        // Heart coordinates
        const x = 16 * Math.pow(Math.sin(t), 3) * scale;
        const y = (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t) + 2.5) * scale;

        const pos = new Point(x, y);
        const dir = pos.clone().length(100); // Velocity magnitude

        heartPool.add(
            cx + pos.x,
            cy - pos.y,
            dir.x,
            -dir.y
        );
    }

    // Update and draw particles from the pool on pinkCtx
    pinkCtx.clearRect(0, 0, pinkboard.width, pinkboard.height);
    heartPool.update(deltaTime);
    heartPool.draw(pinkCtx, heartTextureImage);
}

// --- ANIMATION SEQUENCE ENGINE ---
let phaseTimer = null;

function transitionToPhase(nextPhase) {
    let currentColor = "rgba(255, 255, 255, 0.9)";
    if (state.currentPhase === "word-4") {
        currentColor = "rgba(255, 0, 127, 0.95)";
    }

    // Trigger transition particles explosion from current active dots
    explodeActiveDots(currentColor);

    state.currentPhase = nextPhase;

    if (nextPhase === "heart") {
        clearGridMask();

        // Show dedicated classic particle heart canvas and namebox
        pinkboard.classList.remove("hidden");
        heartNamebox.classList.remove("hidden");

        // Handle namebox texts: Default is the initial text from index.html
        if (state.words[0] === "You" && state.words[1] === "Are" && state.words[2] === "My" && state.words[3] === "Love") {
            heartTitle.innerHTML = defaultTitle;
            heartSub.innerHTML = defaultSub;
        } else {
            // Custom words if edited in settings
            heartTitle.innerHTML = `${state.words[0]} ❤️ ${state.words[1]}`;
            heartSub.innerHTML = `${state.words[2]} ${state.words[3]} 💕`;
        }

        // Trigger CSS fade-in animation for the message subtitle
        heartSub.classList.remove("fade-in");
        void heartSub.offsetWidth; // force layout recalculation
        heartSub.classList.add("fade-in");

    } else {
        // Hide overlay elements during countdown/words
        pinkboard.classList.add("hidden");
        heartNamebox.classList.add("hidden");
        renderPhaseMask(nextPhase);
    }

    // Update bottom status HUD
    let hudText = "";
    switch (nextPhase) {
        case "countdown-3": hudText = "PENGHITUNGAN MUNDUR: 3"; break;
        case "countdown-2": hudText = "PENGHITUNGAN MUNDUR: 2"; break;
        case "countdown-1": hudText = "PENGHITUNGAN MUNDUR: 1"; break;
        case "word-1": hudText = `MENAMPILKAN: "${state.words[0]}"`; break;
        case "word-2": hudText = `MENAMPILKAN: "${state.words[1]}"`; break;
        case "word-3": hudText = `MENAMPILKAN: "${state.words[2]}"`; break;
        case "word-4": hudText = `MENAMPILKAN: "${state.words[3]}"`; break;
        case "heart": hudText = "❤ SELAMANYA ❤"; break;
    }
    activeWordDisplay.textContent = hudText;
}

function startSequence() {
    clearTimeout(phaseTimer);
    particles = [];
    clearGridMask();

    // Hide classic elements on restart
    pinkboard.classList.add("hidden");
    heartNamebox.classList.add("hidden");
    pinkCtx.clearRect(0, 0, pinkboard.width, pinkboard.height);

    transitionToPhase("countdown-3");

    phaseTimer = setTimeout(() => {
        transitionToPhase("countdown-2");

        phaseTimer = setTimeout(() => {
            transitionToPhase("countdown-1");

            phaseTimer = setTimeout(() => {
                transitionToPhase("word-1");

                phaseTimer = setTimeout(() => {
                    transitionToPhase("word-2");

                    phaseTimer = setTimeout(() => {
                        transitionToPhase("word-3");

                        phaseTimer = setTimeout(() => {
                            transitionToPhase("word-4");

                            phaseTimer = setTimeout(() => {
                                transitionToPhase("heart");
                            }, 1800);
                        }, 1800);
                    }, 1800);
                }, 1800);
            }, 1500);
        }, 1500);
    }, 1500);
}

// --- MAIN LOOP ---
let lastTime = Date.now() / 1000;

function animate() {
    const newTime = Date.now() / 1000;
    const deltaTime = newTime - lastTime;
    lastTime = newTime;

    // 1. Draw slightly transparent black overlay for matrix rain fading trails on main canvas
    ctx.fillStyle = "rgba(8, 2, 13, 0.16)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // 2. Draw vertical word-based matrix falling drops (with 3D Parallax!)
    columns.forEach(drop => drop.draw());

    // 3. Draw active LED glowing dots (if not in heart phase)
    if (state.currentPhase !== "heart") {
        dotGrid.forEach(dot => {
            if (dot.active) {
                dot.pulse += 0.08;

                ctx.save();
                ctx.shadowBlur = 12;
                ctx.shadowColor = dot.color;
                ctx.fillStyle = dot.color;

                ctx.beginPath();
                const rad = cellWidth * 0.35;
                ctx.arc(dot.x, dot.y, Math.max(2, rad), 0, Math.PI * 2);
                ctx.fill();
                ctx.restore();
            }
        });
    } else {
        // Draw the classic flying particle heart on pinkCtx
        drawClassicBeatingHeart(deltaTime);
    }

    // 4. Update and draw transition explosion particles
    for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.update();
        p.draw();
        if (p.alpha <= 0) {
            particles.splice(i, 1);
        }
    }

    // Loop
    requestAnimationFrame(animate);
}

// --- AUDIO CONTROLLER (Muted) ---
function toggleMusic(play) {
    state.musicPlaying = false;
    musicPlayIcon.classList.add("hidden");
    musicMuteIcon.classList.add("hidden");
    bgAudio.pause();
}

// --- EVENT LISTENERS ---

// Window Resize
window.addEventListener("resize", resizeCanvas);

// Start Button click
startButton.addEventListener("click", () => {
    startOverlay.classList.add("hidden");
    controlCenter.classList.remove("hidden");
    toggleMusic(false); // Music disabled/silent
    startSequence();
});

// Replay button click
replayBtn.addEventListener("click", () => {
    startSequence();
});

// Music Toggle (Muted)
playPauseMusicBtn.addEventListener("click", () => {
    toggleMusic(false);
});

// Settings Open
settingsBtn.addEventListener("click", () => {
    textInput1.value = state.words[0];
    textInput2.value = state.words[1];
    textInput3.value = state.words[2];
    if (textInput4) textInput4.value = state.words[3] || "";
    speedSlider.value = state.speed;
    musicSelect.value = state.audioSelected;
    settingsModal.classList.remove("modal-hidden");
});

// Settings Cancel
closeSettingsBtn.addEventListener("click", () => {
    settingsModal.classList.add("modal-hidden");
});

// Settings Save
saveSettingsBtn.addEventListener("click", () => {
    state.words[0] = textInput1.value.trim() || "You";
    state.words[1] = textInput2.value.trim() || "Are";
    state.words[2] = textInput3.value.trim() || "My";
    state.words[3] = (textInput4 ? textInput4.value.trim() : "") || "Love";

    state.speed = parseInt(speedSlider.value);
    columns.forEach(col => {
        col.speed = (0.7 + Math.random() * 1.3) * (state.speed / 30) * 2.8;
    });

    settingsModal.classList.add("modal-hidden");
    startSequence();
});

// Speed slider text HUD
speedSlider.addEventListener("input", (e) => {
    const val = parseInt(e.target.value);
    if (val < 20) speedVal.textContent = "Lambat";
    else if (val > 45) speedVal.textContent = "Cepat";
    else speedVal.textContent = "Sedang";
});

// Initial Setup
createHeartTexture();
resizeCanvas();
animate();

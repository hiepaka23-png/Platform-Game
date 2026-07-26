const SCALE = 20;
const MAX_STEP = 0.05;
const GRAVITY = 30;

// Hiệu ứng tuyết rơi full màn hình
const snowLayer = document.getElementById("snow-layer");
for (let i = 0; i < 80; i++) {
    let flake = document.createElement("div");
    flake.className = "snowflake";
    let size = Math.random() * 4 + 2;
    flake.style.width = size + "px";
    flake.style.height = size + "px";
    flake.style.left = Math.random() * window.innerWidth + "px";
    flake.style.top = (Math.random() * -window.innerHeight) + "px";
    flake.style.animationDuration = (Math.random() * 3 + 2) + "s";
    flake.style.animationDelay = (Math.random() * 5) + "s";
    snowLayer.appendChild(flake);
}

// --- HỆ THỐNG ÂM THANH WEB AUDIO API ---
let audioCtx = null;

function initAudio() {
    if (!audioCtx) {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    } else if (audioCtx.state === 'suspended') {
        audioCtx.resume();
    }
}

function playJumpSound(isDouble = false) {
    initAudio();
    if (!audioCtx) return;
    let osc = audioCtx.createOscillator();
    let gain = audioCtx.createGain();
    osc.connect(gain);
    gain.connect(audioCtx.destination);

    let startFreq = isDouble ? 500 : 300;
    let endFreq = isDouble ? 800 : 500;

    osc.frequency.setValueAtTime(startFreq, audioCtx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(endFreq, audioCtx.currentTime + 0.15);

    gain.gain.setValueAtTime(0.15, audioCtx.currentTime);
    gain.gain.linearRampToValueAtTime(0.01, audioCtx.currentTime + 0.15);

    osc.start();
    osc.stop(audioCtx.currentTime + 0.15);
}

function playCoinSound() {
    initAudio();
    if (!audioCtx) return;
    let osc = audioCtx.createOscillator();
    let gain = audioCtx.createGain();
    osc.connect(gain);
    gain.connect(audioCtx.destination);

    osc.frequency.setValueAtTime(900, audioCtx.currentTime);
    osc.frequency.setValueAtTime(1300, audioCtx.currentTime + 0.08);

    gain.gain.setValueAtTime(0.2, audioCtx.currentTime);
    gain.gain.linearRampToValueAtTime(0.01, audioCtx.currentTime + 0.2);

    osc.start();
    osc.stop(audioCtx.currentTime + 0.2);
}

function playDeathSound() {
    initAudio();
    if (!audioCtx) return;
    let osc = audioCtx.createOscillator();
    let gain = audioCtx.createGain();
    osc.connect(gain);
    gain.connect(audioCtx.destination);

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(220, audioCtx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(60, audioCtx.currentTime + 0.3);

    gain.gain.setValueAtTime(0.25, audioCtx.currentTime);
    gain.gain.linearRampToValueAtTime(0.01, audioCtx.currentTime + 0.3);

    osc.start();
    osc.stop(audioCtx.currentTime + 0.3);
}

function playWinSound() {
    initAudio();
    if (!audioCtx) return;
    let now = audioCtx.currentTime;
    [523.25, 659.25, 783.99, 1046.50].forEach((freq, i) => {
        let osc = audioCtx.createOscillator();
        let gain = audioCtx.createGain();
        osc.connect(gain);
        gain.connect(audioCtx.destination);

        osc.frequency.setValueAtTime(freq, now + i * 0.08);
        gain.gain.setValueAtTime(0.2, now + i * 0.08);
        gain.gain.linearRampToValueAtTime(0.01, now + i * 0.08 + 0.15);

        osc.start(now + i * 0.08);
        osc.stop(now + i * 0.08 + 0.15);
    });
}
// --------------------------------------

const GAME_LEVELS = [
    {
        difficulty: "Khởi Động Nhẹ", class: "diff-easy", plan: `
......................................................................
..#................o...............................#.................#
..#................................................#.................#
..#.....................................#.#..........................#
..#................................................#.................#
..#.@......##......o.....##..............o.........#..o...........o..#
..####+++++++++++++##++++++++++++#+++++#+#+#++++#++#++#++++###+#######
......................................................................` },

    {
        difficulty: "Dễ", class: "diff-med", plan: `
.............................................+..................................
..#..........................................#+#+#+#+#+#+#.....................#
..#.......................#....................................................#
..#.................#..........................................................#
..#............#...................o........#+#+#+#+#+#+#+#....................#
..#.@.....#........................#.......##++++++++++++++++++#...........o...#
..####+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#########
................................................................................` },

    {
        difficulty: "Dễ x2", class: "diff-med", plan: `
.....................................................................................
..#@........................................#.......................................#
..#........................................o#.......o........o....................o.#
..#.........................o.............###............+..........................#
..#............o...........###...........................+..........................#
..#...........###................................+.......+........o........o........#
..#++##++++###++++++++++++++++++++++++###+++++++#+++++++#+#++++++###++++++###++++####
.....................................................................................` },

    {
        difficulty: "Dễ Vãi Lúa!", class: "diff-hard", plan: `
......................................................................................................
..#...............+.......+..........................................................................#
..#...........#.......#.......#.......o...................................o..........................#
..#..................................###.................................###.........................#
..#..............................................................#................................o..#
..#.@.............o.......o.......o...................o..............................................#
..#####+++#+++++++#+++++++#+++++++#+++++++++++++++++#####+++++++++++++++++++++++++++++++#####+++++++++########
......................................................................................................` },

    {
        difficulty: "Sắp Làm Được Rồi!", class: "diff-extreme", plan: `
..........................................................................................................
..#....................................+......o+.........................................................#
..#...........................o........+..+...#+..........o............o..............o..................#
..#..........................###.......+o.+.#+++.........###...........##............###...........oooooo#
..#....................................+#.+....+...................................................oooooo#
..#.@..............................................................................................oooooo#
..####+++++####++++++++++++#####################++++++####+++++++++++++++++++++++++####+++++++++++#######
..........................................................................................................` },

    {
        difficulty: "AMAZING! GOOD JOB", class: "diff-special", plan: `
...................................................................................................................................
..#...............................................................................................................................#
..#...............................................................................................................................#
..#...............................................................................................................................#
..#.............................................................................................................................C.#
..#.@.............................................................................................................................#
..#################################################################################################################################
...................................................................................................................................` }
];

class Player {
    constructor(x, y) {
        this.type = "player";
        this.x = x; this.y = y;
        this.vx = 0; this.vy = 0;
        this.width = 0.8; this.height = 0.8;
        this.speed = 6.5;
        this.jumpSpeed = 15;
        this.jumps = 0;
        this.prevUp = false;
        this.isDoubleJumping = false;
        this.isRoasted = false;
    }

    update(dt, level, keys) {
        if (this.isRoasted) return;
        this.moveX(dt, level, keys);
        this.moveY(dt, level, keys);
    }

    moveX(dt, level, keys) {
        this.vx = 0;
        if (keys.ArrowLeft) this.vx -= this.speed;
        if (keys.ArrowRight) this.vx += this.speed;
        let newBox = { x: this.x + this.vx * dt, y: this.y, width: this.width, height: this.height };
        if (!touches(level, newBox, "wall")) {
            this.x = newBox.x;
        }
    }

    moveY(dt, level, keys) {
        let groundCheck = { x: this.x, y: this.y + 0.01, width: this.width, height: this.height };
        let grounded = touches(level, groundCheck, "wall");
        if (grounded) {
            this.jumps = 0;
            this.isDoubleJumping = false;
        }
        let justPressedUp = keys.ArrowUp && !this.prevUp;
        this.prevUp = keys.ArrowUp;
        if (justPressedUp) {
            if (grounded) {
                this.vy = -this.jumpSpeed;
                this.jumps = 1;
                playJumpSound(false);
            } else if (this.jumps === 1) {
                this.vy = -this.jumpSpeed * 1.15;
                this.jumps = 2;
                this.isDoubleJumping = true;
                playJumpSound(true);
            }
        }
        let nextVy = this.vy + GRAVITY * dt;
        let newBox = { x: this.x, y: this.y + nextVy * dt, width: this.width, height: this.height };
        if (touches(level, newBox, "wall")) {
            this.vy = 0;
            if (nextVy > 0) {
                this.y = Math.ceil(this.y + this.height) - this.height;
            } else {
                this.y = Math.floor(this.y);
            }
        } else {
            this.vy = nextVy;
            this.y = newBox.y;
        }
    }
}

class Item {
    constructor(x, y, type) {
        this.type = type;
        this.width = (type === "crown") ? 0.8 : 0.6;
        this.height = (type === "crown") ? 0.8 : 0.6;
        this.x = x + 0.2; this.y = y + 0.2;
    }
    update(dt, level, keys) { }
}

class Level {
    constructor(plan) {
        let rows = plan.trim().split(/\r?\n/).map(l => [...l]);
        this.height = rows.length;
        this.width = rows[0].length;
        this.actors = [];
        this.totalCoins = 0;
        this.grid = rows.map((row, y) => {
            return row.map((ch, x) => {
                if (ch == "@") {
                    this.actors.push(new Player(x, y));
                    return "empty";
                } else if (ch == "o") {
                    this.actors.push(new Item(x, y, "coin"));
                    this.totalCoins++;
                    return "empty";
                } else if (ch == "C") {
                    this.actors.push(new Item(x, y, "crown"));
                    this.totalCoins++;
                    return "empty";
                } else if (ch == "+") return "lava";
                else if (ch == "#") return "wall";
                return "empty";
            });
        });
    }
}

function touches(level, box, type) {
    let xStart = Math.floor(box.x), xEnd = Math.ceil(box.x + box.width);
    let yStart = Math.floor(box.y), yEnd = Math.ceil(box.y + box.height);
    for (let y = yStart; y < yEnd; y++) {
        for (let x = xStart; x < xEnd; x++) {
            let isOutside = x < 0 || x >= level.width || y < 0 || y >= level.height;
            let here = isOutside ? "wall" : level.grid[y][x];
            if (here == type) return true;
        }
    }
    return false;
}

const keys = { ArrowLeft: false, ArrowRight: false, ArrowUp: false };
window.addEventListener("keydown", e => {
    initAudio();
    if (keys.hasOwnProperty(e.key)) {
        keys[e.key] = true;
        e.preventDefault();
    }
});
window.addEventListener("keyup", e => {
    if (keys.hasOwnProperty(e.key)) keys[e.key] = false;
});

let powerupTimer = null;
function showPowerupMessage(msg, color) {
    let dom = document.getElementById("powerup-msg");
    dom.innerText = msg;
    dom.style.color = color;
    if (powerupTimer) clearTimeout(powerupTimer);
    powerupTimer = setTimeout(() => { dom.innerText = ""; }, 1500);
}

function updateGame(level, dt) {
    let player = level.actors.find(a => a.type === "player");
    if (!player) return "playing";

    if (player.isRoasted) return "lost";

    level.actors.forEach(actor => {
        if (actor.update) actor.update(dt, level, keys);
    });

    if (touches(level, player, "lava")) {
        player.isRoasted = true;
        playDeathSound();
        showPowerupMessage("🍗 HƠI NÓNG QUÁ THÌ PHẢI !", "#FF4500");
        return "lost";
    }

    let hitCrown = false;
    level.actors = level.actors.filter(actor => {
        if (actor.type === "player") return true;
        let overlapX = player.x + player.width > actor.x && player.x < actor.x + actor.width;
        let overlapY = player.y + player.height > actor.y && player.y < actor.y + actor.height;
        if ((actor.type === "coin" || actor.type === "crown") && overlapX && overlapY) {
            playCoinSound();
            if (actor.type === "crown") hitCrown = true;
            return false;
        }
        return true;
    });
    if (hitCrown) {
        playWinSound();
        return "crown_won";
    }
    let currentCoins = level.actors.filter(a => a.type === "coin" || a.type === "crown").length;
    if (currentCoins === 0) {
        playWinSound();
        return "won";
    }
    return "playing";
}

const gameDOM = document.getElementById("game");
const worldLayerDOM = document.getElementById("world-layer");
const levelInfoDOM = document.getElementById("level-info");
const coinCounterDOM = document.getElementById("coin-counter");
const menuOverlayDOM = document.getElementById("menu-overlay");
const levelGridDOM = document.getElementById("level-grid");
const btnStartDOM = document.getElementById("btn-start");
const btnContinueDOM = document.getElementById("btn-continue");

const mainMenuDOM = document.getElementById("main-menu");
const charSelectScreenDOM = document.getElementById("char-select-screen");
const btnOpenCharDOM = document.getElementById("btn-open-char");
const btnBackMenuDOM = document.getElementById("btn-back-menu");
const charPromptTextDOM = document.getElementById("char-prompt-text");

let bgLayer = null;
let selectedChar = "cow";
let selectedCharName = "con bò";

btnOpenCharDOM.addEventListener("click", () => {
    initAudio();
    mainMenuDOM.style.display = "none";
    charSelectScreenDOM.style.display = "flex";
    charPromptTextDOM.innerText = "Bạn là con...";
});

btnBackMenuDOM.addEventListener("click", () => {
    initAudio();
    charSelectScreenDOM.style.display = "none";
    mainMenuDOM.style.display = "block";
});

document.querySelectorAll('.char-option-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
        initAudio();
        selectedChar = e.target.getAttribute('data-char');
        selectedCharName = e.target.getAttribute('data-name');
        charPromptTextDOM.innerText = `Haha, mình biết bạn là ${selectedCharName} mà.`;
        setTimeout(() => {
            charSelectScreenDOM.style.display = "none";
            mainMenuDOM.style.display = "block";
        }, 1200);
    });
});

function updateHUD(level) {
    let lvl = GAME_LEVELS[levelIndex];
    levelInfoDOM.innerHTML = `Màn: ${levelIndex + 1}/${GAME_LEVELS.length} &nbsp;|&nbsp; <span class="${lvl.class}">${lvl.difficulty}</span>`;
    let coinsLeft = level.actors.filter(a => a.type === "coin" || a.type === "crown").length;
    let coinsCollected = level.totalCoins - coinsLeft;
    coinCounterDOM.innerText = (levelIndex === 5) ? `👑 Vương Miện` : `🪙 ${coinsCollected} / ${level.totalCoins}`;
}

function updateCamera(player, level) {
    let center = player.x * SCALE + (player.width * SCALE) / 2;
    let scrollLeft = center - gameDOM.clientWidth / 2;
    let maxScroll = level.width * SCALE - gameDOM.clientWidth;
    if (scrollLeft < 0) scrollLeft = 0;
    if (scrollLeft > maxScroll) scrollLeft = maxScroll;
    gameDOM.scrollLeft = scrollLeft;

    menuOverlayDOM.style.left = scrollLeft + "px";
}

function draw(level) {
    if (!bgLayer) {
        worldLayerDOM.innerHTML = "";
        bgLayer = document.createElement("div");
        bgLayer.style.position = "absolute";
        bgLayer.style.width = (level.width * SCALE) + "px";
        bgLayer.style.height = (level.height * SCALE) + "px";
        level.grid.forEach((row, y) => {
            row.forEach((type, x) => {
                if (type !== "empty") {
                    let el = document.createElement("div");
                    el.className = "actor " + type;
                    el.style.width = el.style.height = SCALE + "px";
                    el.style.left = (x * SCALE) + "px";
                    el.style.top = (y * SCALE) + "px";
                    bgLayer.appendChild(el);
                }
            });
        });
        worldLayerDOM.appendChild(bgLayer);
    }

    worldLayerDOM.querySelectorAll(".player, .coin, .crown").forEach(a => a.remove());

    let playerNode = null;
    level.actors.forEach(actor => {
        let el = document.createElement("div");
        el.className = "actor " + actor.type;
        el.style.width = (actor.width * SCALE) + "px";
        el.style.height = (actor.height * SCALE) + "px";
        el.style.left = (actor.x * SCALE) + "px";
        el.style.top = (actor.y * SCALE) + "px";

        if (actor.type === "crown") {
            el.classList.add("crown");
            el.innerText = "👑";
        }

        if (actor.type === "player") {
            playerNode = actor;

            if (actor.isRoasted) {
                el.innerText = "🍗";
                el.style.filter = "drop-shadow(0 0 10px #FF4500) brightness(1.3)";
                el.style.transform = "scale(1.2) rotate(15deg)";
            } else {
                if (actor.isDoubleJumping) {
                    el.style.filter = "hue-rotate(270deg) brightness(1.5)";
                }
                el.classList.add("player-emoji");
                if (selectedChar === "cow") el.innerText = "🐮";
                if (selectedChar === "pig") el.innerText = "🐷";
                if (selectedChar === "chicken") el.innerText = "🐔";
                if (selectedChar === "wolf") el.innerText = "🐺";
                if (selectedChar === "dragon") el.innerText = "🐉";
                if (selectedChar === "robot") el.innerText = "🤖";
            }
        }
        worldLayerDOM.appendChild(el);
    });

    if (playerNode) updateCamera(playerNode, level);
}

let levelIndex = 0;
let currentLevel = new Level(GAME_LEVELS[levelIndex].plan);
let status = "menu";
let lastTime = null;
let maxUnlockedLevel = 0;
let hasActiveGame = false;

updateHUD(currentLevel);

function buildLevelSelect() {
    levelGridDOM.innerHTML = "";
    GAME_LEVELS.forEach((lvl, i) => {
        let btn = document.createElement("button");
        btn.className = "level-btn";
        btn.innerText = (i === 5) ? "👑" : (i + 1);
        btn.disabled = i > maxUnlockedLevel;
        btn.title = lvl.difficulty;
        btn.addEventListener("click", () => {
            initAudio();
            startGame(i);
        });
        levelGridDOM.appendChild(btn);
    });
    btnContinueDOM.style.display = hasActiveGame ? "inline-block" : "none";
}

function showMenu() {
    status = "menu";
    lastTime = null;
    buildLevelSelect();
    menuOverlayDOM.style.display = "flex";
    mainMenuDOM.style.display = "block";
    charSelectScreenDOM.style.display = "none";

    if (hasActiveGame) {
        btnStartDOM.innerHTML = "🔄 CHƠI LẠI";
    } else {
        btnStartDOM.innerHTML = "▶ BẮT ĐẦU";
    }
}

function startGame(idx) {
    initAudio();
    levelIndex = idx;
    currentLevel = new Level(GAME_LEVELS[levelIndex].plan);
    bgLayer = null;
    status = "playing";
    lastTime = null;
    hasActiveGame = true;
    menuOverlayDOM.style.display = "none";
    updateHUD(currentLevel);
}

function resumeGame() {
    initAudio();
    status = "playing";
    lastTime = null;
    menuOverlayDOM.style.display = "none";
}

btnStartDOM.addEventListener("click", () => {
    initAudio();
    startGame(0);
});
btnContinueDOM.addEventListener("click", () => {
    initAudio();
    if (hasActiveGame) resumeGame();
});

window.addEventListener("keydown", e => {
    if (e.key === "Escape") {
        initAudio();
        if (status === "playing") {
            showMenu();
        } else if (status === "menu" && hasActiveGame) {
            resumeGame();
        }
    }
});

buildLevelSelect();

function runAnimation(time) {
    if (lastTime != null && status === "playing") {
        let dt = (time - lastTime) / 1000;
        if (dt > MAX_STEP) dt = MAX_STEP;
        status = updateGame(currentLevel, dt);
        updateHUD(currentLevel);
        draw(currentLevel);

        if (status === "crown_won") {
            setTimeout(() => {
                alert("Chúc mừng! Bạn đã tìm lại được chính mình!");
                hasActiveGame = false;
                showMenu();
            }, 300);
        } else if (status === "won") {
            levelIndex++;
            maxUnlockedLevel = Math.max(maxUnlockedLevel, Math.min(levelIndex, GAME_LEVELS.length - 1));
            document.getElementById("powerup-msg").innerText = "";
            if (levelIndex < GAME_LEVELS.length) {
                setTimeout(() => {
                    currentLevel = new Level(GAME_LEVELS[levelIndex].plan);
                    bgLayer = null;
                    status = "playing";
                    lastTime = null;
                }, 500);
            }
        } else if (status === "lost") {
            setTimeout(() => {
                document.getElementById("powerup-msg").innerText = "";
                currentLevel = new Level(GAME_LEVELS[levelIndex].plan);
                bgLayer = null;
                status = "playing";
                lastTime = null;
            }, 900);
        }
    }
    if (status === "playing") {
        lastTime = time;
    }
    requestAnimationFrame(runAnimation);
}

runAnimation();
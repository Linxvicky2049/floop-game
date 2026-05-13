// Game state
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const gameOverScreen = document.getElementById('game-over-screen');
const restartBtn = document.getElementById('restart-btn');
const scoreDisplay = document.getElementById('score-display');
const healthDisplay = document.getElementById('health-display');
const waveDisplay = document.getElementById('wave-display');
const narratorQuote = document.getElementById('narrator-quote');
const finalScore = document.getElementById('final-score');
const survivalTime = document.getElementById('survival-time');

let player;
let enemies = [];
let signals = [];
let effects;
let gameRunning = true;
let gameTime = 0;
let wave = 1;
let enemySpawnTimer = 0;
let enemySpawnRate = 120; // Spawn every 2 seconds initially

const keys = {};

// Narrator quotes
const narratorQuotes = {
    victory: [
        'Persistence detected.',
        'Anomaly sustained.',
        'Infection spreading.',
        'Error: Still alive.',
    ],
    death: [
        'Threat neutralized.',
        'Deletion successful.',
        'System restored.',
        'Process terminated.',
        'Threat level: adorable.',
    ]
};

function init() {
    player = new Player(canvas.width / 2, canvas.height / 2);
    enemies = [];
    signals = [];
    effects = new EffectsManager();
    gameRunning = true;
    gameTime = 0;
    wave = 1;
    enemySpawnTimer = 0;
    enemySpawnRate = 120;
    audioManager.init();
    gameOverScreen.classList.add('hidden');
}

function spawnSignals(count = 3) {
    for (let i = 0; i < count; i++) {
        const x = Math.random() * (canvas.width - 40) + 20;
        const y = Math.random() * (canvas.height - 40) + 20;
        signals.push(new SignalFragment(x, y, 10));
    }
}

function spawnEnemy() {
    const types = ['antivirus', 'firewall', 'packethound'];
    const randomSide = Math.random();
    let x, y;

    if (randomSide < 0.25) {
        x = Math.random() * canvas.width;
        y = -20;
    } else if (randomSide < 0.5) {
        x = Math.random() * canvas.width;
        y = canvas.height + 20;
    } else if (randomSide < 0.75) {
        x = -20;
        y = Math.random() * canvas.height;
    } else {
        x = canvas.width + 20;
        y = Math.random() * canvas.height;
    }

    const type = Math.random() < 0.5 ? 'antivirus' : (Math.random() < 0.7 ? 'firewall' : 'packethound');

    if (type === 'antivirus') {
        enemies.push(new AntivirusEye(x, y));
    } else if (type === 'firewall') {
        enemies.push(new FirewallBeam(x, y));
    } else {
        enemies.push(new PacketHound(x, y));
    }
}

function update() {
    if (!gameRunning) return;

    player.update(keys, canvas.width, canvas.height);

    // Update signals
    signals.forEach(signal => signal.update());

    // Collect signals
    signals = signals.filter(signal => {
        const distance = signal.getDistance(player.x, player.y);
        if (distance < player.width + signal.size + 10) {
            player.addScore(signal.value);
            effects.addParticles(signal.x, signal.y, '#00ff88', 15, 3);
            audioManager.playSound('collect');
            return false;
        }
        return true;
    });

    // Respawn signals if depleted
    if (signals.length < 5 && Math.random() < 0.05) {
        spawnSignals(1);
    }

    // Update enemies
    enemies.forEach(enemy => {
        enemy.update(player.x, player.y, canvas.width, canvas.height);
    });

    // Spawn enemies
    enemySpawnTimer++;
    if (enemySpawnTimer >= enemySpawnRate) {
        spawnEnemy();
        enemySpawnTimer = 0;
        enemySpawnRate = Math.max(60, enemySpawnRate - 2); // Speed up spawn rate
    }

    // Check collision with enemies
    enemies.forEach(enemy => {
        let collides = false;

        if (enemy.type === 'firewall') {
            const beamCollision = enemy.getCollisionRect();
            const playerCollision = {
                x: player.x - player.width,
                y: player.y - player.height,
                width: player.width * 2,
                height: player.height * 2
            };
            collides = checkCollision(playerCollision, beamCollision);
        } else {
            const dx = player.x - enemy.x;
            const dy = player.y - enemy.y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            collides = distance < player.width + enemy.size;
        }

        if (collides) {
            player.takeDamage();
            effects.addParticles(player.x, player.y, '#ff00ff', 20, 4);
            audioManager.playSound('damage');
        }
    });

    // Remove dead enemies
    enemies = enemies.filter(enemy => enemy.health > 0);

    effects.update();

    gameTime++;

    // Difficulty scaling
    if (gameTime % 300 === 0) {
        wave = Math.floor(gameTime / 300);
    }

    if (!player.isAlive()) {
        endGame();
    }
}

function draw() {
    // Clear canvas with fade effect
    ctx.fillStyle = '#0a0e27';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Background effects
    drawGrid(ctx, canvas.width, canvas.height);

    // Draw signals
    signals.forEach(signal => signal.draw(ctx));

    // Draw enemies
    enemies.forEach(enemy => enemy.draw(ctx));

    // Draw player
    player.draw(ctx);

    // Draw effects
    effects.draw(ctx);

    // CRT effect
    drawCRTEffect(ctx, canvas.width, canvas.height);
}

function updateUI() {
    scoreDisplay.textContent = `SCORE: ${player.score}`;
    healthDisplay.textContent = `HP: ${getHealthBar(player.health, player.maxHealth)}`;
    waveDisplay.textContent = `WAVE: ${wave}`;
}

function endGame() {
    gameRunning = false;
    audioManager.playSound('gameover');

    const deathQuotes = narratorQuotes.death;
    narratorQuote.textContent = deathQuotes[Math.floor(Math.random() * deathQuotes.length)];
    finalScore.textContent = player.score;
    survivalTime.textContent = Math.floor(gameTime / 60);
    gameOverScreen.classList.remove('hidden');
}

function gameLoop() {
    update();
    draw();
    updateUI();
    requestAnimationFrame(gameLoop);
}

// Event listeners
document.addEventListener('keydown', (e) => {
    keys[e.key] = true;
});

document.addEventListener('keyup', (e) => {
    keys[e.key] = false;
});

restartBtn.addEventListener('click', () => {
    init();
    gameLoop();
});

// Start game
init();
spawnSignals(5);
gameLoop();

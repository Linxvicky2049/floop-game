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
const leaderboardDisplay = document.getElementById('leaderboard');

let player;
let enemies = [];
let signals = [];
let effects;
let gameRunning = true;
let gameTime = 0;
let wave = 1;
let enemySpawnTimer = 0;
let enemySpawnRate = 120;
let boss = null;
let bossActive = false;
let mutationSystem;
let leaderboardManager;
let eventSystem;
let narrator;
let spectacleSystem;
let ghostSystem;
let lastMutations = [];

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
    mutationSystem = new MutationSystem();
    eventSystem = new EventSystem();
    narrator = new AInarrator();
    spectacleSystem = new SpectacleSystem();
    ghostSystem = new GhostSystem();
    ghostSystem.startRecording();
    gameRunning = true;
    gameTime = 0;
    wave = 1;
    enemySpawnTimer = 0;
    enemySpawnRate = 120;
    boss = null;
    bossActive = false;
    audioManager.init();
    gameOverScreen.classList.add('hidden');
    lastMutations = [];
}

function spawnSignals(count = 3) {
    for (let i = 0; i < count; i++) {
        const x = Math.random() * (canvas.width - 40) + 20;
        const y = Math.random() * (canvas.height - 40) + 20;
        signals.push(new SignalFragment(x, y, 10));
    }
}

function spawnEnemy() {
    const types = ['antivirus', 'firewall', 'packethound', 'memoryleak', 'timefracture'];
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

    // Weighted enemy selection
    const rand = Math.random();
    let type;
    if (rand < 0.35) type = 'antivirus';
    else if (rand < 0.6) type = 'firewall';
    else if (rand < 0.8) type = 'packethound';
    else if (rand < 0.9) type = 'memoryleak';
    else type = 'timefracture';

    if (type === 'antivirus') {
        enemies.push(new AntivirusEye(x, y));
    } else if (type === 'firewall') {
        enemies.push(new FirewallBeam(x, y));
    } else if (type === 'packethound') {
        enemies.push(new PacketHound(x, y));
    } else if (type === 'memoryleak') {
        enemies.push(new MemoryLeak(x, y));
    } else if (type === 'timefracture') {
        enemies.push(new TimeFracture(x, y));
    }
}

function spawnBoss() {
    boss = new KernelJudge(canvas.width / 2, canvas.height / 2);
    bossActive = true;
    audioManager.playSound('boss');
}

function update() {
    if (!gameRunning) return;

    player.update(keys, canvas.width, canvas.height);
    mutationSystem.update();
    eventSystem.update(player.x, player.y);
    spectacleSystem.update();
    ghostSystem.update();

    // Record ghost frame
    ghostSystem.recordFrame(player.x, player.y, player.evolution);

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

    // Respawn signals
    if (signals.length < 5 && Math.random() < 0.05) {
        spawnSignals(1);
    }

    // Update enemies
    enemies.forEach(enemy => {
        enemy.update(player.x, player.y, canvas.width, canvas.height);
    });

    // Update boss
    if (boss) {
        boss.update(player.x, player.y, canvas.width, canvas.height);

        // Check boss projectile collisions
        boss.projectiles = boss.projectiles.filter(projectile => {
            const dx = player.x - projectile.x;
            const dy = player.y - projectile.y;
            const distance = Math.sqrt(dx * dx + dy * dy);

            if (distance < player.width + projectile.size) {
                player.takeDamage();
                effects.addParticles(projectile.x, projectile.y, '#ff00ff', 15, 3);
                audioManager.playSound('damage');
                return false;
            }
            return true;
        });

        // Check if boss defeated
        if (boss.health <= 0) {
            player.addScore(5000);
            effects.addParticles(boss.x, boss.y, '#ffff00', 50, 8);
            boss = null;
            bossActive = false;
        }
    }

    // Spawn enemies
    enemySpawnTimer++;
    if (!bossActive && enemySpawnTimer >= enemySpawnRate) {
        spawnEnemy();
        enemySpawnTimer = 0;
        enemySpawnRate = Math.max(60, enemySpawnRate - 2);
    }

    // Boss spawn at wave 5+
    if (!bossActive && wave >= 5 && Math.random() < 0.001) {
        spawnBoss();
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

        if (collides && !player.invulnerable) {
            if (player.predator && enemy.health > 0) {
                player.health = Math.min(player.maxHealth, player.health + 1);
                enemy.health = 0;
                audioManager.playSound('collect');
            } else if (player.errorBloom) {
                // Explosion damages nearby enemies
                enemies.forEach(e => {
                    const dx = e.x - player.x;
                    const dy = e.y - player.y;
                    if (Math.sqrt(dx * dx + dy * dy) < 100) {
                        e.takeDamage(1);
                    }
                });
                player.takeDamage();
                audioManager.playSound('damage');
            } else {
                player.takeDamage();
                effects.addParticles(player.x, player.y, '#ff00ff', 20, 4);
                audioManager.playSound('damage');
            }
        }
    });

    // Remove dead enemies
    enemies = enemies.filter(enemy => {
        if (enemy.health <= 0 && Math.random() < 0.3) {
            effects.addParticles(enemy.x, enemy.y, '#ff00ff', 10, 2);
            player.addScore(100);
        }
        return enemy.health > 0;
    });

    effects.update();
    gameTime++;

    // Difficulty scaling
    if (gameTime % 300 === 0) {
        wave = Math.floor(gameTime / 300) + 1;
    }

    // Update audio danger level
    audioManager.updateDanger(enemies.length, boss ? boss.health : 0);

    // Check for evolution
    if (player.evolutionUpdated) {
        effects.addParticles(player.x, player.y, '#ff00ff', 30, 5);
        player.evolutionUpdated = false;
    }

    // Narrator update
    const gameState = {
        health: player.health,
        score: player.score,
        wave: wave,
        bossSpawned: bossActive,
        survivalTime: gameTime / 60
    };
    narrator.update(gameState);

    if (!player.isAlive()) {
        endGame();
    }
}

function draw() {
    // Clear canvas
    ctx.fillStyle = '#0a0e27';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Background effects
    drawGrid(ctx, canvas.width, canvas.height);

    // Arena events
    eventSystem.draw(ctx, player.x, player.y);

    // Draw signals
    signals.forEach(signal => signal.draw(ctx));

    // Draw enemies
    enemies.forEach(enemy => enemy.draw(ctx));

    // Draw boss
    if (boss) {
        boss.draw(ctx);
    }

    // Draw ghosts
    ghostSystem.draw(ctx);

    // Draw player
    player.draw(ctx);

    // Draw effects
    effects.draw(ctx);

    // Draw mutation UI if active
    mutationSystem.drawMutationUI(ctx, canvas.width, canvas.height);

    // Draw spectacles
    spectacleSystem.draw(ctx, canvas.width, canvas.height);

    // CRT effect
    drawCRTEffect(ctx, canvas.width, canvas.height);
}

function updateUI() {
    scoreDisplay.textContent = `SCORE: ${formatScore(player.score)}`;
    healthDisplay.textContent = `HP: ${getHealthBar(player.health, player.maxHealth)}`;
    waveDisplay.textContent = `WAVE: ${wave}${bossActive ? ' 👾 BOSS' : ''}`;
}

function endGame() {
    gameRunning = false;
    ghostSystem.stopRecording();
    audioManager.playSound('gameover');

    const deathQuotes = narratorQuotes.death;
    narratorQuote.textContent = deathQuotes[Math.floor(Math.random() * deathQuotes.length)];
    finalScore.textContent = formatScore(player.score);
    survivalTime.textContent = formatTime(gameTime);

    // Add to leaderboard
    const isHighScore = leaderboardManager.addScore(player.score, Math.floor(gameTime / 60), mutationSystem.activeMutations);
    if (isHighScore) {
        narratorQuote.textContent = '🏆 NEW HIGH SCORE 🏆';
    }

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

    // Mutation selection
    if (mutationSystem.showMutationUI) {
        const num = parseInt(e.key);
        if (num >= 1 && num <= 3) {
            const mutation = mutationSystem.currentOptions[num - 1];
            if (mutation) {
                lastMutations.push(mutation.name);
                mutationSystem.applyMutation(mutation, player);

                // Check for spectacle combos
                const spectacle = spectacleSystem.checkCombos(lastMutations);
                if (spectacle) {
                    spectacleSystem.activeSpectacles.push(spectacle);
                    player.addScore(spectacle.bonusPoints || 0);
                }
            }
        }
    }
});

document.addEventListener('keyup', (e) => {
    keys[e.key] = false;
});

restartBtn.addEventListener('click', () => {
    init();
    gameLoop();
});

// Start game
leaderboardManager = new LeaderboardManager();
init();
spawnSignals(5);
gameLoop();

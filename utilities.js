function checkCollision(rect1, rect2) {
    return rect1.x < rect2.x + rect2.width &&
           rect1.x + rect1.width > rect2.x &&
           rect1.y < rect2.y + rect2.height &&
           rect1.y + rect1.height > rect2.y;
}

function drawGrid(ctx, width, height) {
    ctx.strokeStyle = '#1a2847';
    ctx.lineWidth = 1;
    const gridSize = 40;

    for (let x = 0; x < width; x += gridSize) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
    }

    for (let y = 0; y < height; y += gridSize) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
    }
}

function drawCRTEffect(ctx, width, height) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.03)';
    for (let i = 0; i < height; i += 2) {
        ctx.fillRect(0, i, width, 1);
    }
}

function getHealthBar(health, maxHealth) {
    const ratio = health / maxHealth;
    if (ratio > 0.66) return '█ █ █';
    if (ratio > 0.33) return '█ █ ░';
    return '█ ░ ░';
}

function formatScore(score) {
    return score.toString().padStart(8, '0');
}

function formatTime(frames) {
    return (Math.floor(frames / 60)).toString().padStart(3, '0');
}

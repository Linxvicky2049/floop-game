class Player {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.width = 10;
        this.height = 10;
        this.speed = 3;
        this.vx = 0;
        this.vy = 0;
        this.health = 3;
        this.maxHealth = 3;
        this.score = 0;
        this.invulnerable = false;
        this.invulnerabilityTimer = 0;
        this.signalMultiplier = 1;
        this.magnetRange = 0;
        this.ghostPing = false;
        this.dashCooldown = 0;
        this.packetSplit = false;
        this.predator = false;
        this.errorBloom = false;
        this.recursiveLoop = false;
        this.overclock = false;
        this.shatter = false;
        this.singularity = false;
        this.timeFracture = false;
    }

    update(keys, canvasWidth, canvasHeight) {
        // Movement
        this.vx = 0;
        this.vy = 0;

        if (keys['w'] || keys['ArrowUp']) this.vy -= this.speed;
        if (keys['s'] || keys['ArrowDown']) this.vy += this.speed;
        if (keys['a'] || keys['ArrowLeft']) this.vx -= this.speed;
        if (keys['d'] || keys['ArrowRight']) this.vx += this.speed;

        this.x += this.vx;
        this.y += this.vy;

        // Boundary
        this.x = Math.max(this.width, Math.min(canvasWidth - this.width, this.x));
        this.y = Math.max(this.height, Math.min(canvasHeight - this.height, this.y));

        // Invulnerability
        if (this.invulnerable) {
            this.invulnerabilityTimer++;
            if (this.invulnerabilityTimer > 60) {
                this.invulnerable = false;
                this.invulnerabilityTimer = 0;
            }
        }

        // Overclock health drain
        if (this.overclock && Math.random() < 0.01) {
            this.health = Math.max(1, this.health - 1);
        }

        // Dash cooldown
        if (this.dashCooldown > 0) this.dashCooldown--;
    }

    addScore(points) {
        this.score += Math.floor(points * this.signalMultiplier);
    }

    takeDamage() {
        if (!this.invulnerable) {
            this.health--;
            this.invulnerable = true;
            this.invulnerabilityTimer = 0;
        }
    }

    isAlive() {
        return this.health > 0;
    }

    draw(ctx) {
        // Invulnerability flicker
        if (this.invulnerable && this.invulnerabilityTimer % 10 < 5) return;

        ctx.fillStyle = '#00ff88';
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.width, 0, Math.PI * 2);
        ctx.fill();

        // Glow
        ctx.strokeStyle = '#00ff88';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.width + 3, 0, Math.PI * 2);
        ctx.stroke();

        // Magnet aura
        if (this.magnetRange > 0) {
            ctx.strokeStyle = 'rgba(0, 255, 136, 0.3)';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.magnetRange, 0, Math.PI * 2);
            ctx.stroke();
        }
    }
}

class SignalFragment {
    constructor(x, y, size) {
        this.x = x;
        this.y = y;
        this.size = size;
        this.value = 10;
        this.wobble = Math.random() * Math.PI * 2;
    }

    update() {
        this.wobble += 0.05;
    }

    getDistance(x, y) {
        const dx = this.x - x;
        const dy = this.y - y;
        return Math.sqrt(dx * dx + dy * dy);
    }

    draw(ctx) {
        const wobbleAmount = Math.sin(this.wobble) * 2;

        ctx.fillStyle = '#00ff88';
        ctx.beginPath();
        ctx.arc(this.x, this.y + wobbleAmount, this.size, 0, Math.PI * 2);
        ctx.fill();

        // Glow
        ctx.fillStyle = 'rgba(0, 255, 136, 0.5)';
        ctx.beginPath();
        ctx.arc(this.x, this.y + wobbleAmount, this.size + 3, 0, Math.PI * 2);
        ctx.fill();
    }
}

class EffectsManager {
    constructor() {
        this.particles = [];
    }

    addParticles(x, y, color, count, speed) {
        for (let i = 0; i < count; i++) {
            const angle = (i / count) * Math.PI * 2;
            this.particles.push({
                x,
                y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                life: 30,
                maxLife: 30,
                color
            });
        }
    }

    update() {
        this.particles = this.particles.filter(p => {
            p.x += p.vx;
            p.y += p.vy;
            p.vy += 0.1; // Gravity
            p.life--;
            return p.life > 0;
        });
    }

    draw(ctx) {
        this.particles.forEach(p => {
            const alpha = p.life / p.maxLife;
            ctx.fillStyle = p.color.replace(')', `, ${alpha})`) || `rgba(255, 255, 255, ${alpha})`;
            if (!p.color.includes('rgba')) {
                // Convert hex to rgba
                ctx.globalAlpha = alpha;
                ctx.fillStyle = p.color;
            }
            ctx.beginPath();
            ctx.arc(p.x, p.y, 2, 0, Math.PI * 2);
            ctx.fill();
            ctx.globalAlpha = 1;
        });
    }
}

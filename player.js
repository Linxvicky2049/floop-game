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

        // Evolution tracking
        this.evolution = 0; // 0=pixel, 1=insect, 2=beast, 3=horror, 4=godlike
        this.evolutionThresholds = [0, 2000, 5000, 10000, 20000];
        this.evolutionUpdated = false;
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

        // Check evolution
        this.updateEvolution();
    }

    updateEvolution() {
        for (let i = this.evolutionThresholds.length - 1; i >= 0; i--) {
            if (this.score >= this.evolutionThresholds[i]) {
                if (this.evolution !== i) {
                    this.evolution = i;
                    this.evolutionUpdated = true;
                }
                break;
            }
        }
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

        const evolutionForms = [
            () => this.drawPixelParasite(ctx),
            () => this.drawNeonInsect(ctx),
            () => this.drawSignalBeast(ctx),
            () => this.drawGeometricHorror(ctx),
            () => this.drawGodTierAnomaly(ctx)
        ];

        evolutionForms[this.evolution](ctx);

        // Magnet aura
        if (this.magnetRange > 0) {
            ctx.strokeStyle = 'rgba(0, 255, 136, 0.3)';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.magnetRange, 0, Math.PI * 2);
            ctx.stroke();
        }
    }

    drawPixelParasite(ctx) {
        // Tiny pixel creature
        ctx.fillStyle = '#00ff88';
        ctx.fillRect(this.x - 5, this.y - 5, 10, 10);
        ctx.strokeStyle = '#00ff88';
        ctx.lineWidth = 1;
        ctx.strokeRect(this.x - 5, this.y - 5, 10, 10);
    }

    drawNeonInsect(ctx) {
        // Glowing insect-like creature
        ctx.fillStyle = '#00ff88';
        ctx.beginPath();
        ctx.arc(this.x, this.y - 3, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(this.x, this.y + 3, 8, 0, Math.PI * 2);
        ctx.fill();

        // Antenna
        ctx.strokeStyle = '#00ff88';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(this.x - 3, this.y - 6);
        ctx.lineTo(this.x - 5, this.y - 10);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(this.x + 3, this.y - 6);
        ctx.lineTo(this.x + 5, this.y - 10);
        ctx.stroke();

        // Glow
        ctx.strokeStyle = 'rgba(0, 255, 136, 0.5)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(this.x, this.y, 12, 0, Math.PI * 2);
        ctx.stroke();
    }

    drawSignalBeast(ctx) {
        // Larger floating signal entity
        ctx.fillStyle = '#00ff88';
        const size = 14;

        // Central orb
        ctx.beginPath();
        ctx.arc(this.x, this.y, size, 0, Math.PI * 2);
        ctx.fill();

        // Circuitry lines
        ctx.strokeStyle = '#00ffaa';
        ctx.lineWidth = 1;
        for (let i = 0; i < 4; i++) {
            const angle = (i / 4) * Math.PI * 2;
            ctx.beginPath();
            ctx.moveTo(this.x, this.y);
            ctx.lineTo(this.x + Math.cos(angle) * size * 1.5, this.y + Math.sin(angle) * size * 1.5);
            ctx.stroke();
        }

        // Outer ring
        ctx.strokeStyle = '#00ff88';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(this.x, this.y, size + 4, 0, Math.PI * 2);
        ctx.stroke();
    }

    drawGeometricHorror(ctx) {
        // Unstable geometric entity
        ctx.fillStyle = '#ff00ff';
        const size = 12;
        const rotation = Date.now() * 0.001;

        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(rotation);

        // Rotating square
        ctx.fillRect(-size, -size, size * 2, size * 2);

        // Inner diamond
        ctx.fillStyle = '#ffff00';
        ctx.rotate(Math.PI / 4);
        ctx.fillRect(-size * 0.5, -size * 0.5, size, size);

        ctx.restore();

        // Glitch aura
        ctx.strokeStyle = 'rgba(255, 0, 255, 0.7)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(this.x, this.y, size * 2, 0, Math.PI * 2);
        ctx.stroke();
    }

    drawGodTierAnomaly(ctx) {
        // Ultimate god-tier data anomaly
        const size = 16;
        const time = Date.now() * 0.003;

        ctx.save();
        ctx.translate(this.x, this.y);

        // Rotating layers
        for (let layer = 0; layer < 3; layer++) {
            ctx.rotate(time + layer * Math.PI / 1.5);
            ctx.strokeStyle = ['#ffff00', '#ff00ff', '#00ffff'][layer];
            ctx.lineWidth = 2 - layer * 0.5;
            ctx.beginPath();
            ctx.arc(0, 0, size + layer * 8, 0, Math.PI * 2);
            ctx.stroke();
        }

        // Central star
        ctx.fillStyle = '#ffffff';
        for (let i = 0; i < 8; i++) {
            const angle = (i / 8) * Math.PI * 2;
            const x = Math.cos(angle) * size * 0.7;
            const y = Math.sin(angle) * size * 0.7;
            if (i === 0) ctx.beginPath();
            else ctx.lineTo(x, y);
            if (i === 0) ctx.moveTo(x, y);
        }
        ctx.closePath();
        ctx.fill();

        // Ripple effect
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
        ctx.lineWidth = 1;
        const ripple = (time * 50) % 40;
        ctx.beginPath();
        ctx.arc(0, 0, ripple, 0, Math.PI * 2);
        ctx.stroke();

        ctx.restore();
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
            ctx.globalAlpha = alpha;
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.arc(p.x, p.y, 2, 0, Math.PI * 2);
            ctx.fill();
            ctx.globalAlpha = 1;
        });
    }
}

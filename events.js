class ArenaEvent {
    constructor(type) {
        this.type = type;
        this.duration = 300; // 5 seconds
        this.timer = 0;
        this.active = true;
    }

    update() {
        this.timer++;
        if (this.timer >= this.duration) {
            this.active = false;
        }
    }

    getAlpha() {
        return Math.max(0, 1 - this.timer / this.duration);
    }
}

class SignalStorm extends ArenaEvent {
    constructor() {
        super('signal_storm');
        this.particles = [];
        this.distortionAmount = 0;
        this.generateParticles();
    }

    generateParticles() {
        for (let i = 0; i < 50; i++) {
            this.particles.push({
                x: Math.random() * 800,
                y: Math.random() * 600,
                vx: (Math.random() - 0.5) * 4,
                vy: (Math.random() - 0.5) * 4,
                life: Math.random() * 100 + 50
            });
        }
    }

    update() {
        super.update();
        this.particles = this.particles.filter(p => {
            p.x += p.vx;
            p.y += p.vy;
            p.life--;
            return p.life > 0 && p.x > 0 && p.x < 800 && p.y > 0 && p.y < 600;
        });
        this.distortionAmount = Math.sin(this.timer * 0.1) * 3;
    }

    draw(ctx) {
        ctx.globalAlpha = this.getAlpha() * 0.6;
        ctx.fillStyle = '#00ff88';
        this.particles.forEach(p => {
            ctx.beginPath();
            ctx.arc(p.x, p.y, 3, 0, Math.PI * 2);
            ctx.fill();
        });
        ctx.globalAlpha = 1;
    }
}

class Blackout extends ArenaEvent {
    constructor() {
        super('blackout');
        this.visibilityRadius = 150;
    }

    draw(ctx, playerX, playerY) {
        const alpha = this.getAlpha();
        ctx.fillStyle = `rgba(0, 0, 0, ${0.8 * alpha})`;

        // Create radial gradient for visibility
        const gradient = ctx.createRadialGradient(playerX, playerY, this.visibilityRadius, playerX, playerY, 0);
        gradient.addColorStop(0, 'rgba(0, 0, 0, 0)');
        gradient.addColorStop(1, `rgba(0, 0, 0, ${0.8 * alpha})`);
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, 800, 600);
    }
}

class GravityFlip extends ArenaEvent {
    constructor() {
        super('gravity_flip');
        this.intensity = 0;
    }

    update() {
        super.update();
        this.intensity = Math.sin(this.timer * 0.05) * 0.5 + 0.5;
    }

    draw(ctx, width, height) {
        // Invert colors effect
        ctx.globalAlpha = this.getAlpha() * 0.3;
        ctx.fillStyle = '#ff00ff';
        ctx.fillRect(0, 0, width, height);
        ctx.globalAlpha = 1;
    }
}

class ServerReboot extends ArenaEvent {
    constructor() {
        super('server_reboot');
        this.glitchAmount = 0;
        this.squares = [];
        this.generateSquares();
    }

    generateSquares() {
        for (let i = 0; i < 100; i++) {
            this.squares.push({
                x: Math.random() * 800,
                y: Math.random() * 600,
                size: Math.random() * 40 + 10,
                life: Math.random() * 200 + 100
            });
        }
    }

    update() {
        super.update();
        this.glitchAmount = Math.sin(this.timer * 0.2) * 10;
        this.squares = this.squares.filter(s => {
            s.life--;
            return s.life > 0;
        });
    }

    draw(ctx) {
        ctx.globalAlpha = this.getAlpha() * 0.5;
        ctx.fillStyle = '#00ffff';
        this.squares.forEach(s => {
            ctx.fillRect(s.x + Math.random() * this.glitchAmount, s.y, s.size, s.size);
        });
        ctx.globalAlpha = 1;
    }
}

class CorruptionBloom extends ArenaEvent {
    constructor(x, y) {
        super('corruption_bloom');
        this.centerX = x;
        this.centerY = y;
        this.radius = 50;
    }

    update() {
        super.update();
        this.radius += 2;
    }

    draw(ctx) {
        ctx.globalAlpha = this.getAlpha() * 0.4;
        ctx.strokeStyle = '#ff00ff';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(this.centerX, this.centerY, this.radius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.globalAlpha = 1;
    }
}

class EventSystem {
    constructor() {
        this.events = [];
        this.eventTimer = 0;
        this.eventInterval = 600; // 10 seconds between events
    }

    update(playerX, playerY) {
        this.eventTimer++;

        if (this.eventTimer >= this.eventInterval) {
            this.spawnRandomEvent();
            this.eventTimer = 0;
        }

        this.events = this.events.filter(e => {
            e.update();
            return e.active;
        });
    }

    spawnRandomEvent() {
        const eventTypes = [
            () => new SignalStorm(),
            () => new Blackout(),
            () => new GravityFlip(),
            () => new ServerReboot(),
            () => new CorruptionBloom(Math.random() * 800, Math.random() * 600)
        ];

        const randomEvent = eventTypes[Math.floor(Math.random() * eventTypes.length)]();
        this.events.push(randomEvent);
    }

    draw(ctx, playerX, playerY) {
        this.events.forEach(event => {
            if (event.type === 'blackout') {
                event.draw(ctx, playerX, playerY);
            } else if (event.type === 'gravity_flip') {
                event.draw(ctx, 800, 600);
            } else {
                event.draw(ctx, playerX, playerY);
            }
        });
    }
}

class Enemy {
    constructor(x, y, size = 15) {
        this.x = x;
        this.y = y;
        this.size = size;
        this.vx = 0;
        this.vy = 0;
        this.health = 1;
        this.maxHealth = 1;
    }

    takeDamage(damage = 1) {
        this.health -= damage;
    }

    update(playerX, playerY, canvasWidth, canvasHeight) {}
    draw(ctx) {}
}

class AntivirusEye extends Enemy {
    constructor(x, y) {
        super(x, y, 15);
        this.speed = 1.5;
        this.type = 'antivirus';
    }

    update(playerX, playerY, canvasWidth, canvasHeight) {
        const dx = playerX - this.x;
        const dy = playerY - this.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance > 0) {
            this.vx = (dx / distance) * this.speed;
            this.vy = (dy / distance) * this.speed;
        }

        this.x += this.vx;
        this.y += this.vy;

        // Boundary wrap
        if (this.x < -50) this.x = canvasWidth + 50;
        if (this.x > canvasWidth + 50) this.x = -50;
        if (this.y < -50) this.y = canvasHeight + 50;
        if (this.y > canvasHeight + 50) this.y = -50;
    }

    draw(ctx) {
        ctx.fillStyle = '#ff3333';
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();

        // Glow
        ctx.strokeStyle = '#ff6666';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size + 5, 0, Math.PI * 2);
        ctx.stroke();
    }
}

class FirewallBeam extends Enemy {
    constructor(x, y) {
        super(x, y, 20);
        this.angle = 0;
        this.rotationSpeed = 0.03;
        this.type = 'firewall';
        this.beamLength = 150;
    }

    update(playerX, playerY, canvasWidth, canvasHeight) {
        this.angle += this.rotationSpeed;
    }

    getCollisionRect() {
        const endX = this.x + Math.cos(this.angle) * this.beamLength;
        const endY = this.y + Math.sin(this.angle) * this.beamLength;
        return {
            x: Math.min(this.x, endX) - 10,
            y: Math.min(this.y, endY) - 10,
            width: Math.abs(endX - this.x) + 20,
            height: Math.abs(endY - this.y) + 20
        };
    }

    draw(ctx) {
        // Beam
        ctx.strokeStyle = '#0088ff';
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.moveTo(this.x, this.y);
        ctx.lineTo(this.x + Math.cos(this.angle) * this.beamLength, this.y + Math.sin(this.angle) * this.beamLength);
        ctx.stroke();

        // Core
        ctx.fillStyle = '#00ccff';
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
    }
}

class PacketHound extends Enemy {
    constructor(x, y) {
        super(x, y, 12);
        this.speed = 2.5;
        this.type = 'packethound';
    }

    update(playerX, playerY, canvasWidth, canvasHeight) {
        const dx = playerX - this.x;
        const dy = playerY - this.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance > 0) {
            this.vx = (dx / distance) * this.speed;
            this.vy = (dy / distance) * this.speed;
        }

        this.x += this.vx;
        this.y += this.vy;

        if (this.x < -50) this.x = canvasWidth + 50;
        if (this.x > canvasWidth + 50) this.x = -50;
        if (this.y < -50) this.y = canvasHeight + 50;
        if (this.y > canvasHeight + 50) this.y = -50;
    }

    draw(ctx) {
        ctx.fillStyle = '#ff00ff';
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = '#ff6699';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size + 4, 0, Math.PI * 2);
        ctx.stroke();
    }
}

class MemoryLeak extends Enemy {
    constructor(x, y) {
        super(x, y, 18);
        this.speed = 0.8;
        this.type = 'memoryleak';
        this.trailPoints = [];
    }

    update(playerX, playerY, canvasWidth, canvasHeight) {
        const dx = playerX - this.x;
        const dy = playerY - this.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance > 0) {
            this.vx = (dx / distance) * this.speed;
            this.vy = (dy / distance) * this.speed;
        }

        this.x += this.vx;
        this.y += this.vy;

        this.trailPoints.push({ x: this.x, y: this.y });
        if (this.trailPoints.length > 30) this.trailPoints.shift();
    }

    draw(ctx) {
        // Trail
        this.trailPoints.forEach((point, i) => {
            ctx.fillStyle = `rgba(150, 0, 255, ${i / this.trailPoints.length * 0.5})`;
            ctx.beginPath();
            ctx.arc(point.x, point.y, 5, 0, Math.PI * 2);
            ctx.fill();
        });

        // Body
        ctx.fillStyle = '#aa00ff';
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
    }
}

class TimeFracture extends Enemy {
    constructor(x, y) {
        super(x, y, 14);
        this.speed = 1.8;
        this.type = 'timefracture';
        this.flickerTimer = 0;
        this.visible = true;
    }

    update(playerX, playerY, canvasWidth, canvasHeight) {
        const dx = playerX - this.x;
        const dy = playerY - this.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance > 0) {
            this.vx = (dx / distance) * this.speed;
            this.vy = (dy / distance) * this.speed;
        }

        this.x += this.vx;
        this.y += this.vy;

        this.flickerTimer++;
        this.visible = this.flickerTimer % 10 < 7;

        if (this.x < -50) this.x = canvasWidth + 50;
        if (this.x > canvasWidth + 50) this.x = -50;
        if (this.y < -50) this.y = canvasHeight + 50;
        if (this.y > canvasHeight + 50) this.y = -50;
    }

    draw(ctx) {
        if (!this.visible) return;

        ctx.fillStyle = '#00ffff';
        ctx.beginPath();
        // Draw fractured shape
        const points = 4;
        for (let i = 0; i < points; i++) {
            const angle = (i / points) * Math.PI * 2;
            const x = this.x + Math.cos(angle) * this.size;
            const y = this.y + Math.sin(angle) * this.size;
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.fill();

        ctx.strokeStyle = '#00ffff';
        ctx.lineWidth = 2;
        ctx.stroke();
    }
}

class KernelJudge {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.size = 30;
        this.health = 100;
        this.maxHealth = 100;
        this.phase = 1;
        this.attackTimer = 0;
        this.attackInterval = 60;
        this.projectiles = [];
        this.type = 'boss';
    }

    update(playerX, playerY, canvasWidth, canvasHeight) {
        this.attackTimer++;

        if (this.attackTimer >= this.attackInterval) {
            this.attack(playerX, playerY);
            this.attackTimer = 0;
            this.attackInterval = Math.max(40, this.attackInterval - 2);
        }

        // Update phase
        if (this.health < this.maxHealth * 0.66) this.phase = 2;
        if (this.health < this.maxHealth * 0.33) this.phase = 3;

        // Update projectiles
        this.projectiles = this.projectiles.filter(p => {
            p.x += p.vx;
            p.y += p.vy;
            return p.x > 0 && p.x < canvasWidth && p.y > 0 && p.y < canvasHeight;
        });
    }

    attack(playerX, playerY) {
        const angleToPlayer = Math.atan2(playerY - this.y, playerX - this.x);
        const projectileCount = this.phase === 1 ? 4 : (this.phase === 2 ? 8 : 12);

        for (let i = 0; i < projectileCount; i++) {
            const angle = angleToPlayer + (i / projectileCount) * Math.PI * 2;
            const speed = 3;
            this.projectiles.push({
                x: this.x,
                y: this.y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                size: 8,
                life: 200
            });
        }
    }

    takeDamage(damage = 1) {
        this.health -= damage;
    }

    draw(ctx) {
        // Boss body - giant face
        ctx.fillStyle = '#ffff00';
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();

        // Eyes
        ctx.fillStyle = '#000000';
        ctx.beginPath();
        ctx.arc(this.x - 10, this.y - 5, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(this.x + 10, this.y - 5, 5, 0, Math.PI * 2);
        ctx.fill();

        // Mouth based on phase
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 2;
        ctx.beginPath();
        if (this.phase === 1) {
            ctx.arc(this.x, this.y + 5, 8, 0, Math.PI);
        } else if (this.phase === 2) {
            ctx.moveTo(this.x - 8, this.y + 5);
            ctx.lineTo(this.x + 8, this.y + 5);
        } else {
            ctx.arc(this.x, this.y + 5, 8, Math.PI, 0);
        }
        ctx.stroke();

        // Health bar
        ctx.fillStyle = '#ff0000';
        ctx.fillRect(this.x - 40, this.y - 60, 80, 5);
        ctx.fillStyle = '#00ff00';
        ctx.fillRect(this.x - 40, this.y - 60, (this.health / this.maxHealth) * 80, 5);

        // Projectiles
        ctx.fillStyle = '#ff00ff';
        this.projectiles.forEach(p => {
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fill();
        });
    }
}

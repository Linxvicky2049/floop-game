class MutationSystem {
    constructor() {
        this.activeMutations = [];
        this.mutationTimer = 0;
        this.mutationInterval = 1800; // 30 seconds
        this.showMutationUI = false;
        this.currentOptions = [];
        this.fadeTimer = 0;
        this.fadeDelay = 300; // 5 seconds

        this.mutationPool = [
            // Common
            { name: 'Speed Boost', rarity: 'common', color: '#00ff88', apply: (player) => { player.speed *= 1.2; } },
            { name: 'Magnet Core', rarity: 'common', color: '#00ff88', apply: (player) => { player.magnetRange = 100; } },
            { name: 'Health Regen', rarity: 'common', color: '#00ff88', apply: (player) => { player.health = Math.min(player.maxHealth, player.health + 2); } },
            { name: 'Signal Feast', rarity: 'common', color: '#00ff88', apply: (player) => { player.signalMultiplier = 1.5; } },

            // Rare
            { name: 'Ghost Ping', rarity: 'rare', color: '#0088ff', apply: (player) => { player.ghostPing = true; player.dashCooldown = 0; } },
            { name: 'Packet Split', rarity: 'rare', color: '#0088ff', apply: (player) => { player.packetSplit = true; } },
            { name: 'Static Teeth', rarity: 'rare', color: '#0088ff', apply: (player) => { player.predator = true; } },
            { name: 'Recursive Loop', rarity: 'rare', color: '#0088ff', apply: (player) => { player.recursiveLoop = true; } },

            // Epic
            { name: 'Error Bloom', rarity: 'epic', color: '#ff00ff', apply: (player) => { player.errorBloom = true; } },
            { name: 'Overclock', rarity: 'epic', color: '#ff00ff', apply: (player) => { player.overclock = true; player.speed *= 1.5; } },
            { name: 'Shatter', rarity: 'epic', color: '#ff00ff', apply: (player) => { player.shatter = true; } },

            // Legendary
            { name: 'Singularity', rarity: 'legendary', color: '#ffff00', apply: (player) => { player.singularity = true; } },
            { name: 'Time Fracture', rarity: 'legendary', color: '#ffff00', apply: (player) => { player.timeFracture = true; } }
        ];
    }

    update() {
        this.mutationTimer++;

        if (this.mutationTimer >= this.mutationInterval) {
            this.showMutationUI = true;
            this.fadeTimer = 0;
            this.currentOptions = this.getRandomMutations(3);
            this.mutationTimer = 0;
        }

        if (this.showMutationUI) {
            this.fadeTimer++;
            if (this.fadeTimer >= this.fadeDelay) {
                this.showMutationUI = false;
            }
        }
    }

    getRandomMutations(count) {
        const shuffled = [...this.mutationPool].sort(() => 0.5 - Math.random());
        return shuffled.slice(0, count);
    }

    applyMutation(mutation, player) {
        this.activeMutations.push(mutation.name);
        mutation.apply(player);
        this.showMutationUI = false;
        audioManager.playSound('mutation');
    }

    drawMutationUI(ctx, width, height) {
        if (!this.showMutationUI) return;

        const fadeAlpha = Math.max(0, 1 - this.fadeTimer / this.fadeDelay);
        ctx.globalAlpha = fadeAlpha;

        // Background
        ctx.fillStyle = 'rgba(10, 14, 39, 0.9)';
        ctx.fillRect(0, 0, width, height);

        // Title
        ctx.fillStyle = '#00ff88';
        ctx.font = 'bold 20px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('CHOOSE MUTATION', width / 2, 60);

        // Draw options
        const boxWidth = 150;
        const boxHeight = 100;
        const startX = width / 2 - (boxWidth * 1.5) - 20;
        const startY = height / 2 - boxHeight / 2;

        this.currentOptions.forEach((mutation, index) => {
            const x = startX + index * (boxWidth + 30);
            const y = startY;

            // Box background
            ctx.fillStyle = mutation.color + '33';
            ctx.strokeStyle = mutation.color;
            ctx.lineWidth = 2;
            ctx.fillRect(x, y, boxWidth, boxHeight);
            ctx.strokeRect(x, y, boxWidth, boxHeight);

            // Number
            ctx.fillStyle = mutation.color;
            ctx.font = 'bold 24px Arial';
            ctx.textAlign = 'center';
            ctx.fillText(index + 1, x + boxWidth / 2, y + 30);

            // Name
            ctx.font = 'bold 12px Arial';
            ctx.fillText(mutation.name, x + boxWidth / 2, y + 60);

            // Rarity
            ctx.font = '10px Arial';
            ctx.fillText(mutation.rarity.toUpperCase(), x + boxWidth / 2, y + 85);
        });

        ctx.globalAlpha = 1;
    }
}

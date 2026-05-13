class GhostSystem {
    constructor() {
        this.recordingGhost = false;
        this.recordedFrames = [];
        this.activeGhosts = [];
        this.maxGhostFrames = 10000; // ~165 seconds at 60fps
    }

    startRecording() {
        this.recordingGhost = true;
        this.recordedFrames = [];
    }

    stopRecording() {
        this.recordingGhost = false;
        const ghostData = {
            frames: this.recordedFrames,
            score: player.score,
            survivalTime: gameTime,
            date: new Date().toISOString()
        };
        this.saveGhost(ghostData);
    }

    recordFrame(x, y, evolution) {
        if (this.recordingGhost && this.recordedFrames.length < this.maxGhostFrames) {
            this.recordedFrames.push({ x, y, evolution });
        }
    }

    saveGhost(ghostData) {
        try {
            const ghosts = JSON.parse(localStorage.getItem('signalSnackGhosts') || '[]');
            ghosts.push(ghostData);
            // Keep only last 5 ghosts
            if (ghosts.length > 5) ghosts.shift();
            localStorage.setItem('signalSnackGhosts', JSON.stringify(ghosts));
        } catch (e) {
            console.error('Failed to save ghost:', e);
        }
    }

    loadGhosts() {
        try {
            const ghosts = JSON.parse(localStorage.getItem('signalSnackGhosts') || '[]');
            ghosts.forEach(ghostData => {
                this.activeGhosts.push(new Ghost(ghostData.frames, ghostData.score, ghostData.survivalTime));
            });
        } catch (e) {
            console.error('Failed to load ghosts:', e);
        }
    }

    update() {
        this.activeGhosts = this.activeGhosts.filter(ghost => {
            ghost.update();
            return ghost.isActive();
        });
    }

    draw(ctx) {
        this.activeGhosts.forEach(ghost => ghost.draw(ctx));
    }
}

class Ghost {
    constructor(frames, score, survivalTime) {
        this.frames = frames;
        this.score = score;
        this.survivalTime = survivalTime;
        this.frameIndex = 0;
        this.isAlive = true;
        this.type = 'ghost';
    }

    update() {
        this.frameIndex++;
        if (this.frameIndex >= this.frames.length) {
            this.isAlive = false;
        }
    }

    isActive() {
        return this.isAlive;
    }

    draw(ctx) {
        if (this.frameIndex >= this.frames.length) return;

        const frame = this.frames[this.frameIndex];
        const alpha = 0.3; // Translucent ghost appearance

        ctx.globalAlpha = alpha;
        ctx.fillStyle = '#0088ff';
        ctx.beginPath();
        ctx.arc(frame.x, frame.y, 8, 0, Math.PI * 2);
        ctx.fill();

        // Ghost trail
        if (this.frameIndex > 0) {
            const prevFrame = this.frames[this.frameIndex - 1];
            ctx.strokeStyle = '#0088ff';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(prevFrame.x, prevFrame.y);
            ctx.lineTo(frame.x, frame.y);
            ctx.stroke();
        }

        ctx.globalAlpha = 1;
    }
}

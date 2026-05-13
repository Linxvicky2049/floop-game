class SpectacleSystem {
    constructor() {
        this.activeSpectacles = [];
    }

    checkCombos(mutations) {
        // Detect rare mutation combinations
        const mutationNames = new Set(mutations);

        // Phantom Cascade: Ghost Ping + Static Teeth + Overclock
        if (mutationNames.has('Ghost Ping') && mutationNames.has('Static Teeth') && mutationNames.has('Overclock')) {
            return this.triggerPhantomCascade();
        }

        // Singularity Overload: Singularity + Magnet Core + Error Bloom
        if (mutationNames.has('Singularity') && mutationNames.has('Magnet Core') && mutationNames.has('Error Bloom')) {
            return this.triggerSingularityOverload();
        }

        // Time Loop: Time Fracture + Recursive Loop + Packet Split
        if (mutationNames.has('Time Fracture') && mutationNames.has('Recursive Loop') && mutationNames.has('Packet Split')) {
            return this.triggerTimeLoop();
        }

        // Predator Apex: Static Teeth + Speed Boost + Overclock
        if (mutationNames.has('Static Teeth') && mutationNames.has('Speed Boost') && mutationNames.has('Overclock')) {
            return this.triggerPredatorApex();
        }

        return null;
    }

    triggerPhantomCascade() {
        return new Spectacle('phantom_cascade', [
            'PHANTOM CASCADE ACTIVATED',
            'Screen fills with electric lightning',
            'Player trails become solid beams',
            'Enemies flicker and glitch',
            '+5000 BONUS POINTS'
        ]);
    }

    triggerSingularityOverload() {
        return new Spectacle('singularity_overload', [
            'SINGULARITY OVERLOAD',
            'Screen inverts to magenta',
            'Gravity pulls all objects to center',
            'Massive explosion',
            '+7500 BONUS POINTS'
        ]);
    }

    triggerTimeLoop() {
        return new Spectacle('time_loop', [
            'TIME LOOP DETECTED',
            'Screen splits into fractals',
            'Past and present collide',
            'Enemies frozen momentarily',
            '+3000 BONUS POINTS'
        ]);
    }

    triggerPredatorApex() {
        return new Spectacle('predator_apex', [
            'APEX PREDATOR',
            'Player becomes apex hunter',
            'Screen tints red',
            'All nearby enemies vulnerable',
            '+4000 BONUS POINTS'
        ]);
    }

    update() {
        this.activeSpectacles = this.activeSpectacles.filter(s => {
            s.update();
            return s.active;
        });
    }

    draw(ctx, width, height) {
        this.activeSpectacles.forEach(s => s.draw(ctx, width, height));
    }
}

class Spectacle {
    constructor(type, phases) {
        this.type = type;
        this.phases = phases;
        this.currentPhase = 0;
        this.phaseTimer = 0;
        this.phaseDuration = 120; // 2 seconds per phase
        this.active = true;
        this.totalDuration = phases.length * this.phaseDuration;
    }

    update() {
        this.phaseTimer++;
        this.currentPhase = Math.floor(this.phaseTimer / this.phaseDuration);

        if (this.currentPhase >= this.phases.length) {
            this.active = false;
        }
    }

    getAlpha() {
        const phaseProgress = (this.phaseTimer % this.phaseDuration) / this.phaseDuration;
        return Math.max(0, 1 - phaseProgress * 0.5);
    }

    draw(ctx, width, height) {
        const alpha = this.getAlpha();
        ctx.globalAlpha = alpha;

        // Background flash
        switch (this.type) {
            case 'phantom_cascade':
                ctx.fillStyle = '#ff00ff';
                break;
            case 'singularity_overload':
                ctx.fillStyle = '#ffff00';
                break;
            case 'time_loop':
                ctx.fillStyle = '#00ffff';
                break;
            case 'predator_apex':
                ctx.fillStyle = '#ff0000';
                break;
        }

        ctx.fillRect(0, 0, width, height);

        // Text
        ctx.globalAlpha = 1;
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 40px Arial';
        ctx.textAlign = 'center';
        ctx.shadowColor = 'rgba(0, 0, 0, 0.8)';
        ctx.shadowBlur = 20;
        ctx.fillText(this.phases[this.currentPhase], width / 2, height / 2);
        ctx.shadowBlur = 0;
    }
}

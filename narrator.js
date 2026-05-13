class AInarrator {
    constructor() {
        this.narratorElement = document.getElementById('narrator-quote');
        this.lastQuoteTime = 0;
        this.quoteInterval = 900; // 15 seconds minimum between quotes
        this.contextBuffer = [];

        this.quotes = {
            startup: [
                'Welcome to the network.',
                'Anomaly detected.',
                'System unstable.',
                'Error: Consciousness achieved.'
            ],
            collecting: [
                'Energy absorption detected.',
                'Signal acquired.',
                'Threat level rising.'
            ],
            takingDamage: [
                'Defense compromised.',
                'Integrity failing.',
                'System alert.'
            ],
            mutations: [
                'Evolution detected.',
                'Code mutation initiated.',
                'Adaptation in progress.'
            ],
            bossSpawn: [
                'KERNEL JUDGE ENGAGED.',
                'Core defense activated.',
                'Containment protocol failed.'
            ],
            highScore: [
                'Persistence is futile.',
                'Virus strain mutating rapidly.',
                'You are not alone in here.'
            ],
            lowHealth: [
                'Critical condition.',
                'System cascading failure.',
                'Termination imminent.'
            ],
            victory: [
                'Impossible.',
                'How... did you survive?',
                'The glitch learns.'
            ],
            speedRun: [
                'Remarkable processing speed.',
                'Predatory efficiency detected.'
            ]
        };
    }

    update(gameState) {
        const now = Date.now();

        if (now - this.lastQuoteTime < this.quoteInterval) return;

        let quote = null;

        if (gameState.bossSpawned && gameState.justBossSpawned) {
            quote = this.selectRandom(this.quotes.bossSpawn);
            gameState.justBossSpawned = false;
        } else if (gameState.health === 1) {
            quote = this.selectRandom(this.quotes.lowHealth);
        } else if (gameState.score > 15000 && gameState.wave > 5) {
            quote = this.selectRandom(this.quotes.highScore);
        } else if (gameState.recentMutation) {
            quote = this.selectRandom(this.quotes.mutations);
            gameState.recentMutation = false;
        } else if (gameState.survivalTime > 300 && Math.random() < 0.3) {
            quote = this.selectRandom(this.quotes.speedRun);
        } else if (Math.random() < 0.2) {
            // Random ambient quote
            const allQuotes = Object.values(this.quotes).flat();
            quote = this.selectRandom(allQuotes);
        }

        if (quote) {
            this.displayQuote(quote);
            this.lastQuoteTime = now;
        }
    }

    selectRandom(array) {
        return array[Math.floor(Math.random() * array.length)];
    }

    displayQuote(text) {
        if (this.narratorElement) {
            this.narratorElement.style.opacity = '0';
            this.narratorElement.textContent = text;
            setTimeout(() => {
                this.narratorElement.style.transition = 'opacity 0.3s';
                this.narratorElement.style.opacity = '1';
            }, 50);
        }
    }
}

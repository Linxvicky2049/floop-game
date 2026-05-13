class AudioManager {
    constructor() {
        this.audioContext = null;
        this.masterGain = null;
        this.dangerLevel = 0;
    }

    init() {
        if (!this.audioContext) {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            this.masterGain = this.audioContext.createGain();
            this.masterGain.connect(this.audioContext.destination);
            this.masterGain.gain.value = 0.3;
        }
    }

    playSound(type) {
        if (!this.audioContext) return;

        const now = this.audioContext.currentTime;
        const osc = this.audioContext.createOscillator();
        const gain = this.audioContext.createGain();

        osc.connect(gain);
        gain.connect(this.masterGain);

        switch (type) {
            case 'collect':
                osc.frequency.value = 800;
                osc.type = 'sine';
                gain.gain.setValueAtTime(0.3, now);
                gain.gain.exponentialRampToValueAtTime(0.01, now + 0.1);
                osc.start(now);
                osc.stop(now + 0.1);
                break;

            case 'damage':
                osc.frequency.value = 300;
                osc.type = 'square';
                gain.gain.setValueAtTime(0.2, now);
                gain.gain.exponentialRampToValueAtTime(0.01, now + 0.15);
                osc.start(now);
                osc.stop(now + 0.15);
                break;

            case 'mutation':
                // Dual tone
                const osc2 = this.audioContext.createOscillator();
                osc2.frequency.value = 600;
                osc2.type = 'sine';
                osc2.connect(gain);

                osc.frequency.value = 1000;
                osc.type = 'sine';
                gain.gain.setValueAtTime(0.2, now);
                gain.gain.exponentialRampToValueAtTime(0.01, now + 0.2);
                osc.start(now);
                osc2.start(now);
                osc.stop(now + 0.2);
                osc2.stop(now + 0.2);
                break;

            case 'boss':
                osc.frequency.value = 200;
                osc.type = 'sawtooth';
                gain.gain.setValueAtTime(0.3, now);
                gain.gain.exponentialRampToValueAtTime(0.01, now + 0.5);
                osc.start(now);
                osc.stop(now + 0.5);
                break;

            case 'gameover':
                // Descending tones
                const frequencies = [400, 300, 200, 100];
                frequencies.forEach((freq, i) => {
                    const oscTemp = this.audioContext.createOscillator();
                    const gainTemp = this.audioContext.createGain();
                    oscTemp.connect(gainTemp);
                    gainTemp.connect(this.masterGain);

                    oscTemp.frequency.value = freq;
                    oscTemp.type = 'sine';
                    gainTemp.gain.setValueAtTime(0.15, now + i * 0.1);
                    gainTemp.gain.exponentialRampToValueAtTime(0.01, now + i * 0.1 + 0.1);
                    oscTemp.start(now + i * 0.1);
                    oscTemp.stop(now + i * 0.1 + 0.1);
                });
                break;
        }
    }

    updateDanger(enemyCount, bossHealth) {
        this.dangerLevel = Math.min(10, enemyCount);
        if (bossHealth > 0) this.dangerLevel = 10;
    }
}

const audioManager = new AudioManager();

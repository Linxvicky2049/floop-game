class LeaderboardManager {
    constructor() {
        this.storageKey = 'signalSnackLeaderboard';
        this.maxScores = 10;
        this.scores = this.loadScores();
    }

    loadScores() {
        const stored = localStorage.getItem(this.storageKey);
        return stored ? JSON.parse(stored) : [];
    }

    saveScores() {
        localStorage.setItem(this.storageKey, JSON.stringify(this.scores));
    }

    addScore(score, survivalTime, mutations) {
        const newEntry = {
            score,
            survivalTime,
            mutations: mutations.join(', '),
            date: new Date().toLocaleDateString(),
            rank: 0
        };

        this.scores.push(newEntry);
        this.scores.sort((a, b) => b.score - a.score);
        this.scores = this.scores.slice(0, this.maxScores);

        this.saveScores();

        // Check if new high score
        return this.scores[0].score === score;
    }

    getTopScores(count = 10) {
        return this.scores.slice(0, count);
    }

    displayLeaderboard() {
        const leaderboard = document.getElementById('leaderboard');
        if (!leaderboard) return;

        let html = '<h3>🏆 TOP SCORES 🏆</h3>';
        this.scores.forEach((entry, index) => {
            html += `<div class="score-entry">`;
            html += `<span class="rank">#${index + 1}</span>`;
            html += `<span class="score">${entry.score}</span>`;
            html += `<span class="time">${entry.survivalTime}s</span>`;
            html += `</div>`;
        });

        leaderboard.innerHTML = html;
    }
}

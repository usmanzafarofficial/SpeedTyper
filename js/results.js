export const resultsManager = {
    history: [],
    
    init() {
        this.loadHistory();
        this.renderHistory();
        this.setupListeners();
    },
    
    loadHistory() {
        const stored = localStorage.getItem('speedtyper_history');
        if (stored) {
            try {
                this.history = JSON.parse(stored);
            } catch(e) {
                this.history = [];
            }
        }
    },
    
    saveHistory(result) {
        this.history.unshift(result);
        if (this.history.length > 20) {
            this.history.pop();
        }
        localStorage.setItem('speedtyper_history', JSON.stringify(this.history));
        this.renderHistory();
    },
    
    showResults(resultData, elements) {
        document.getElementById('final-wpm').innerText    = resultData.wpm;
        document.getElementById('final-raw-wpm').innerText = resultData.rawWpm;
        document.getElementById('final-accuracy').innerText = `${resultData.accuracy}%`;
        document.getElementById('final-cpm').innerText    = resultData.cpm || 0;
        
        const m = Math.floor(resultData.time / 60).toString().padStart(2, '0');
        const s = (resultData.time % 60).toString().padStart(2, '0');
        document.getElementById('final-time').innerText = `${m}:${s}`;
        
        document.getElementById('keystrokes-correct').innerText = resultData.correctKeys;
        document.getElementById('keystrokes-wrong').innerText   = resultData.wrongKeys;

        // Speed rating
        const ratingEl = document.getElementById('speed-rating');
        if (ratingEl) {
            const { label, cls } = this.getSpeedRating(resultData.wpm);
            ratingEl.textContent = label;
            ratingEl.className = `speed-rating ${cls}`;
            ratingEl.style.display = label ? 'inline-block' : 'none';
        }

        // Difficulty tag
        const diffTag = document.getElementById('result-difficulty-tag');
        if (diffTag && resultData.difficulty) {
            const labels = { easy:'🌱 Easy', medium:'⚡ Medium', hard:'🔥 Hard' };
            diffTag.textContent = labels[resultData.difficulty] || '';
            diffTag.className   = `result-difficulty-tag ${resultData.difficulty}`;
        }
        
        // Check personal best
        const pbBadge = document.getElementById('personal-best-badge');
        const prevBest = this.getPersonalBest();
        if (resultData.wpm > prevBest) {
            pbBadge.classList.remove('hidden');
            // Animate in
            pbBadge.style.animation = 'none';
            pbBadge.offsetHeight; // reflow
            pbBadge.style.animation = '';
        } else {
            pbBadge.classList.add('hidden');
        }
        
        elements.resultsSection.classList.remove('hidden');
        document.getElementById('history-section').classList.remove('hidden');
        
        this.renderChart(resultData.wpmHistory || []);
        
        const isPremium = localStorage.getItem('speedtyper_premium') === 'true';
        if (!isPremium) {
            document.querySelectorAll('.ad-container').forEach(ad => {
                ad.style.display = 'flex';
            });
        }
        
        this.saveHistory(resultData);
    },
    
    chartInstance: null,
    
    renderChart(wpmHistory) {
        const ctx = document.getElementById('wpm-chart');
        if (!ctx) return;
        
        if (this.chartInstance) {
            this.chartInstance.destroy();
        }
        
        if (!window.Chart) {
            console.warn("Chart.js not loaded.");
            return;
        }
        
        const labels = wpmHistory.map((_, i) => i + 1);
        
        this.chartInstance = new Chart(ctx, {
            type: 'line',
            data: {
                labels: labels,
                datasets: [{
                    label: 'WPM',
                    data: wpmHistory,
                    borderColor: '#FACC15',
                    backgroundColor: 'rgba(250, 204, 21, 0.2)',
                    borderWidth: 3,
                    fill: true,
                    tension: 0.4,
                    pointRadius: 0,
                    pointHoverRadius: 6
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false }
                },
                scales: {
                    x: {
                        grid: { display: false },
                        title: { display: true, text: 'Seconds' }
                    },
                    y: {
                        beginAtZero: true,
                        title: { display: true, text: 'WPM' },
                        grid: { color: 'rgba(0,0,0,0.05)' }
                    }
                }
            }
        });
    },
    
    getPersonalBest() {
        if (this.history.length === 0) return 0;
        return Math.max(...this.history.map(r => r.wpm || 0));
    },

    getSpeedRating(wpm) {
        if (wpm >= 100) return { label: '⚡ Legendary Typist',  cls: 'legendary' };
        if (wpm >= 70)  return { label: '🏆 Pro Typist',        cls: 'pro' };
        if (wpm >= 50)  return { label: '🚀 Fast Typist',       cls: 'fast' };
        if (wpm >= 30)  return { label: '👍 Average Typist',    cls: 'average' };
        return           { label: '🌱 Beginner',              cls: 'beginner' };
    },

    clearHistory() {
        this.history = [];
        localStorage.removeItem('speedtyper_history');
        this.renderHistory();
        const histSection = document.getElementById('history-section');
        if (histSection) histSection.classList.add('hidden');
    },

    renderHistory() {
        const list = document.getElementById('score-history-list');
        if (!list) return;
        
        list.innerHTML = '';

        if (this.history.length === 0) {
            list.innerHTML = '<li class="score-item" style="justify-content:center; color:var(--text-muted);">No scores yet. Complete a test!</li>';
            return;
        }

        // Sort by WPM descending for leaderboard
        const sorted = [...this.history].sort((a, b) => b.wpm - a.wpm);
        const topWpm = sorted[0]?.wpm || 0;

        this.history.forEach((res, idx) => {
            const li = document.createElement('li');
            li.className = 'score-item';
            
            const date = new Date(res.date).toLocaleDateString();
            const time = new Date(res.date).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
            const isPB = (res.wpm === topWpm);
            const rank = idx + 1;
            
            li.innerHTML = `
                <div class="score-item-left">
                    <span class="score-rank ${isPB ? 'rank-gold' : ''}">${isPB ? '🏆' : '#' + rank}</span>
                    <div class="score-item-details">
                        <span style="font-weight: 600;">${res.time}s Test</span>
                        <span class="score-item-date">${date} ${time}</span>
                    </div>
                </div>
                <div class="score-item-wpm">${res.wpm} WPM <span style="font-size: 0.8rem; font-weight: normal; color: var(--text-muted);">(${res.accuracy}%)</span></div>
            `;
            list.appendChild(li);
        });
    },
    
    setupListeners() {
        const shareBtn = document.getElementById('share-result-btn');
        if (shareBtn) {
            shareBtn.addEventListener('click', () => {
                const wpm = document.getElementById('final-wpm').innerText;
                const cpm = document.getElementById('final-cpm').innerText;
                const acc = document.getElementById('final-accuracy').innerText;
                const txt = `I just scored ${wpm} WPM (${cpm} CPM) with ${acc} accuracy on SpeedTyper! Can you beat my score?`;
                if (navigator.share) {
                    navigator.share({
                        title: 'SpeedTyper Result',
                        text: txt,
                        url: window.location.href
                    }).catch(console.error);
                } else {
                    navigator.clipboard.writeText(txt).then(() => {
                        shareBtn.innerHTML = '<i class="fa-solid fa-check"></i> Copied!';
                        setTimeout(() => { shareBtn.innerHTML = '<i class="fa-solid fa-share-nodes"></i> Share'; }, 2000);
                    }).catch(() => prompt('Copy this to share:', txt));
                }
            });
        }

        const clearBtn = document.getElementById('clear-history-btn');
        if (clearBtn) {
            clearBtn.addEventListener('click', () => {
                if (confirm('Clear all scores from leaderboard?')) {
                    this.clearHistory();
                }
            });
        }
        
        const saveScoreBtn = document.getElementById('save-score-btn');
        if (saveScoreBtn) {
            saveScoreBtn.addEventListener('click', () => {
                alert('Your score is automatically saved to your local timeline!');
            });
        }
    }
};

import { typingEngine } from './typing-engine.js';
import { resultsManager } from './results.js';
import { premiumManager } from './premium.js';

document.addEventListener('DOMContentLoaded', () => {
    premiumManager.init();
    resultsManager.init();

    const elements = {
        testContainer:  document.getElementById('typing-test-container'),
        bounds:         document.getElementById('textarea-bounds'),
        textDisplay:    document.getElementById('text-display'),
        input:          document.getElementById('typing-input'),
        overlay:        document.getElementById('overlay-start'),
        timeDisplay:    document.getElementById('time-display'),
        wpmDisplay:     document.getElementById('current-wpm'),
        resultsSection: document.getElementById('results-section'),
        progressFill:   document.getElementById('progress-bar-fill'),
        ringFill:       document.getElementById('timer-ring-fill'),
        liveAccuracy:   document.getElementById('live-accuracy'),
    };

    typingEngine.init(elements);

    // ── Focus management ──────────────────────────────
    elements.bounds.addEventListener('click', () => elements.input.focus());
    elements.overlay.addEventListener('click', () => elements.input.focus());

    // ── Theme toggle ──────────────────────────────────
    const themeToggle = document.getElementById('theme-toggle');
    // Load saved theme
    if (localStorage.getItem('speedtyper_theme') === 'dark') {
        document.body.classList.add('dark-mode');
        themeToggle.querySelector('i').classList.replace('fa-moon', 'fa-sun');
    }
    themeToggle.addEventListener('click', () => {
        document.body.classList.toggle('dark-mode');
        const icon = themeToggle.querySelector('i');
        const isDark = document.body.classList.contains('dark-mode');
        icon.classList.replace(isDark ? 'fa-moon' : 'fa-sun', isDark ? 'fa-sun' : 'fa-moon');
        localStorage.setItem('speedtyper_theme', isDark ? 'dark' : 'light');
    });

    // ── Restart button ────────────────────────────────
    document.getElementById('restart-test-btn').addEventListener('click', () => {
        elements.resultsSection.classList.add('hidden');
        typingEngine.startTest();
        elements.input.focus();
    });

    // Try Again button
    const tryAgainBtn = document.getElementById('try-again-btn');
    if (tryAgainBtn) {
        tryAgainBtn.addEventListener('click', () => {
            elements.resultsSection.classList.add('hidden');
            typingEngine.startTest();
            elements.input.focus();
        });
    }

    // ── Difficulty selector ───────────────────────────
    const diffButtons = document.querySelectorAll('.diff-btn');
    diffButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            diffButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            typingEngine.setDifficulty(btn.dataset.difficulty);
            typingEngine.startTest();
            elements.input.focus();
        });
    });

    // ── Timer selector ────────────────────────────────
    const timerButtons = document.querySelectorAll('.timer-btn');
    timerButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            timerButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            typingEngine.setDuration(parseInt(btn.dataset.duration, 10));
            typingEngine.startTest();
            elements.input.focus();
        });
    });

    // ── Keyboard shortcuts ────────────────────────────
    document.addEventListener('keydown', (e) => {
        // Tab to focus input
        if (e.key === 'Tab') {
            e.preventDefault();
            elements.input.focus();
        }
        // Tab + Enter to restart
        if (e.key === 'Enter' && document.activeElement === elements.input) {
            elements.resultsSection.classList.add('hidden');
            typingEngine.startTest();
            elements.input.focus();
        }
        // Escape to blur
        if (e.key === 'Escape') {
            elements.input.blur();
        }
    });

    // ── Caps Lock detection ───────────────────────────
    const capsToast = document.getElementById('capslock-toast');
    let capsHideTimer = null;

    function showCapsWarning(on) {
        if (on) {
            capsToast.classList.remove('hidden');
            requestAnimationFrame(() => capsToast.classList.add('show'));
            clearTimeout(capsHideTimer);
        } else {
            capsToast.classList.remove('show');
            capsHideTimer = setTimeout(() => capsToast.classList.add('hidden'), 400);
        }
    }

    document.addEventListener('keydown', (e) => {
        if (e.getModifierState) {
            showCapsWarning(e.getModifierState('CapsLock'));
        }
    });
    document.addEventListener('keyup', (e) => {
        if (e.getModifierState) {
            showCapsWarning(e.getModifierState('CapsLock'));
        }
    });

    // ── Timer ring updater ────────────────────────────
    // Called by typingEngine every tick
    typingEngine.onTick = (timeLeft, duration) => {
        updateTimerRing(timeLeft, duration);
        updateProgressBar();
        updateLiveAccuracy();
    };

    typingEngine.onReset = (duration) => {
        updateTimerRing(duration, duration);
        resetProgressBar();
        elements.liveAccuracy.innerText = '—';
    };

    function updateTimerRing(timeLeft, duration) {
        const ring = elements.ringFill;
        if (!ring) return;
        const circumference = 113.1;
        const pct = timeLeft / duration;
        ring.style.strokeDashoffset = circumference * (1 - pct);

        // Color change in last 20% / 10%
        const danger  = timeLeft <= duration * 0.1;
        const warning = timeLeft <= duration * 0.2 && !danger;
        ring.classList.toggle('danger',  danger);
        ring.classList.toggle('warning', warning);
    }

    function updateProgressBar() {
        const fill = elements.progressFill;
        if (!fill) return;
        const pct = typingEngine.getProgressPercent();
        fill.style.width = pct + '%';
    }

    function resetProgressBar() {
        if (elements.progressFill) elements.progressFill.style.width = '0%';
    }

    function updateLiveAccuracy() {
        if (!elements.liveAccuracy) return;
        const acc = typingEngine.calculateAccuracy();
        elements.liveAccuracy.innerText = acc + '%';
        // Color feedback
        if (acc >= 95)      elements.liveAccuracy.style.color = 'var(--secondary)';
        else if (acc >= 80) elements.liveAccuracy.style.color = 'var(--text-main)';
        else                elements.liveAccuracy.style.color = 'var(--error)';
    }

    // Initial ring state
    const initDuration = typingEngine.duration;
    updateTimerRing(initDuration, initDuration);

    typingEngine.startTest();
});

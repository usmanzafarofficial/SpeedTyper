import { getRandomText } from './texts.js';
import { resultsManager } from './results.js';

export const typingEngine = {
    currentText: "",
    words: [],
    typedWords: [],
    currentWordIndex: 0,
    startTime: null,
    timer: null,
    timeLeft: 60,
    duration: 60,
    isTestActive: false,
    isFinished: false,
    totalKeystrokes: 0,
    correctKeystrokes: 0,
    wpmHistory: [],
    difficulty: 'medium',
    
    wordElements: [],
    elements: {},

    // Callbacks set by main.js
    onTick:  null,
    onReset: null,
    
    init(elements) {
        this.elements = elements;
        this.setupListeners();
    },
    
    setupListeners() {
        this.elements.input.addEventListener('input', (e) => this.handleInput(e));
        
        this.elements.input.addEventListener('keydown', (e) => {
            if (this.isFinished) {
                e.preventDefault();
                return;
            }
            if (!this.isTestActive && e.key.length === 1) { 
                this.startTimers();
                this.elements.overlay.classList.add('hidden');
            }
            if (e.key === 'Backspace') {
                if (this.elements.input.value === '' && this.typedWords.length > 0) {
                    const lastWord = this.typedWords.pop();
                    this.elements.input.value = lastWord;
                    this.currentWordIndex--;
                    e.preventDefault();
                    this.renderColors();
                }
            }
        });
        
        this.elements.input.addEventListener('focus', () => {
           if(!this.isTestActive) {
               this.elements.overlay.classList.add('hidden');
               this.renderColors(); 
           }
        });

        this.elements.input.addEventListener('blur', () => {
            if(!this.isTestActive) {
                this.elements.overlay.classList.remove('hidden');
            }
        });
    },
    
    setDifficulty(level) {
        this.difficulty = level;
    },

    setDuration(seconds) {
        this.duration = seconds;
        this.timeLeft = seconds;
    },

    startTest() {
        this.resetState();
        // Fill up to 150 words using the selected difficulty
        this.currentText = getRandomText(this.difficulty);
        while(this.currentText.split(' ').length < 150) {
            this.currentText += " " + getRandomText(this.difficulty);
        }
        this.words = this.currentText.split(' ').filter(w => w.trim() !== '');
        this.renderText();
        this.renderColors();
    },
    
    startTimers() {
        this.isTestActive = true;
        this.startTime = Date.now();
        this.timeLeft = this.duration;
        this.wpmHistory = [];
        this.updateTimeDisplay();
        this.timer = setInterval(() => this.tick(), 1000);
    },
    
    resetState() {
        clearInterval(this.timer);
        this.typedWords = [];
        this.currentWordIndex = 0;
        this.totalKeystrokes = 0;
        this.correctKeystrokes = 0;
        this.wpmHistory = [];
        this.isTestActive = false;
        this.isFinished = false;
        this.timeLeft = this.duration;
        this.elements.input.value = '';
        this.elements.input.disabled = false;
        this.updateTimeDisplay();
        if (this.elements.wpmDisplay) this.elements.wpmDisplay.innerText = '0';
        if (this.elements.resultsSection) this.elements.resultsSection.classList.add('hidden');
        if (this.elements.overlay) this.elements.overlay.classList.remove('hidden');
        if (this.elements.textDisplay) this.elements.textDisplay.scrollTop = 0;
        // Notify main.js of reset
        if (this.onReset) this.onReset(this.duration);
    },
    
    renderText() {
        this.elements.textDisplay.innerHTML = '';
        this.wordElements = [];
        
        this.words.forEach((word) => {
            const wordEl = document.createElement('div');
            wordEl.className = 'word';
            
            word.split('').forEach(char => {
                const charEl = document.createElement('span');
                charEl.className = 'char';
                charEl.innerText = char;
                charEl.dataset.char = char;
                wordEl.appendChild(charEl);
            });
            
            this.elements.textDisplay.appendChild(wordEl);
            this.wordElements.push(wordEl);
        });
    },
    
    handleInput(e) {
        if (this.isFinished) return;
        
        let inputValue = this.elements.input.value;
        
        if (inputValue.endsWith(' ') || e.data === ' ') {
            const trimmed = inputValue.trim();
            if (trimmed.length > 0 || this.typedWords.length > 0) { 
                this.typedWords.push(trimmed);
                this.elements.input.value = '';
                this.currentWordIndex++;
            } else {
                this.elements.input.value = '';
            }
        }
        
        this.renderColors();
    },
    
    renderColors() {
        this.correctKeystrokes = 0;
        this.totalKeystrokes = 0;
        let activeCharRect = null;
        
        this.wordElements.forEach((wordEl, wIdx) => {
            const expectedWord = this.words[wIdx];
            const charSpans = wordEl.querySelectorAll('.char');
            
            let typedWord = undefined;
            if (wIdx < this.currentWordIndex) {
                typedWord = this.typedWords[wIdx];
            } else if (wIdx === this.currentWordIndex) {
                typedWord = this.elements.input.value;
            }
            
            wordEl.className = 'word';
            charSpans.forEach(span => { span.className = 'char'; span.innerText = span.dataset.char; });
            Array.from(wordEl.querySelectorAll('.extra')).forEach(e => e.remove());
            
            if (typedWord !== undefined) {
                const isCurrent = (wIdx === this.currentWordIndex);
                if (isCurrent) wordEl.classList.add('active');
                
                let isWordError = false;
                const maxLen = Math.max(expectedWord.length, typedWord.length);
                
                for (let i = 0; i < maxLen; i++) {
                    if (i < expectedWord.length) {
                        const span = charSpans[i];
                        if (i < typedWord.length) {
                            this.totalKeystrokes++;
                            if (typedWord[i] === expectedWord[i]) {
                                span.classList.add('correct');
                                this.correctKeystrokes++;
                            } else {
                                if (!span.classList.contains('incorrect')) {
                                   wordEl.classList.add('shake');
                                   setTimeout(() => wordEl.classList.remove('shake'), 200);
                                }
                                span.classList.add('incorrect');
                                isWordError = true;
                            }
                        }
                        
                        if (isCurrent && i === typedWord.length) {
                            span.classList.add('caret-active');
                            activeCharRect = span;
                        }
                    } else {
                        if (i < typedWord.length) {
                            this.totalKeystrokes++;
                            const extra = document.createElement('span');
                            extra.className = 'char extra incorrect';
                            extra.innerText = typedWord[i];
                            wordEl.appendChild(extra);
                            isWordError = true;
                        }
                    }
                }
                
                if (!isCurrent) {
                    this.totalKeystrokes++; 
                    if (!isWordError && typedWord.length === expectedWord.length) {
                        this.correctKeystrokes++;
                    } else {
                        wordEl.classList.add('error-word');
                    }
                }
                
                if (isCurrent && typedWord.length >= expectedWord.length) {
                    const lastSpan = Array.from(wordEl.children).pop();
                    if (lastSpan) {
                        lastSpan.classList.add('caret-after');
                        activeCharRect = lastSpan;
                    }
                }
            } else {
                if (wIdx === this.currentWordIndex && this.typedWords.length === 0 && this.elements.input.value === '') {
                   charSpans[0].classList.add('caret-active');
                   activeCharRect = charSpans[0];
                }
            }
        });
        
        if (activeCharRect && this.elements.textDisplay) {
            const relativeTop = activeCharRect.offsetTop - this.elements.textDisplay.scrollTop;
            if (relativeTop > 70) { 
                this.elements.textDisplay.scrollTop += 38; 
            } else if (relativeTop < 0) {
                this.elements.textDisplay.scrollTop -= 38;
            }
        }
        
        this.updateStats();
    },
    
    tick() {
        this.timeLeft--;
        this.updateTimeDisplay();
        this.updateStats();
        
        if (this.isTestActive) {
            this.wpmHistory.push(this.calculateStandardWPM());
        }

        // Notify main.js for ring + progress updates
        if (this.onTick) this.onTick(this.timeLeft, this.duration);
        
        if (this.timeLeft <= 0) {
            this.endTest();
        }
    },
    
    updateTimeDisplay() {
        this.elements.timeDisplay.innerText = `${this.timeLeft}s`;
    },
    
    calculateStandardWPM() {
        const timeSpent = this.duration - this.timeLeft;
        const minutesElapsed = timeSpent / 60;
        if (minutesElapsed <= 0) return 0;
        return Math.round((this.correctKeystrokes / 5) / minutesElapsed) || 0;
    },
    
    calculateRawWPM() {
        const timeSpent = this.duration - this.timeLeft;
        const minutesElapsed = timeSpent / 60;
        if (minutesElapsed <= 0) return 0;
        return Math.round((this.totalKeystrokes / 5) / minutesElapsed) || 0;
    },
    
    calculateCPM() {
        const timeSpent = this.duration - this.timeLeft;
        const minutesElapsed = timeSpent / 60;
        if (minutesElapsed <= 0) return 0;
        return Math.round(this.correctKeystrokes / minutesElapsed) || 0;
    },

    getProgressPercent() {
        if (!this.words || this.words.length === 0) return 0;
        return Math.min(100, Math.round((this.currentWordIndex / this.words.length) * 100));
    },
    
    calculateAccuracy() {
        if (this.totalKeystrokes === 0) return 100;
        return Math.max(0, Math.round((this.correctKeystrokes / this.totalKeystrokes) * 100));
    },
    
    updateStats() {
        if (this.elements.wpmDisplay) {
            this.elements.wpmDisplay.innerText = this.calculateStandardWPM();
        }
    },
    
    endTest() {
        this.isTestActive = false;
        this.isFinished = true;
        clearInterval(this.timer);
        this.elements.input.disabled = true;
        
        const finalData = {
            wpm: this.calculateStandardWPM(),
            rawWpm: this.calculateRawWPM(),
            cpm: this.calculateCPM(),
            accuracy: this.calculateAccuracy(),
            time: this.duration,
            difficulty: this.difficulty,
            correctKeys: this.correctKeystrokes,
            wrongKeys: Math.max(0, this.totalKeystrokes - this.correctKeystrokes),
            wpmHistory: this.wpmHistory,
            date: new Date().toISOString()
        };
        
        if(resultsManager) {
            resultsManager.showResults(finalData, this.elements);
        }
    }
};

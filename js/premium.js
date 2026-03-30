export const premiumManager = {
    isPremium: false,
    
    init() {
        this.checkStatus();
        this.setupListeners();
        this.updateUI();
    },
    
    checkStatus() {
        const status = localStorage.getItem('speedtyper_premium');
        if (status === 'true') {
            this.isPremium = true;
        }
    },
    
    setupListeners() {
        const upgradeBtn = document.getElementById('upgrade-btn');
        const premiumModal = document.getElementById('premium-modal');
        const closeModal = document.getElementById('close-modal');
        const startTrialBtn = document.getElementById('start-trial-btn');
        const navPremium = document.getElementById('nav-premium');
        
        if (upgradeBtn) {
            upgradeBtn.addEventListener('click', () => {
                premiumModal.classList.remove('hidden');
            });
        }
        
        if (navPremium) {
            navPremium.addEventListener('click', (e) => {
                e.preventDefault();
                premiumModal.classList.remove('hidden');
            });
        }
        
        if (closeModal) {
            closeModal.addEventListener('click', () => {
                premiumModal.classList.add('hidden');
            });
        }
        
        if (startTrialBtn) {
            startTrialBtn.addEventListener('click', () => {
                this.upgradeUser();
                premiumModal.classList.add('hidden');
            });
        }
        
        // Close modal when clicking outside
        if (premiumModal) {
            premiumModal.addEventListener('click', (e) => {
                if (e.target === premiumModal) {
                    premiumModal.classList.add('hidden');
                }
            });
        }
    },
    
    upgradeUser() {
        this.isPremium = true;
        localStorage.setItem('speedtyper_premium', 'true');
        this.updateUI();
        alert('Welcome to SpeedTyper Pro! Enjoy your premium features.');
    },
    
    updateUI() {
        const premiumUpsellContainer = document.getElementById('premium-upsell-container');
        const hardDiffBtn = document.querySelector('[data-diff="hard"]');
        const adSlots = document.querySelectorAll('.ad-container');
        const navPremium = document.getElementById('nav-premium');
        
        if (this.isPremium) {
            // Hide upsell
            if (premiumUpsellContainer) {
                premiumUpsellContainer.innerHTML = `
                    <div class="premium-badge-large"><i class="fa-solid fa-crown"></i> PRO ACTIVE</div>
                    <h3>Pro Status Active</h3>
                    <p style="color: var(--text-muted); margin-top: 1rem; font-size: 0.9rem;">Thank you for your support!</p>
                `;
            }
            
            // Unlock hard difficulty visually
            if (hardDiffBtn) {
                const lockIcon = hardDiffBtn.querySelector('.premium-lock');
                if (lockIcon) lockIcon.remove();
            }
            
            // Hide ads visually
            adSlots.forEach(slot => {
                slot.style.display = 'none';
            });
            
            // Update nav
            if (navPremium) {
                navPremium.innerHTML = `<i class="fa-solid fa-crown"></i> Pro Active`;
                navPremium.style.color = '#10B981'; // Green to show active
                navPremium.style.pointerEvents = 'none';
            }
        }
    },
    
    canAccessHardDifficulty() {
        return this.isPremium;
    }
};

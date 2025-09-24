class ChickenRoadGame {
    constructor() {
        console.log('🐔 ChickenRoadGame constructor called');
        
        // Store instance globally for debugging
        window.chickenGame = this;
        
        this.clickCount = 0;
        this.currentScreen = 1;
        this.chickenPosition = 'start'; // start, 3x, 6x, 9x, 15x
        
        console.log('🔧 Initial state:', {
            clickCount: this.clickCount,
            currentScreen: this.currentScreen,
            chickenPosition: this.chickenPosition
        });
        
        // Wait for DOM to be fully ready
        this.initElements();
    }
    
    initElements() {
        console.log('🔍 Initializing elements...');
        
        this.chicken = document.getElementById('chicken');
        this.playBtn = document.getElementById('playBtn');
        this.winPopup = document.getElementById('winPopup');
        this.takeCashBtn = document.getElementById('takeCashBtn');
        this.emailForm = document.getElementById('emailForm');
        this.submitBtn = document.getElementById('submitBtn');
        this.road = document.getElementById('gameRoad');
        this.multiplierCircles = document.querySelectorAll('.multiplier-circle');
        
        console.log('📋 Elements found:', {
            chicken: !!this.chicken,
            playBtn: !!this.playBtn,
            winPopup: !!this.winPopup,
            takeCashBtn: !!this.takeCashBtn,
            emailForm: !!this.emailForm,
            submitBtn: !!this.submitBtn,
            road: !!this.road,
            multiplierCircles: this.multiplierCircles.length
        });
        
        if (this.playBtn) {
            this.init();
        } else {
            console.error('❌ Play button not found, retrying in 100ms...');
            setTimeout(() => this.initElements(), 100);
        }
    }

    init() {
        console.log('🎮 Initializing game events...');
        
        // Play button click handler
        if (this.playBtn) {
            this.playBtn.addEventListener('click', () => {
                console.log('🖱️ Play button clicked - calling handlePlay()');
                this.handlePlay();
            });
            console.log('✅ Play button event listener added');
        }
        
        // Take cash button handler
        if (this.takeCashBtn) {
            this.takeCashBtn.addEventListener('click', () => this.showEmailForm());
        }
        
        // Email form submit handler
        if (this.submitBtn) {
            this.submitBtn.addEventListener('click', () => this.handleEmailSubmit());
        }
        
        // Bet button handlers
        document.querySelectorAll('.bet-btn').forEach(btn => {
            btn.addEventListener('click', () => this.selectBet(btn));
        });

        // Prevent form submission on Enter
        const emailInput = document.getElementById('emailInput');
        if (emailInput) {
            emailInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    this.handleEmailSubmit();
                }
            });
        }
        
        console.log('✅ Game initialization complete');
    }

    selectBet(selectedBtn) {
        // Remove active class from all buttons
        document.querySelectorAll('.bet-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        // Add active class to selected button
        selectedBtn.classList.add('active');
    }

    handlePlay() {
        console.log('🎯 handlePlay called, clickCount:', this.clickCount);
        
        if (this.clickCount >= 2) return;

        this.clickCount++;
        console.log('📈 Click count increased to:', this.clickCount);
        
        this.playBtn.disabled = true;
        
        // Make chicken jump
        console.log('🦘 Making chicken jump...');
        this.makeChickenJump();
        
        // Handle screen transitions and multiplier activation
        setTimeout(() => {
            console.log('🔄 Handling screen transition...');
            this.handleScreenTransition();
            
            // Re-enable play button if not finished
            if (this.clickCount < 2) {
                console.log('🔓 Re-enabling play button...');
                setTimeout(() => {
                    this.playBtn.disabled = false;
                }, 1000);
            }
        }, 800);
    }

    makeChickenJump() {
        console.log('🦘 Making chicken jump animation...');
        this.chicken.classList.add('jumping');
        
        // Add celebration particles
        this.createJumpParticles();
        
        setTimeout(() => {
            this.chicken.classList.remove('jumping');
            console.log('✅ Jump animation complete');
        }, 800);
    }

    createJumpParticles() {
        const particles = [];
        for (let i = 0; i < 6; i++) {
            const particle = document.createElement('div');
            particle.innerHTML = '✨';
            particle.style.position = 'absolute';
            particle.style.fontSize = '16px';
            particle.style.color = '#ffd700';
            particle.style.left = '50%';
            particle.style.top = '50%';
            particle.style.transform = 'translate(-50%, -50%)';
            particle.style.opacity = '0';
            particle.style.zIndex = '999';
            particle.style.pointerEvents = 'none';
            
            this.chicken.appendChild(particle);
            particles.push(particle);
            
            // Animate particle
            setTimeout(() => {
                const angle = (i * 60) * Math.PI / 180;
                const distance = 40 + Math.random() * 20;
                const x = Math.cos(angle) * distance;
                const y = Math.sin(angle) * distance;
                
                particle.style.opacity = '1';
                particle.style.transform = `translate(${x}px, ${y}px) scale(1.5)`;
                particle.style.transition = 'all 0.8s ease-out';
                
                setTimeout(() => {
                    particle.style.opacity = '0';
                }, 400);
            }, i * 50);
        }
        
        // Remove particles after animation
        setTimeout(() => {
            particles.forEach(particle => {
                if (particle.parentNode) {
                    particle.parentNode.removeChild(particle);
                }
            });
        }, 1500);
    }

    handleScreenTransition() {
        console.log('🔄 Screen transition for click:', this.clickCount);
        
        if (this.clickCount === 1) {
            console.log('➡️ First click: moving to 3x');
            // First jump: Move to 3x on screen 1
            this.chickenPosition = '3x';
            this.moveChickenToPosition(1, '3x');
            this.activateMultiplier(0, '3x');
            this.addChickenGlow();
        } else if (this.clickCount === 2) {
            console.log('➡️ Second click: moving to 15x');
            // Second jump: Go directly to 15x on screen 2
            this.chickenPosition = '15x';
            this.resetPreviousMultipliers(); // Reset previous colors
            this.moveToScreen(2); // Move to screen 2
            setTimeout(() => {
                this.moveChickenToPosition(2, '15x');
                this.activateGoldenEgg();
                this.addChickenGlow();
                console.log('🏆 Showing win popup...');
                // Show win popup first
                setTimeout(() => {
                    this.showWinPopup();
                }, 1000);
            }, 300);
        }
    }

    moveChickenToPosition(screenNumber, multiplier) {
        console.log(`🐔 Moving chicken to screen ${screenNumber}, multiplier ${multiplier}`);
        
        let targetLane = null;
        const currentScreen = document.querySelector(`.screen-${screenNumber}`);
        
        if (multiplier === '3x') {
            // 3x is only on screen 1
            targetLane = currentScreen.querySelector('.lane-3x');
        } else if (multiplier === '6x') {
            // 6x can be on screen 1 or screen 2
            targetLane = currentScreen.querySelector('.lane-6x');
        } else if (multiplier === '9x') {
            // 9x is only on screen 2
            targetLane = currentScreen.querySelector('.lane-9x');
        } else if (multiplier === '15x') {
            // 15x is only on screen 2
            targetLane = currentScreen.querySelector('.lane-15x');
        }
        
        if (targetLane) {
            // Remove ALL existing chickens from the entire document
            const allChickens = document.querySelectorAll('.chicken');
            console.log('🗑️ Found chickens to remove:', allChickens.length);
            allChickens.forEach((chicken, index) => {
                console.log(`🗑️ Removing chicken ${index + 1}`);
                if (chicken && chicken.parentNode) {
                    chicken.parentNode.removeChild(chicken);
                }
            });
            
            // Wait a bit to ensure removal is complete
            setTimeout(() => {
                // Double check - remove any remaining chickens
                const remainingChickens = document.querySelectorAll('.chicken');
                remainingChickens.forEach(chicken => {
                    if (chicken && chicken.parentNode) {
                        chicken.parentNode.removeChild(chicken);
                    }
                });
            }, 50);
            
            // Add smooth transition animation
            setTimeout(() => {
                // Final check before creating new chicken
                const finalCheck = document.querySelectorAll('.chicken');
                if (finalCheck.length > 0) {
                    console.log('Warning: Still found chickens before creating new one:', finalCheck.length);
                    finalCheck.forEach(chicken => {
                        if (chicken && chicken.parentNode) {
                            chicken.parentNode.removeChild(chicken);
                        }
                    });
                }
                
                // Create new chicken in target lane
                const newChicken = document.createElement('div');
                newChicken.className = 'chicken smooth-transition';
                newChicken.id = 'chicken';
                newChicken.innerHTML = '<img src="https://i.postimg.cc/g2gnCywP/2025-09-23-18-09-43-1.png" alt="Chicken" class="chicken-img">';
                
                console.log('✨ Creating new chicken in lane:', multiplier);
                
                // Position chicken in the middle of the lane
                const diamond = targetLane.querySelector('.diamond');
                const multiplierElement = targetLane.querySelector('.multiplier-circle, .golden-egg');
                
                if (diamond && multiplierElement) {
                    // Insert chicken between diamond and multiplier
                    targetLane.insertBefore(newChicken, multiplierElement);
                } else {
                    // Fallback: add to lane
                    targetLane.appendChild(newChicken);
                }
                
                // Update chicken reference
                this.chicken = newChicken;
                
                // Add positioning styles to ensure chicken is visible
                newChicken.style.position = 'relative';
                newChicken.style.zIndex = '15';
                newChicken.style.margin = '15px 0';
                newChicken.style.display = 'flex';
                newChicken.style.alignItems = 'center';
                newChicken.style.justifyContent = 'center';
                
                // Add entrance animation
                newChicken.style.opacity = '0';
                newChicken.style.transform = 'scale(0.5) translateY(-20px)';
                
                setTimeout(() => {
                    newChicken.style.opacity = '1';
                    newChicken.style.transform = 'scale(1) translateY(0)';
                    console.log('✅ Chicken positioned successfully');
                }, 50);
            }, 250);
        } else {
            console.error('❌ Target lane not found for:', multiplier);
        }
    }

    moveToScreen(screenNumber) {
        this.currentScreen = screenNumber;
        if (screenNumber === 2) {
            this.road.className = 'road screen-2';
        } else if (screenNumber === 3) {
            this.road.className = 'road screen-3';
        } else if (screenNumber === 4) {
            this.road.className = 'road screen-4';
        } else {
            this.road.className = 'road screen-1';
        }
    }

    addChickenGlow() {
        // Add golden glow under chicken
        const chicken = document.querySelector('.chicken');
        if (chicken && chicken.parentNode) {
            chicken.parentNode.classList.add('active-glow');
        }
    }

    resetPreviousMultipliers() {
        // Reset all multiplier circles to original blue color
        this.multiplierCircles.forEach(circle => {
            circle.classList.remove('active');
            circle.style.boxShadow = '';
            circle.style.transform = '';
        });
        
        // Reset 9x circle on screen 2 if it exists
        const screen2 = document.querySelector('.screen-2');
        if (screen2) {
            const circle9x = screen2.querySelector('.multiplier-circle[data-multiplier="9"]');
            if (circle9x) {
                circle9x.classList.remove('active');
                circle9x.style.boxShadow = '';
                circle9x.style.transform = '';
            }
        }
        
        // Reset lane glows
        document.querySelectorAll('.lane').forEach(lane => {
            lane.classList.remove('active-glow');
        });
    }

    activateMultiplier(index, multiplier) {
        let circle;
        
        if (multiplier === '9x') {
            // Find 9x circle on screen 2
            const screen2 = document.querySelector('.screen-2');
            circle = screen2 ? screen2.querySelector('.multiplier-circle[data-multiplier="9"]') : null;
        } else {
            circle = this.multiplierCircles[index];
        }
        
        if (circle) {
            circle.classList.add('active');
            
            // Add enhanced glow effect
            circle.style.boxShadow = '0 0 30px rgba(40, 167, 69, 0.8), 0 0 60px rgba(255, 215, 0, 0.4)';
            
            // Animate the activation
            circle.style.transform = 'scale(1.3)';
            setTimeout(() => {
                circle.style.transform = 'scale(1.1)';
            }, 300);
        }
    }

    activateGoldenEgg() {
        const goldenEgg = document.querySelector('.golden-egg');
        if (goldenEgg) {
            // Add glow effects without moving or scaling the egg
            goldenEgg.style.boxShadow = '0 0 40px rgba(255, 215, 0, 0.8), 0 0 80px rgba(255, 215, 0, 0.4)';
        }
    }

    showWinPopup() {
        this.winPopup.classList.add('show');
        
        // Add celebration effects
        this.addCelebrationEffects();
    }

    addCelebrationEffects() {
        // Create floating particles
        const particles = [];
        for (let i = 0; i < 15; i++) {
            const particle = document.createElement('div');
            particle.innerHTML = ['✨', '💎', '🥚', '💰'][Math.floor(Math.random() * 4)];
            particle.style.position = 'absolute';
            particle.style.fontSize = '24px';
            particle.style.color = '#f1c40f';
            particle.style.left = Math.random() * 100 + '%';
            particle.style.top = Math.random() * 100 + '%';
            particle.style.opacity = '0';
            particle.style.animation = `float ${2 + Math.random() * 3}s ease-in-out infinite`;
            particle.style.zIndex = '999';
            particle.style.pointerEvents = 'none';
            
            this.winPopup.appendChild(particle);
            particles.push(particle);
            
            // Animate particle
            setTimeout(() => {
                particle.style.opacity = '1';
                particle.style.transform = 'translateY(-100px) scale(1.5) rotate(360deg)';
                particle.style.transition = 'all 2s ease-out';
            }, i * 100);
        }
        
        // Remove particles after animation
        setTimeout(() => {
            particles.forEach(particle => {
                if (particle.parentNode) {
                    particle.parentNode.removeChild(particle);
                }
            });
        }, 4000);
    }

    showEmailForm() {
        this.winPopup.classList.remove('show');
        setTimeout(() => {
            this.emailForm.classList.add('show');
            // Focus on email input
            setTimeout(() => {
                document.getElementById('emailInput').focus();
            }, 500);
        }, 300);
    }

    handleEmailSubmit() {
        const emailInput = document.getElementById('emailInput');
        const email = emailInput.value.trim();
        
        if (!email) {
            alert('Veuillez saisir votre adresse email');
            return;
        }
        
        if (!this.isValidEmail(email)) {
            alert('Veuillez saisir une adresse email valide');
            return;
        }
        
        // Simulate successful submission
        this.submitBtn.textContent = 'Envoi en cours...';
        this.submitBtn.disabled = true;
        
        setTimeout(() => {
            alert('Félicitations! Votre bonus a été envoyé à votre email!');
            this.resetGame();
        }, 2000);
    }

    isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    resetGame() {
        // Hide email form
        this.emailForm.classList.remove('show');
        
        // Reset game state
        this.clickCount = 0;
        this.currentScreen = 1;
        this.chickenPosition = 'start';
        this.playBtn.disabled = false;
        
        // Reset road position
        this.road.className = 'road screen-1';
        
        // Remove ALL chickens completely
        const allChickens = document.querySelectorAll('.chicken');
        console.log('Resetting game - removing chickens:', allChickens.length);
        allChickens.forEach((chicken, index) => {
            console.log(`Removing chicken ${index + 1} during reset`);
            if (chicken && chicken.parentNode) {
                chicken.parentNode.removeChild(chicken);
            }
        });
        
        // Add chicken back to start position
        const startLane = document.querySelector('.lane-start');
        if (startLane) {
            setTimeout(() => {
                // Final check before creating start chicken
                const finalCheck = document.querySelectorAll('.chicken');
                if (finalCheck.length > 0) {
                    finalCheck.forEach(chicken => {
                        if (chicken && chicken.parentNode) {
                            chicken.parentNode.removeChild(chicken);
                        }
                    });
                }
                
                const newChicken = document.createElement('div');
                newChicken.className = 'chicken';
                newChicken.id = 'chicken';
                newChicken.innerHTML = '<img src="https://i.postimg.cc/KYcFh13X/i-5.webp" alt="Chicken" class="chicken-img">';
                
                console.log('Creating start chicken during reset');
                
                // Position chicken in the middle of start lane
                const diamond = startLane.querySelector('.diamond');
                if (diamond) {
                    startLane.insertBefore(newChicken, diamond.nextSibling);
                } else {
                    startLane.appendChild(newChicken);
                }
                
                // Add positioning styles
                newChicken.style.position = 'relative';
                newChicken.style.zIndex = '10';
                newChicken.style.margin = '20px 0';
                
                this.chicken = newChicken;
            }, 100);
        }
        
        // Reset multiplier circles
        this.multiplierCircles.forEach(circle => {
            circle.classList.remove('active');
            circle.style.boxShadow = '';
            circle.style.transform = '';
        });
        
        // Reset lane glows
        document.querySelectorAll('.lane').forEach(lane => {
            lane.classList.remove('active-glow');
        });
        
        // Reset golden egg
        const goldenEgg = document.querySelector('.golden-egg');
        if (goldenEgg) {
            goldenEgg.style.transform = '';
            goldenEgg.style.boxShadow = '';
        }
        
        // Reset email form
        document.getElementById('emailInput').value = '';
        this.submitBtn.textContent = 'Récupérer le Bonus';
        this.submitBtn.disabled = false;
    }
}

// Additional CSS animations
const style = document.createElement('style');
style.textContent = `
@keyframes float {
    0%, 100% {
        transform: translateY(0) scale(1) rotate(0deg);
        opacity: 1;
    }
    50% {
        transform: translateY(-30px) scale(1.3) rotate(180deg);
        opacity: 0.8;
    }
}

.chicken-celebration {
    animation: celebration 1s ease-in-out infinite;
}

@keyframes celebration {
    0%, 100% { transform: rotate(0deg) scale(1); }
    25% { transform: rotate(-15deg) scale(1.1); }
    75% { transform: rotate(15deg) scale(1.1); }
}

.multiplier-circle.winning {
    animation: pulse 0.6s ease-in-out infinite;
}

@keyframes pulse {
    0%, 100% { transform: scale(1.1); }
    50% { transform: scale(1.4); }
}

.sparkle {
    position: absolute;
    width: 6px;
    height: 6px;
    background: #f1c40f;
    border-radius: 50%;
    animation: sparkle 1.5s ease-in-out infinite;
}

@keyframes sparkle {
    0%, 100% { opacity: 0; transform: scale(0) rotate(0deg); }
    50% { opacity: 1; transform: scale(1) rotate(180deg); }
}

.lane-glow-effect {
    position: absolute;
    bottom: 0;
    left: 0;
    right: 0;
    height: 20px;
    background: linear-gradient(to top, rgba(255, 215, 0, 0.6), transparent);
    animation: glowPulse 1s ease-in-out infinite;
}

@keyframes glowPulse {
    0%, 100% { opacity: 0.6; }
    50% { opacity: 1; }
}
`;
document.head.appendChild(style);

// Initialize game when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    console.log('DOM loaded, initializing game...');
    new ChickenRoadGame();
});

// Fallback initialization for already loaded DOM
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        console.log('Fallback: DOM loaded, initializing game...');
        new ChickenRoadGame();
    });
} else {
    console.log('DOM already loaded, initializing game immediately...');
    new ChickenRoadGame();
}

// Additional fallback for window load
window.addEventListener('load', () => {
    console.log('Window loaded, checking if game exists...');
    if (!window.chickenGame) {
        console.log('Game not found, creating new instance...');
        window.chickenGame = new ChickenRoadGame();
    }
});

// Add touch support for mobile
document.addEventListener('touchstart', function() {}, {passive: true});

// Prevent zoom on double tap
document.addEventListener('touchend', function (event) {
    event.preventDefault();
}, {passive: false});

// Add loading animation
window.addEventListener('load', () => {
    document.body.style.opacity = '0';
    document.body.style.transition = 'opacity 0.5s ease';
    
    setTimeout(() => {
        document.body.style.opacity = '1';
    }, 100);
});
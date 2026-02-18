// ===== RESPONSIVE HELPERS =====
// Handles responsive behavior and touch interactions
class ResponsiveHelpers {
    static init() {
        this.setupViewport();
        this.setupTouchSupport();
        this.setupKeyboardShortcuts();
    }
    
    // Configure viewport for mobile devices
    static setupViewport() {
        if (!document.querySelector('meta[name="viewport"]')) {
            const meta = document.createElement('meta');
            meta.name = 'viewport';
            meta.content = 'width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no';
            document.head.appendChild(meta);
        }
        
        document.body.classList.add('responsive-enabled');
    }
    
    // Add touch support for mobile devices
    static setupTouchSupport() {
        const buttons = document.querySelectorAll('button, .btn, .move-btn');
        buttons.forEach(btn => {
            // Prevent multi-touch zoom
            btn.addEventListener('touchstart', (e) => {
                if (e.touches.length > 1) {
                    e.preventDefault();
                }
            }, { passive: false });
            
            // Add touch feedback
            btn.addEventListener('touchend', (e) => {
                btn.style.transform = 'scale(0.98)';
                setTimeout(() => {
                    btn.style.transform = '';
                }, 150);
            });
        });
    }
    
    // Add keyboard shortcuts for battle actions
    static setupKeyboardShortcuts() {
        document.addEventListener('keydown', (e) => {
            // Number keys 1-6 for move selection
            if (e.key >= '1' && e.key <= '6') {
                const moveIndex = parseInt(e.key) - 1;
                const moveButtons = document.querySelectorAll('.move-btn:not(:disabled)');
                
                if (moveIndex < moveButtons.length) {
                    moveButtons[moveIndex].click();
                    moveButtons[moveIndex].focus();
                }
            }
            
            // Escape to cancel
            if (e.key === 'Escape') {
                const cancelBtn = document.querySelector('.secondary-btn[data-action="cancel"]');
                if (cancelBtn) cancelBtn.click();
            }
            
            // Spacebar for primary action
            if (e.key === ' ' || e.key === 'Spacebar') {
                const activeButton = document.querySelector('.battle-action-btn:not(:disabled)');
                if (activeButton) activeButton.click();
            }
        });
    }
    
    // Determine current screen size category
    static getScreenSize() {
        const width = window.innerWidth;
        if (width < 480) return 'xs';
        if (width < 768) return 'sm';
        if (width < 1024) return 'md';
        if (width < 1280) return 'lg';
        return 'xl';
    }
    
    // Adjust container height based on viewport
    static adjustContainerHeight() {
        const battleContainer = document.querySelector('.battle-container');
        if (!battleContainer) return;
        
        const screenHeight = window.innerHeight;
        const headerHeight = document.querySelector('header')?.offsetHeight || 60;
        const footerHeight = document.querySelector('footer')?.offsetHeight || 40;
        
        const availableHeight = screenHeight - headerHeight - footerHeight - 40;
        battleContainer.style.minHeight = Math.max(500, availableHeight) + 'px';
    }
    
    // Enable smooth scrolling for content areas
    static makeScrollableAreas() {
        const scrollableAreas = document.querySelectorAll('.battle-log, .move-grid, .move-info-container');
        scrollableAreas.forEach(area => {
            area.style.scrollBehavior = 'smooth';
            area.style.overscrollBehavior = 'contain';
        });
    }
}

// Initialize responsive helpers on page load
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => ResponsiveHelpers.init());
} else {
    ResponsiveHelpers.init();
}

// Recalculate layout on window resize
let resizeTimer;
window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
        ResponsiveHelpers.adjustContainerHeight();
    }, 250);
});

window.ResponsiveHelpers = ResponsiveHelpers;


// ===== BATTLE TEAM LOADER =====
// Manages loading team data (placeholder for future Firebase integration)
class BattleTeamLoader {
    constructor() {
        this.userTeam = [];
        this.selectedPokemon = null;
    }
    
    // Load team from Firebase (placeholder)
    async loadTeam(userId) {
        try {
            const db = firebase.firestore();
            const teamRef = db.collection('users').doc(userId).collection('team').doc('current');
            const doc = await teamRef.get();
            
            if (doc.exists) {
                const teamData = doc.data();
                this.userTeam = teamData.pokemon || [];
                return this.userTeam;
            }
            return [];
        } catch (error) {
            console.error('Error loading team:', error);
            return [];
        }
    }
    
    getSelectedPokemon() {
        return this.selectedPokemon;
    }
    
    setSelectedPokemon(pokemon) {
        this.selectedPokemon = pokemon;
    }
}


// ===== BATTLE UTILITIES =====
// Common utility functions for battle system
class BattleUtilities {
    // Get color for Pokémon type
    static getTypeColor(type) {
        const typeColors = {
            'normal': '#A8A878', 'fire': '#F08030', 'water': '#6890F0',
            'electric': '#F8D030', 'grass': '#78C850', 'ice': '#98D8D8',
            'fighting': '#C03028', 'poison': '#A040A0', 'ground': '#E0C068',
            'flying': '#A890F0', 'psychic': '#F85888', 'bug': '#A8B820',
            'rock': '#B8A038', 'ghost': '#705898', 'dragon': '#7038F8',
            'dark': '#705848', 'steel': '#B8B8D0', 'fairy': '#EE99AC'
        };
        return typeColors[type] || '#68A090';
    }
    
    // Format Pokémon name for display
    static formatName(name) {
        return name?.charAt(0).toUpperCase() + name?.slice(1) || 'Unknown';
    }
    
    // Get current screen size category
    static getScreenSize() {
        const width = window.innerWidth;
        if (width < 480) return 'xs';
        if (width < 768) return 'sm';
        if (width < 1024) return 'md';
        if (width < 1280) return 'lg';
        return 'xl';
    }
}

// Initialize responsive helpers
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => ResponsiveHelpers.init());
} else {
    ResponsiveHelpers.init();
}

// Export classes to window
window.ResponsiveHelpers = ResponsiveHelpers;
window.BattleTeamLoader = BattleTeamLoader;
window.BattleUtilities = BattleUtilities;
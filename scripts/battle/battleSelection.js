// ===== BATTLE SELECTION LOGIC =====
// Manages the battle setup and opponent selection
class BattleSelection {
    constructor() {
        this.selectedPlayerPokemon = null;
        this.selectedOpponent = null;
        this.difficulty = 'medium';
        this.battleType = 'wild';
        
        // Load player's team from storage
        this.playerTeam = JSON.parse(localStorage.getItem('pokemonTeam') || '[]');
        
        this.initializeEventListeners();
        this.loadTeamIntoSelection();
        this.updateOpponentPreview();
        
        console.log('BattleSelection initialized');
    }
    
    // Set up all event listeners for battle selection
    initializeEventListeners() {
        const difficultySelect = document.getElementById('difficulty');
        if (difficultySelect) {
            difficultySelect.addEventListener('change', (e) => {
                this.difficulty = e.target.value;
                this.updateOpponentPreview();
            });
        }
        
        const battleTypeSelect = document.getElementById('battleType');
        if (battleTypeSelect) {
            battleTypeSelect.addEventListener('change', (e) => {
                this.battleType = e.target.value;
                this.updateOpponentPreview();
            });
        }
        
        const aiLevelSelect = document.getElementById('aiLevel');
        if (aiLevelSelect) {
            aiLevelSelect.addEventListener('change', (e) => {
                this.updateOpponentPreview();
            });
        }
        
        const startBattleBtn = document.getElementById('startBattleBtn');
        if (startBattleBtn) {
            startBattleBtn.addEventListener('click', () => this.startBattle());
        }
    }
    
    // Display player's team in the selection grid
    loadTeamIntoSelection() {
        const teamSelection = document.querySelector('.team-selection');
        if (!teamSelection) return;
        
        teamSelection.innerHTML = '';
        
        if (this.playerTeam.length === 0) {
            teamSelection.innerHTML = '<p class="no-team">No Pokémon in team! Go to "My Team" first.</p>';
            return;
        }
        
        this.playerTeam.forEach((pokemon, index) => {
            const teamPokemon = document.createElement('div');
            teamPokemon.className = 'team-pokemon';
            teamPokemon.dataset.index = index;
            
            const pokemonName = pokemon.name.charAt(0).toUpperCase() + pokemon.name.slice(1);
            
            teamPokemon.innerHTML = `
                <img src="${pokemon.sprite}" alt="${pokemonName}" 
                    onerror="this.src='https://via.placeholder.com/80?text=Pokemon'">
                <h4>${pokemonName}</h4>
                <span class="level">Lv. ${pokemon.level || 5}</span>
            `;
            
            teamPokemon.addEventListener('click', () => {
                this.selectPlayerPokemon(index);
            });
            
            teamSelection.appendChild(teamPokemon);
        });
    }
    
    // Handle player Pokémon selection
    selectPlayerPokemon(index) {
        this.selectedPlayerPokemon = this.playerTeam[index];
        
        // Update UI to show selection
        document.querySelectorAll('.team-pokemon').forEach(p => {
            p.classList.remove('selected');
        });
        
        const selected = document.querySelector(`.team-pokemon[data-index="${index}"]`);
        if (selected) {
            selected.classList.add('selected');
        }
        
        this.updateStartBattleButton();
    }
    
    // Generate and display opponent preview
    async updateOpponentPreview() {
        console.log('updateOpponentPreview called with difficulty:', this.difficulty);
        
        try {
            const opponent = await this.generateOpponent(this.difficulty);
            console.log('Generated opponent:', opponent);
            
            this.selectedOpponent = opponent;
            this.updatePreviewUI(opponent);
            
            console.log('Opponent preview should be updated to:', opponent.name);
        } catch (error) {
            console.error('Error updating opponent preview:', error);
        }
    }
    
    // Generate opponent based on difficulty setting
    async generateOpponent(difficulty) {
        const levelSelect = document.getElementById('aiLevel');
        const selectedLevel = levelSelect ? parseInt(levelSelect.value) : 10;
        
        console.log('Generating opponent with difficulty:', difficulty, 'level:', selectedLevel);
        
        // Different Pokémon pools for each difficulty
        const pools = {
            easy: [1, 4, 7, 10, 13, 16, 19, 21, 23, 25, 27, 29, 32, 37, 39, 41, 43, 46, 48, 50],
            medium: [52, 54, 56, 58, 60, 63, 66, 69, 72, 74, 77, 79, 81, 84, 86, 88, 90, 92, 96, 98],
            hard: [3, 6, 9, 59, 65, 68, 76, 78, 80, 89, 91, 94, 101, 103, 105, 106, 107, 112, 115, 121]
        };
        
        const pool = pools[difficulty] || pools.medium;
        const randomId = pool[Math.floor(Math.random() * pool.length)];
        
        return await this.fetchPokemonData(randomId, difficulty, selectedLevel);
    }
    
    // Fetch Pokémon data from PokeAPI
    async fetchPokemonData(id, difficulty, level) {
        try {
            const response = await fetch(`https://pokeapi.co/api/v2/pokemon/${id}`);
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const data = await response.json();
            console.log('Fetched Pokémon data:', data.name);
            
            const selectedLevel = level || 10;
            
            return {
                id: data.id,
                name: data.name,
                sprite: data.sprites.other['official-artwork']?.front_default ||
                    data.sprites.other['dream_world']?.front_default ||
                    data.sprites.front_default ||
                    this.getDefaultSprite(),
                types: data.types.map(t => t.type.name),
                stats: {
                    hp: data.stats[0].base_stat,
                    attack: data.stats[1].base_stat,
                    defense: data.stats[2].base_stat,
                    specialAttack: data.stats[3].base_stat,
                    specialDefense: data.stats[4].base_stat,
                    speed: data.stats[5].base_stat
                },
                level: selectedLevel
            };
        } catch (error) {
            console.error('Error fetching Pokémon data:', error);
            return this.getFallbackOpponent(difficulty, level);
        }
    }
    
    getDefaultSprite() {
        return 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/25.png';
    }
    
    // Fallback opponent if API fails
    getFallbackOpponent(difficulty, level) {
        const selectedLevel = level || 10;
        return {
            id: 25,
            name: 'pikachu',
            sprite: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/25.png',
            types: ['electric'],
            stats: {
                hp: 35,
                attack: 55,
                defense: 40,
                specialAttack: 50,
                specialDefense: 50,
                speed: 90
            },
            level: selectedLevel
        };
    }
    
    // Update opponent preview in UI
    updatePreviewUI(opponent) {
        const previewImg = document.getElementById('opponentPreviewImg');
        const previewName = document.getElementById('opponentPreviewName');
        const previewLevel = document.getElementById('opponentPreviewLevel');
        const previewTypes = document.getElementById('opponentPreviewTypes');
        
        if (!opponent) {
            console.error('No opponent data provided to updatePreviewUI');
            return;
        }
        
        if (previewImg) {
            previewImg.src = opponent.sprite || this.getDefaultSprite();
            previewImg.alt = opponent.name || 'Opponent Pokémon';
            console.log('Setting opponent image to:', opponent.sprite);
        }
        
        if (previewName) {
            previewName.textContent = opponent.name ? 
                opponent.name.charAt(0).toUpperCase() + opponent.name.slice(1) : 
                'Opponent';
            console.log('Setting opponent name to:', opponent.name);
        }
        
        if (previewLevel) {
            const levelText = opponent.level ? `Lv. ${opponent.level}` : 'Lv. 10';
            previewLevel.textContent = levelText;
            console.log('Setting opponent level to:', opponent.level);
        }
        
        if (previewTypes && opponent.types) {
            previewTypes.innerHTML = '';
            
            opponent.types.forEach(type => {
                if (type) {
                    const typeBadge = document.createElement('span');
                    typeBadge.className = `type-badge type-${type}`;
                    typeBadge.textContent = type.charAt(0).toUpperCase() + type.slice(1);
                    previewTypes.appendChild(typeBadge);
                }
            });
            console.log('Setting opponent types:', opponent.types);
        }
        
        console.log('Preview updated successfully for:', opponent.name);
    }
    
    // Enable/disable start button based on selection
    updateStartBattleButton() {
        const startBattleBtn = document.getElementById('startBattleBtn');
        if (startBattleBtn) {
            startBattleBtn.disabled = !this.selectedPlayerPokemon;
        }
    }
    
    // Initialize and start the battle
    startBattle() {
        if (!this.selectedPlayerPokemon) {
            alert('Please select a Pokémon from your team!');
            return;
        }
        
        if (!this.selectedOpponent) {
            alert('Opponent not loaded yet. Please wait...');
            return;
        }
        
        console.log('Starting battle with opponent:', this.selectedOpponent.name);
        
        // Switch to battle arena view
        document.querySelectorAll('.battle-section').forEach(section => {
            section.classList.remove('active');
        });
        
        const battleArena = document.getElementById('battleArena');
        if (battleArena) {
            battleArena.classList.add('active');
            
            this.initializeBattleUI();
            
            // Create battle engine instance
            window.currentBattle = new BattleEngine(
                this.selectedPlayerPokemon,
                this.selectedOpponent,
                this.difficulty
            );
            
            // Initialize move UI if available
            if (typeof BattleMoveUI !== 'undefined') {
                window.battleMoveUI = new BattleMoveUI(this);
                window.battleMoveUI.initializeForBattle(
                    this.selectedPlayerPokemon,
                    this.selectedOpponent
                );
            }
            
            this.updateBattleUI();
            this.showTurnIndicator('player');
        }
    }
    
    // Set up initial battle UI state
    initializeBattleUI() {
        // Set player Pokémon display
        const playerImg = document.getElementById('playerPokemonImg');
        const playerName = document.getElementById('playerName');
        
        if (playerImg && this.selectedPlayerPokemon) {
            playerImg.src = this.selectedPlayerPokemon.sprite;
            playerImg.alt = this.selectedPlayerPokemon.name;
        }
        if (playerName && this.selectedPlayerPokemon) {
            playerName.textContent = 
                this.selectedPlayerPokemon.name.charAt(0).toUpperCase() + 
                this.selectedPlayerPokemon.name.slice(1);
        }
        
        // Set opponent Pokémon display
        const opponentImg = document.getElementById('opponentPokemonImg');
        const opponentName = document.getElementById('opponentName');
        
        if (opponentImg && this.selectedOpponent) {
            opponentImg.src = this.selectedOpponent.sprite;
            opponentImg.alt = this.selectedOpponent.name;
        }
        if (opponentName && this.selectedOpponent) {
            opponentName.textContent = 
                this.selectedOpponent.name.charAt(0).toUpperCase() + 
                this.selectedOpponent.name.slice(1);
        }
        
        // Initialize health bars
        if (this.selectedPlayerPokemon && this.selectedPlayerPokemon.stats) {
            this.updateHealthBar('player', 
                this.selectedPlayerPokemon.stats.hp, 
                this.selectedPlayerPokemon.stats.hp
            );
        }
        
        if (this.selectedOpponent && this.selectedOpponent.stats) {
            this.updateHealthBar('opponent',
                this.selectedOpponent.stats.hp,
                this.selectedOpponent.stats.hp
            );
        }
    }
    
    // Update battle UI with current state
    updateBattleUI() {
        if (!window.currentBattle) return;
        
        const state = window.currentBattle.getBattleState();
        
        this.updateHealthBar('player', state.player.hp, state.player.maxHP);
        this.updateHealthBar('opponent', state.ai.hp, state.ai.maxHP);
        this.updateBattleLog(state.log);
        this.updateTurnIndicator(state.turn);
    }
    
    // Update health bar display
    updateHealthBar(side, currentHP, maxHP) {
        const healthFill = document.querySelector(`.pokemon-display.${side} .health-fill`);
        const healthText = document.querySelector(`.pokemon-display.${side} .hp-text`);
        
        if (healthFill) {
            const percentage = (currentHP / maxHP) * 100;
            healthFill.style.width = `${percentage}%`;
            
            if (percentage < 25) {
                healthFill.classList.add('danger');
            } else {
                healthFill.classList.remove('danger');
            }
        }
        
        if (healthText) {
            healthText.textContent = `${Math.floor(currentHP)}/${maxHP}`;
        }
    }
    
    // Update battle log display
    updateBattleLog(messages) {
        const battleLog = document.querySelector('.battle-log');
        if (battleLog) {
            battleLog.innerHTML = messages.map(msg => `<p>${msg}</p>`).join('');
            battleLog.scrollTop = battleLog.scrollHeight;
        }
    }
    
    // Update turn indicator
    updateTurnIndicator(turn) {
        this.showTurnIndicator(turn);
    }
    
    // Show whose turn it is
    showTurnIndicator(turn) {
        const turnIndicator = document.querySelector('.turn-indicator');
        if (turnIndicator) {
            turnIndicator.textContent = turn === 'player' ? 'Your Turn!' : 'Opponent\'s Turn!';
            turnIndicator.style.display = 'block';
            
            setTimeout(() => {
                turnIndicator.style.display = 'none';
            }, 1500);
        }
    }
}

// Initialize when page loads
document.addEventListener('DOMContentLoaded', function() {
    console.log('Battle page loaded');
    
    if (document.querySelector('.battle-section')) {
        window.battleSelection = new BattleSelection();
    }
});
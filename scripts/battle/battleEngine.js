// ===== BATTLE ENGINE =====
// Core battle logic and state management
class BattleEngine {
    constructor(playerPokemon, opponentPokemon, difficulty = 'medium') {
        console.log('BattleEngine: Initializing battle...');
        console.log('Player:', playerPokemon);
        console.log('Opponent:', opponentPokemon);
        
        // Initialize moves database if not available
        if (!window.MovesDatabase) {
            console.error('MovesDatabase not found in window!');
            window.MovesDatabase = {
                getMovesForPokemon: function(pokemon) {
                    console.log('Using fallback MovesDatabase for:', pokemon.name || pokemon);
                    return [
                        {
                            name: 'tackle',
                            displayName: 'Tackle',
                            type: 'normal',
                            power: 40,
                            accuracy: 100,
                            pp: 35,
                            maxPP: 35,
                            category: 'physical'
                        },
                        {
                            name: 'growl',
                            displayName: 'Growl',
                            type: 'normal',
                            power: 0,
                            accuracy: 100,
                            pp: 40,
                            maxPP: 40,
                            category: 'status'
                        }
                    ];
                }
            };
        }
        
        // Load moves for both Pokémon
        let playerMoves = [];
        let opponentMoves = [];
        
        try {
            if (typeof MovesDatabase.getMovesForPokemon === 'function') {
                playerMoves = MovesDatabase.getMovesForPokemon(playerPokemon);
                opponentMoves = MovesDatabase.getMovesForPokemon(opponentPokemon);
            }
        } catch (error) {
            console.error('Error getting moves:', error);
            // Fallback to basic tackle move
            playerMoves = [
                {
                    name: 'tackle',
                    displayName: 'Tackle',
                    type: 'normal',
                    power: 40,
                    accuracy: 100,
                    pp: 35,
                    maxPP: 35,
                    category: 'physical'
                }
            ];
            opponentMoves = playerMoves.slice();
        }
        
        console.log('Player moves:', playerMoves);
        console.log('Opponent moves:', opponentMoves);
        
        // Normalize Pokémon data to ensure all required fields exist
        const normalizedPlayer = this.normalizePokemonData(playerPokemon);
        const normalizedOpponent = this.normalizePokemonData(opponentPokemon);
        
        // Set up player battle state
        this.player = {
            pokemon: normalizedPlayer,
            moves: playerMoves,
            currentHP: normalizedPlayer.currentHP,
            maxHP: normalizedPlayer.stats.hp
        };
        
        // Set up opponent battle state
        this.opponent = {
            pokemon: normalizedOpponent,
            moves: opponentMoves,
            currentHP: normalizedOpponent.currentHP,
            maxHP: normalizedOpponent.stats.hp
        };
        
        this.ai = this.opponent;
        this.difficulty = difficulty;
        
        // Initialize battle state
        this.turn = 'player';
        this.battleLog = [];
        this.isBattleOver = false;
        this.winner = null;
        
        // Store move system reference
        this.moveSystem = MovesDatabase;
        this.playerMoves = this.getPlayerMovesSafe(this.player.pokemon.name);
        this.aiMoves = this.getPlayerMovesSafe(this.ai.pokemon.name);

        this.initializeBattle();
        
        console.log('BattleEngine initialized:', {
            player: this.player.pokemon.name,
            opponent: this.ai.pokemon.name,
            difficulty: difficulty
        });
    }
    
    // Safely retrieve moves for a Pokémon with fallback
    getPlayerMovesSafe(pokemonName) {
        if (window.MovesDatabase && typeof window.MovesDatabase.getMovesForPokemon === 'function') {
            try {
                return window.MovesDatabase.getMovesForPokemon(pokemonName);
            } catch (error) {
                console.warn('MovesDatabase.getMovesForPokemon failed:', error);
            }
        }
        
        console.log('Using fallback moves for:', pokemonName);
        return [
            {
                name: 'tackle',
                displayName: 'Tackle',
                type: 'normal',
                power: 40,
                accuracy: 100,
                pp: 35,
                maxPP: 35,
                category: 'physical'
            },
            {
                name: 'growl',
                displayName: 'Growl',
                type: 'normal',
                power: 0,
                accuracy: 100,
                pp: 40,
                maxPP: 40,
                category: 'status'
            }
        ];
    }
    
    // Ensure Pokémon data has all required fields with valid defaults
    normalizePokemonData(pokemon) {
        if (!pokemon) return null;
        
        // Deep clone to avoid reference issues
        const normalized = JSON.parse(JSON.stringify(pokemon));
        
        // Ensure stats object exists with defaults
        if (!normalized.stats) {
            normalized.stats = {
                hp: 50,
                attack: 50,
                defense: 50,
                specialAttack: 50,
                specialDefense: 50,
                speed: 50
            };
        } else {
            const defaultStats = {
                hp: 50,
                attack: 50,
                defense: 50,
                specialAttack: 50,
                specialDefense: 50,
                speed: 50
            };
            
            normalized.stats = { ...defaultStats, ...normalized.stats };
        }
        
        // Initialize currentHP if not present
        if (typeof normalized.currentHP === 'undefined') {
            normalized.currentHP = normalized.stats.hp;
        }
        
        // Validate and sanitize currentHP
        normalized.currentHP = Number(normalized.currentHP);
        if (isNaN(normalized.currentHP) || normalized.currentHP < 0) {
            normalized.currentHP = normalized.stats.hp;
        }
        
        // Cap currentHP at max HP
        if (normalized.currentHP > normalized.stats.hp) {
            normalized.currentHP = normalized.stats.hp;
        }
        
        // Ensure level exists and is valid
        if (!normalized.level || normalized.level < 1) {
            normalized.level = 5;
        }
        
        // Ensure sprite URL exists
        if (!normalized.sprite || normalized.sprite === '') {
            normalized.sprite = 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/25.png';
        }
        
        // Ensure types array exists
        if (!Array.isArray(normalized.types) || normalized.types.length === 0) {
            normalized.types = ['normal'];
        }
        
        // Ensure name exists
        if (!normalized.name) {
            normalized.name = 'unknown';
        }
        
        return normalized;
    }
    
    // Set up initial battle state
    initializeBattle() {
        this.player.pokemon.currentHP = this.player.pokemon.stats.hp;
        this.opponent.pokemon.currentHP = this.opponent.pokemon.stats.hp;
        
        this.addLog(`A wild ${this.formatName(this.opponent.pokemon.name)} appeared!`);
        this.addLog(`Go! ${this.formatName(this.player.pokemon.name)}!`);
    }
    
    // Capitalize Pokémon name for display
    formatName(name) {
        if (!name) return 'Unknown';
        return name.charAt(0).toUpperCase() + name.slice(1);
    }
    
    // ===== MOVE EXECUTION =====
    
    // Execute a move chosen by the player
    executePlayerMove(moveName) {
        if (this.turn !== 'player' || this.isBattleOver) {
            return { success: false, message: 'Not your turn!' };
        }
        
        const move = window.MovesDatabase.getMoveByName(moveName);
        if (!move) {
            return { success: false, message: `Move ${moveName} not found!` };
        }
        
        if (move.pp <= 0) {
            return { success: false, message: `No PP left for ${move.displayName}!` };
        }
        
        move.pp--;
        
        const result = window.MovesDatabase.executeMove(
            moveName,
            this.player.pokemon,
            this.ai.pokemon,
            'player',
            this
        );
        
        if (result.success) {
            this.addLog(result.message);
            this.turn = 'ai';
            
            if (this.checkBattleEnd()) {
                return result;
            }
            
            // Schedule AI turn after a delay for better UX
            setTimeout(() => {
                this.aiChooseAndExecuteMove();
            }, 1500);
        } else if (result.message) {
            this.addLog(result.message);
        }
        
        return result;
    }

    // Execute a move chosen by the AI
    executeAIMove(moveName) {
        console.log('AI executing move:', moveName);
        
        if (this.turn !== 'ai' || this.isBattleOver) {
            console.log('Not AI turn or battle over');
            return { success: false, message: 'Not AI turn!' };
        }
        
        const move = window.MovesDatabase.getMoveByName(moveName);
        if (!move) {
            console.error(`Move ${moveName} not found!`);
            return { success: false, message: `Move ${moveName} not found!` };
        }
        
        if (move.pp <= 0) {
            console.error(`No PP left for ${move.displayName}!`);
            return { success: false, message: `No PP left for ${move.displayName}!` };
        }
        
        const result = window.MovesDatabase.executeMove(
            moveName,
            this.ai.pokemon,
            this.player.pokemon,
            'ai',
            this
        );
        
        if (result.success) {
            move.pp--;
            
            this.addLog(result.message);
            this.turn = 'player';
            this.checkBattleEnd();
        } else if (result.message) {
            this.addLog(result.message);
        }
        
        return result;
    }

    // ===== AI DECISION MAKING =====
    
    // AI selects and executes a move based on difficulty setting
    aiChooseAndExecuteMove() {
        console.log('AI choosing move...');
        
        if (this.turn !== 'ai' || this.isBattleOver) {
            console.log('Not AI turn or battle over');
            return false;
        }
        
        // Prevent multiple simultaneous AI actions
        if (this._aiExecuting) {
            console.log('AI already executing move');
            return false;
        }
        this._aiExecuting = true;
        
        // Filter moves that still have PP
        const availableMoves = this.ai.moves.filter(move => move && move.pp > 0);
        
        console.log('AI available moves:', availableMoves);
        
        // Fallback to basic attack if no moves available
        if (availableMoves.length === 0) {
            console.log('AI has no moves, using basic attack');
            const damage = this.calculateDamage(this.ai.pokemon, this.player.pokemon, 'attack');
            this.player.pokemon.currentHP -= damage;
            this.addLog(`${this.formatName(this.ai.pokemon.name)} attacks for ${damage} damage!`);
            this.turn = 'player';
            this._aiExecuting = false;
            this.checkBattleEnd();
            return true;
        }
        
        // Categorize moves by type
        const damagingMoves = availableMoves.filter(move => move.power > 0);
        const statusMoves = availableMoves.filter(move => move.power === 0);
        
        let chosenMove;
        
        // AI strategy varies by difficulty
        switch(this.difficulty) {
            case 'easy':
                // Prefers attacking moves (80% chance)
                if (damagingMoves.length > 0 && Math.random() < 0.8) {
                    chosenMove = damagingMoves[Math.floor(Math.random() * damagingMoves.length)];
                } else if (statusMoves.length > 0) {
                    chosenMove = statusMoves[Math.floor(Math.random() * statusMoves.length)];
                } else {
                    chosenMove = availableMoves[0];
                }
                break;
                
            case 'medium':
                // Balanced strategy (70% attack, 30% status)
                if (damagingMoves.length > 0 && Math.random() < 0.7) {
                    chosenMove = damagingMoves[Math.floor(Math.random() * damagingMoves.length)];
                } else if (statusMoves.length > 0) {
                    chosenMove = statusMoves[Math.floor(Math.random() * statusMoves.length)];
                } else {
                    chosenMove = availableMoves[0];
                }
                break;
                
            case 'hard':
                // Strategic approach - considers type effectiveness
                if (damagingMoves.length > 0 && Math.random() < 0.6) {
                    // Try to find super effective moves
                    const superEffectiveMoves = damagingMoves.filter(move => {
                        const effectiveness = this.getTypeEffectiveness([move.type], this.player.pokemon.types);
                        return effectiveness > 1;
                    });
                    
                    if (superEffectiveMoves.length > 0) {
                        chosenMove = superEffectiveMoves[Math.floor(Math.random() * superEffectiveMoves.length)];
                    } else {
                        chosenMove = damagingMoves[Math.floor(Math.random() * damagingMoves.length)];
                    }
                } else if (statusMoves.length > 0) {
                    chosenMove = statusMoves[Math.floor(Math.random() * statusMoves.length)];
                } else {
                    chosenMove = availableMoves[0];
                }
                break;
                
            default:
                chosenMove = availableMoves[Math.floor(Math.random() * availableMoves.length)];
        }
        
        if (chosenMove) {
            console.log(`AI chose: ${chosenMove.displayName}`);
            
            const result = this.executeAIMove(chosenMove.name);
            
            // Reset execution flag after a brief delay
            setTimeout(() => {
                this._aiExecuting = false;
            }, 100);
            
            console.log('AI move result:', result);
            return result.success;
        }
        
        console.log('AI failed to choose a move');
        this._aiExecuting = false;
        return false;
    }
    
    // ===== LEGACY ACTIONS =====
    // These methods support older battle systems
    
    playerAttack() {
        if (this.turn !== 'player' || this.isBattleOver) return false;
        
        const damage = this.calculateDamage(this.player.pokemon, this.ai.pokemon, 'attack');
        this.ai.pokemon.currentHP -= damage;
        
        this.addLog(`${this.formatName(this.player.pokemon.name)} attacks for ${damage} damage!`);
        
        this.turn = 'ai';
        
        if (this.checkBattleEnd()) {
            return true;
        }
        
        // Trigger AI turn after delay
        console.log('Player attack complete, triggering AI turn...');
        setTimeout(() => {
            if (this && this.turn === 'ai' && !this.isBattleOver) {
                console.log('Executing AI turn...');
                this.aiChooseAndExecuteMove();
                
                if (window.battleUIHandler) {
                    setTimeout(() => {
                        window.battleUIHandler.updateBattleUI();
                    }, 100);
                }
            }
        }, 1000);
        
        return true;
    }
    
    playerSpecial() {
        if (this.turn !== 'player' || this.isBattleOver) return false;
        
        const damage = this.calculateDamage(this.player.pokemon, this.ai.pokemon, 'special');
        this.ai.pokemon.currentHP -= damage;
        
        this.addLog(`${this.formatName(this.player.pokemon.name)} uses special attack for ${damage} damage!`);
        
        this.turn = 'ai';
        this.checkBattleEnd();
        
        return true;
    }
    
    // ===== DAMAGE CALCULATION =====
    
    calculateDamage(attacker, defender, moveType) {
        // Determine which stats to use based on move type
        const attack = moveType === 'special' 
            ? attacker.stats.specialAttack || attacker.stats.attack 
            : attacker.stats.attack;
            
        const defense = moveType === 'special'
            ? defender.stats.specialDefense || defender.stats.defense
            : defender.stats.defense;
        
        // Base damage calculation
        let damage = Math.floor((attack * 12) / defense);
        
        // Apply level scaling
        const attackerLevel = attacker.level || 5;
        damage = Math.floor(damage * (attackerLevel / 50));
        
        // Apply type effectiveness
        const effectiveness = this.getTypeEffectiveness(attacker.types, defender.types);
        if (effectiveness > 1) {
            damage = Math.floor(damage * effectiveness);
            this.addLog("It's super effective!");
        } else if (effectiveness < 1 && effectiveness > 0) {
            damage = Math.floor(damage * effectiveness);
            this.addLog("It's not very effective...");
        } else if (effectiveness === 0) {
            damage = 0;
            this.addLog("It has no effect!");
        }
        
        // Add random variance (85-115%)
        damage = Math.floor(damage * (0.85 + Math.random() * 0.3));
        
        // Critical hit chance (6.25%)
        if (Math.random() < 0.0625) {
            damage = Math.floor(damage * 1.5);
            this.addLog("Critical hit!");
        }
        
        // Ensure minimum damage (except for immunity)
        return Math.max(damage, effectiveness === 0 ? 0 : 1);
    }
    
    // Calculate type effectiveness multiplier
    getTypeEffectiveness(attackerTypes, defenderTypes) {
        const typeChart = {
            'normal': { weak: ['rock', 'steel'], immune: ['ghost'] },
            'fire': { strong: ['grass', 'bug', 'ice', 'steel'], weak: ['fire', 'water', 'rock', 'dragon'] },
            'water': { weak: ['water', 'grass', 'dragon'], strong: ['fire', 'ground', 'rock'] },
            'electric': { weak: ['electric', 'grass', 'dragon'], strong: ['water', 'flying'], immune: ['ground'] },
            'grass': { weak: ['fire', 'grass', 'poison', 'flying', 'bug', 'dragon', 'steel'], strong: ['water', 'ground', 'rock'] },
            'ice': { weak: ['fire', 'water', 'ice', 'steel'], strong: ['grass', 'ground', 'flying', 'dragon'] },
            'fighting': { weak: ['poison', 'flying', 'psychic', 'bug', 'fairy'], strong: ['normal', 'ice', 'rock', 'dark', 'steel'], immune: ['ghost'] },
            'poison': { weak: ['poison', 'ground', 'rock', 'ghost'], strong: ['grass', 'fairy'], immune: ['steel'] },
            'ground': { weak: ['grass', 'bug'], strong: ['fire', 'electric', 'poison', 'rock', 'steel'], immune: ['flying'] },
            'flying': { weak: ['electric', 'rock', 'steel'], strong: ['grass', 'fighting', 'bug'] },
            'psychic': { weak: ['psychic', 'steel'], strong: ['fighting', 'poison'], immune: ['dark'] },
            'bug': { weak: ['fire', 'fighting', 'poison', 'flying', 'ghost', 'steel', 'fairy'], strong: ['grass', 'psychic', 'dark'] },
            'rock': { weak: ['fighting', 'ground', 'steel'], strong: ['fire', 'ice', 'flying', 'bug'] },
            'ghost': { weak: ['dark'], strong: ['psychic', 'ghost'], immune: ['normal'] },
            'dragon': { weak: ['steel'], strong: ['dragon'], immune: ['fairy'] },
            'dark': { weak: ['fighting', 'dark', 'fairy'], strong: ['psychic', 'ghost'] },
            'steel': { weak: ['fire', 'water', 'electric', 'steel'], strong: ['ice', 'rock', 'fairy'] },
            'fairy': { weak: ['fire', 'poison', 'steel'], strong: ['fighting', 'dragon', 'dark'] }
        };
        
        let effectiveness = 1;
        
        attackerTypes.forEach(atkType => {
            defenderTypes.forEach(defType => {
                const chart = typeChart[atkType];
                if (!chart) return;
                
                if (chart.strong?.includes(defType)) {
                    effectiveness *= 2;
                }
                if (chart.weak?.includes(defType)) {
                    effectiveness *= 0.5;
                }
                if (chart.immune?.includes(defType)) {
                    effectiveness = 0;
                }
            });
        });
        
        return effectiveness;
    }
    
    // ===== BATTLE LOGIC =====
    
    // Check if battle has ended and declare winner
    checkBattleEnd() {
        if (this.player.pokemon.currentHP <= 0) {
            this.player.pokemon.currentHP = 0;
            this.isBattleOver = true;
            this.winner = 'ai';
            this.addLog(`${this.formatName(this.player.pokemon.name)} fainted!`);
            this.addLog(`You lost the battle!`);
            return true;
        }
        
        if (this.ai.pokemon.currentHP <= 0) {
            this.ai.pokemon.currentHP = 0;
            this.isBattleOver = true;
            this.winner = 'player';
            this.addLog(`${this.formatName(this.ai.pokemon.name)} fainted!`);
            this.addLog(`You won the battle!`);
            this.awardXP();
            return true;
        }
        
        return false;
    }
    
    // Award experience points to winning Pokémon
    awardXP() {
        const xpGained = XPSystem.calculateXPGain(
            this.player.pokemon.level,
            this.ai.pokemon.level,
            true
        );
        
        const result = XPSystem.addXP(this.player.pokemon, xpGained);
        
        this.addLog(`${this.formatName(this.player.pokemon.name)} gained ${xpGained} XP!`);
        
        if (result.levelsGained > 0) {
            this.addLog(`${this.formatName(this.player.pokemon.name)} grew to level ${result.newLevel}!`);
        }
        
        return result;
    }
    
    // ===== UTILITIES =====
    
    // Add message to battle log
    addLog(message) {
        this.battleLog.push(message);
        if (this.battleLog.length > 8) {
            this.battleLog.shift();
        }
    }
    
    // Get current battle state for UI updates
    getBattleState() {
        return {
            player: {
                name: this.player.pokemon.name,
                hp: this.player.pokemon.currentHP,
                maxHP: this.player.pokemon.stats.hp,
                level: this.player.pokemon.level || 5
            },
            ai: {
                name: this.ai.pokemon.name,
                hp: this.ai.pokemon.currentHP,
                maxHP: this.ai.pokemon.stats.hp,
                level: this.ai.pokemon.level || 5
            },
            turn: this.turn,
            isBattleOver: this.isBattleOver,
            winner: this.winner,
            log: [...this.battleLog]
        };
    }
    
    getPlayerMoves() {
        return this.playerMoves || [];
    }
    
    getAIMoves() {
        return this.aiMoves || [];
    }
    
    switchPokemon(pokemonIndex) {
        if (this.turn !== 'player') return false;
        this.addLog("Can't switch Pokémon yet - feature coming soon!");
        return false;
    }
}

// ===== MOVE SYSTEM =====
// Handles move execution and effects
class MoveSystem {
    constructor(battleEngine) {
        this.battleEngine = battleEngine;
    }
    
    executeMove(moveName, attacker, defender, side) {
        const move = MovesDatabase.getMoveByName(moveName);
        if (!move) {
            return { success: false, message: `Move ${moveName} not found!` };
        }
        
        if (move.pp <= 0) {
            return { success: false, message: `No PP left for ${move.displayName}!` };
        }
        
        move.pp--;
        
        let damage = 0;
        let message = `${this.formatName(attacker.name)} used ${move.displayName}!`;
        
        if (move.category === 'status') {
            const effectMessage = this.applyStatusEffect(move, attacker, defender);
            if (effectMessage) {
                message += ` ${effectMessage}`;
            }
        } else {
            damage = this.calculateMoveDamage(attacker, defender, move);
            if (damage > 0) {
                defender.currentHP -= damage;
                message += ` It dealt ${damage} damage!`;
            }
        }
        
        return { success: true, damage, message };
    }
    
    calculateMoveDamage(attacker, defender, move) {
        const attack = move.category === 'special' 
            ? attacker.stats.specialAttack || attacker.stats.attack 
            : attacker.stats.attack;
            
        const defense = move.category === 'special'
            ? defender.stats.specialDefense || defender.stats.defense
            : defender.stats.defense;
        
        let damage = Math.floor((attack * move.power) / defense);
        
        const attackerLevel = attacker.level || 5;
        damage = Math.floor(damage * (attackerLevel / 50));
        
        const effectiveness = this.getTypeEffectiveness(move.type, defender.types);
        if (effectiveness > 1) {
            damage = Math.floor(damage * effectiveness);
            return damage;
        } else if (effectiveness < 1 && effectiveness > 0) {
            damage = Math.floor(damage * effectiveness);
            return damage;
        } else if (effectiveness === 0) {
            return 0;
        }
        
        damage = Math.floor(damage * (0.85 + Math.random() * 0.3));
        
        if (Math.random() < 0.0625) {
            damage = Math.floor(damage * 1.5);
            return damage;
        }
        
        return Math.max(1, damage);
    }
    
    applyStatusEffect(move, attacker, defender) {
        switch(move.effect) {
            case 'heal':
                const healAmount = Math.floor(attacker.stats.hp * 0.25);
                attacker.currentHP = Math.min(attacker.stats.hp, attacker.currentHP + healAmount);
                return `Healed ${healAmount} HP!`;
            case 'defense-up':
                return `Defense rose!`;
            case 'attack-up':
                return `Attack rose!`;
            default:
                return `${move.displayName} had an effect!`;
        }
    }
    
    getTypeEffectiveness(moveType, defenderTypes) {
        return this.battleEngine.getTypeEffectiveness([moveType], defenderTypes);
    }
    
    formatName(name) {
        return name.charAt(0).toUpperCase() + name.slice(1);
    }
}

// ===== XP SYSTEM =====
// Manages experience and leveling
class XPSystem {
    static calculateXPGain(winnerLevel, loserLevel, isPlayerWinner = true) {
        let baseXP = loserLevel * 10;
        const levelDiff = winnerLevel - loserLevel;
        
        // Reduce XP if winner is higher level
        if (levelDiff > 0) {
            baseXP = Math.floor(baseXP / (1 + levelDiff * 0.1));
        } else if (levelDiff < 0) {
            // Increase XP if winner is lower level
            baseXP = Math.floor(baseXP * (1 + Math.abs(levelDiff) * 0.2));
        }
        
        // Player gets bonus XP
        if (isPlayerWinner) {
            baseXP = Math.floor(baseXP * 1.5);
        }
        
        return Math.max(10, baseXP);
    }
    
    static calculateLevelUpXP(currentLevel) {
        return currentLevel * 100;
    }
    
    static addXP(pokemon, xpGained) {
        if (!pokemon.xp) {
            pokemon.xp = 0;
            pokemon.level = pokemon.level || 5;
        }
        
        pokemon.xp += xpGained;
        const xpNeeded = this.calculateLevelUpXP(pokemon.level);
        let levelsGained = 0;
        
        while (pokemon.xp >= xpNeeded) {
            pokemon.xp -= xpNeeded;
            pokemon.level++;
            levelsGained++;
            this.levelUpStats(pokemon);
        }
        
        return {
            xpGained: xpGained,
            newXP: pokemon.xp,
            newLevel: pokemon.level,
            levelsGained: levelsGained,
            xpNeeded: this.calculateLevelUpXP(pokemon.level) - pokemon.xp
        };
    }
    
    static levelUpStats(pokemon) {
        const statIncrease = {
            hp: Math.floor(Math.random() * 3) + 2,
            attack: Math.floor(Math.random() * 2) + 1,
            defense: Math.floor(Math.random() * 2) + 1,
            speed: Math.floor(Math.random() * 2) + 1
        };
        
        Object.keys(statIncrease).forEach(stat => {
            if (pokemon.stats[stat]) {
                pokemon.stats[stat] += statIncrease[stat];
            }
        });
        
        return statIncrease;
    }
    
    static savePokemonProgress(pokemon) {
        try {
            const team = JSON.parse(localStorage.getItem('pokemonTeam') || '[]');
            const pokemonIndex = team.findIndex(p => p.id === pokemon.id);
            
            if (pokemonIndex !== -1) {
                team[pokemonIndex] = pokemon;
                localStorage.setItem('pokemonTeam', JSON.stringify(team));
                return true;
            }
        } catch (error) {
            console.error('Error saving pokemon progress:', error);
        }
        
        return false;
    }
}

// ===== BATTLE UI & ACTIONS =====
// Handles move selection modal
class BattleUI {
    static showMoveSelection() {
        if (!window.currentBattle) {
            console.error('No active battle!');
            return false;
        }
        
        const moves = window.currentBattle.getPlayerMoves();
        const specialMoves = moves.filter(move => 
            move && (move.category === 'special' || move.category === 'status')
        );
        
        if (specialMoves.length === 0) {
            alert('No special moves available!');
            return false;
        }
        
        this.createMoveSelectionModal(specialMoves);
        return true;
    }
    
    static createMoveSelectionModal(moves) {
        // Remove existing modal if present
        if (document.getElementById('moveSelectionModal')) {
            document.getElementById('moveSelectionModal').remove();
        }
        
        const modal = document.createElement('div');
        modal.id = 'moveSelectionModal';
        modal.className = 'move-selection-modal';
        
        // Build move buttons HTML
        let movesHTML = '';
        moves.forEach((move, index) => {
            if (!move) return;
            const typeColor = this.getTypeColor(move.type);
            const isDisabled = move.pp <= 0;
            
            movesHTML += `
                <button class="move-btn" data-move="${move.name}" ${isDisabled ? 'disabled' : ''}>
                    <div class="move-name">${move.displayName}</div>
                    <div class="move-details">
                        <span class="move-type" style="background: ${typeColor}">${move.type.toUpperCase()}</span>
                        <span>${move.power > 0 ? 'PWR: ' + move.power : 'STATUS'}</span>
                        <span class="move-pp">PP: ${move.pp}/${move.maxPP}</span>
                    </div>
                </button>
            `;
        });
        
        modal.innerHTML = `
            <div class="move-selection-container">
                <div class="move-selection-header">
                    <h3>Choose a Move</h3>
                    <button class="close-move-selector">&times;</button>
                </div>
                <div class="move-grid">
                    ${movesHTML}
                </div>
            </div>
        `;
        
        document.body.appendChild(modal);
        
        // Close button handler
        modal.querySelector('.close-move-selector').addEventListener('click', () => {
            modal.remove();
        });
        
        // Click outside to close
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.remove();
            }
        });
        
        // Move button handlers
        modal.querySelectorAll('.move-btn:not(:disabled)').forEach(btn => {
            btn.addEventListener('click', () => {
                const moveName = btn.dataset.move;
                BattleActions.performMove(moveName);
                modal.remove();
            });
        });
        
        // Escape key to close
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                modal.remove();
            }
        });
        
        modal.style.display = 'flex';
    }
    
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
}

// ===== BATTLE ACTIONS =====
// Handles player action inputs
class BattleActions {
    static performAction(action) {
        if (!window.currentBattle || window.currentBattle.isBattleOver) {
            console.log('Battle not active or already over');
            return;
        }
        
        if (window.currentBattle.turn !== 'player') {
            console.log('Not player turn');
            return;
        }
        
        let success = false;
        
        switch(action) {
            case 'fight':
                if (window.battleUIHandler) {
                    return;
                }
                success = window.currentBattle.playerAttack();
                break;
            case 'special':
                if (window.battleUIHandler) {
                    return;
                }
                success = BattleUI.showMoveSelection();
                return;
            case 'switch':
                success = window.currentBattle.switchPokemon(0);
                break;
            case 'item':
                alert('Items feature coming soon!');
                return;
            case 'run':
                if (window.battleUIHandler) {
                    return;
                }
                this.fleeBattle();
                return;
            default:
                console.log('Unknown action:', action);
                return;
        }
        
        if (success) {
            this.updateUI();
            
            // Trigger AI turn if battle continues
            if (!window.currentBattle.isBattleOver && window.currentBattle.turn === 'ai') {
                setTimeout(() => {
                    if (window.currentBattle && window.currentBattle.turn === 'ai') {
                        window.currentBattle.aiChooseAndExecuteMove();
                        this.updateUI();
                        
                        if (window.currentBattle.isBattleOver) {
                            this.showBattleResults();
                        }
                    }
                }, 1500);
            } else if (window.currentBattle.isBattleOver) {
                this.showBattleResults();
            }
        }
    }
    
    static performMove(moveName) {
        if (!window.currentBattle || window.currentBattle.turn !== 'player') {
            return;
        }
        
        const result = window.currentBattle.executePlayerMove(moveName);
        if (result.success) {
            this.updateUI();
            
            // Trigger AI turn after move
            if (!window.currentBattle.isBattleOver && window.currentBattle.turn === 'ai') {
                setTimeout(() => {
                    if (window.currentBattle && window.currentBattle.turn === 'ai') {
                        window.currentBattle.aiChooseAndExecuteMove();
                        this.updateUI();
                        
                        if (window.currentBattle.isBattleOver) {
                            this.showBattleResults();
                        }
                    }
                }, 1500);
            }
        }
    }
    
    static updateUI() {
        if (window.battleUIHandler) {
            window.battleUIHandler.updateBattleUI();
        }
    }
    
    static showBattleResults() {
        if (!window.currentBattle) return;
        
        const state = window.currentBattle.getBattleState();
        
        setTimeout(() => {
            // Switch to results screen
            document.querySelectorAll('.battle-section').forEach(section => {
                section.classList.remove('active');
            });
            
            const resultsSection = document.getElementById('battleResults');
            if (resultsSection) {
                resultsSection.classList.add('active');
                
                // Update results content
                const resultTitle = document.getElementById('resultTitle');
                const resultsMessage = document.getElementById('resultsMessage');
                const xpGained = document.getElementById('xpGained');
                const xpAmount = document.getElementById('xpAmount');
                
                if (resultTitle) {
                    resultTitle.textContent = state.winner === 'player' ? 'Victory!' : 'Defeat!';
                    resultTitle.className = state.winner === 'player' ? '' : 'defeat';
                }
                
                if (resultsMessage) {
                    resultsMessage.innerHTML = `
                        <p>${state.winner === 'player' ? 
                            `Congratulations! Your ${state.player.name} defeated the opponent's ${state.ai.name}!` : 
                            `Your ${state.player.name} was defeated by the opponent's ${state.ai.name}.`
                        }</p>
                    `;
                }
                
                if (state.winner === 'player') {
                    const xpResult = XPSystem.addXP(window.currentBattle.player.pokemon, 100);
                    if (xpAmount) xpAmount.textContent = xpResult.xpGained;
                    if (xpGained) xpGained.style.display = 'block';
                }
                
                // Attach button handlers
                const battleAgainBtn = document.getElementById('battleAgainBtn');
                const returnToMenuBtn = document.getElementById('returnToMenuBtn');
                
                if (battleAgainBtn) {
                    battleAgainBtn.addEventListener('click', () => {
                        this.returnToSelection();
                    });
                }
                
                if (returnToMenuBtn) {
                    returnToMenuBtn.addEventListener('click', () => {
                        window.location.href = 'index.html';
                    });
                }
            }
        }, 1000);
    }
    
    static fleeBattle() {
        if (window.currentBattle && !window.currentBattle.isBattleOver) {
            if (confirm('Are you sure you want to flee from battle?')) {
                alert('You fled from battle!');
                this.returnToSelection();
            }
        }
    }
    
    static forfeitBattle() {
        if (window.currentBattle && !window.currentBattle.isBattleOver) {
            if (confirm('Are you sure you want to forfeit? This counts as a loss.')) {
                alert('You forfeited the battle!');
                this.returnToSelection();
            }
        }
    }
    
    static returnToSelection() {
        document.querySelectorAll('.battle-section').forEach(section => {
            section.classList.remove('active');
        });
        
        const selectionSection = document.getElementById('battleSelection');
        if (selectionSection) {
            selectionSection.classList.add('active');
        }
        
        window.currentBattle = null;
    }
}

// Initialize battle action listeners on page load
document.addEventListener('DOMContentLoaded', function() {
    document.querySelectorAll('.battle-action-btn').forEach(button => {
        button.addEventListener('click', function() {
            const action = this.dataset.action;
            if (action) {
                BattleActions.performAction(action);
            }
        });
    });
    
    const fleeBtn = document.getElementById('fleeBtn');
    if (fleeBtn) {
        fleeBtn.addEventListener('click', BattleActions.fleeBattle);
    }
    
    const forfeitBtn = document.getElementById('forfeitBtn');
    if (forfeitBtn) {
        forfeitBtn.addEventListener('click', BattleActions.forfeitBattle);
    }
});

// Export classes to window
window.BattleEngine = BattleEngine;
window.BattleUI = BattleUI;
window.BattleActions = BattleActions;
window.XPSystem = XPSystem;
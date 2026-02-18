class MovesDatabase {
    constructor() {
        this.allMoves = this.initializeAllMoves();
        this.pokemonMovePools = this.initializePokemonMovePools();
        this.DEFAULT_MOVE_SLOTS = 6;
    }
    
    initializeAllMoves() {
        return {
            // ATTACK MOVES (Physical/Special)
            'tackle': {
                id: 33,
                name: 'tackle',
                displayName: 'Tackle',
                type: 'normal',
                category: 'physical',
                power: 40,
                accuracy: 100,
                pp: 35,
                maxPP: 35,
                priority: 0,
                description: 'A physical attack.'
            },
            'scratch': {
                id: 10,
                name: 'scratch',
                displayName: 'Scratch',
                type: 'normal',
                category: 'physical',
                power: 40,
                accuracy: 100,
                pp: 35,
                maxPP: 35,
                priority: 0,
                description: 'Scratches the target with sharp claws.'
            },
            'ember': {
                id: 52,
                name: 'ember',
                displayName: 'Ember',
                type: 'fire',
                category: 'special',
                power: 40,
                accuracy: 100,
                pp: 25,
                maxPP: 25,
                priority: 0,
                description: 'A weak fire attack that may burn.',
                statusChance: 10,
                status: 'burned'
            },
            'water gun': {
                id: 55,
                name: 'water gun',
                displayName: 'Water Gun',
                type: 'water',
                category: 'special',
                power: 40,
                accuracy: 100,
                pp: 25,
                maxPP: 25,
                priority: 0,
                description: 'Squirts water to attack.'
            },
            'thunder shock': {
                id: 84,
                name: 'thunder shock',
                displayName: 'Thunder Shock',
                type: 'electric',
                category: 'special',
                power: 40,
                accuracy: 100,
                pp: 30,
                maxPP: 30,
                priority: 0,
                description: 'An electric shock that may paralyze.',
                statusChance: 10,
                status: 'paralyzed'
            },
            'vine whip': {
                id: 22,
                name: 'vine whip',
                displayName: 'Vine Whip',
                type: 'grass',
                category: 'physical',
                power: 45,
                accuracy: 100,
                pp: 25,
                maxPP: 25,
                priority: 0,
                description: 'Whips the target with slender vines.'
            },
            'bite': {
                id: 44,
                name: 'bite',
                displayName: 'Bite',
                type: 'dark',
                category: 'physical',
                power: 60,
                accuracy: 100,
                pp: 25,
                maxPP: 25,
                priority: 0,
                description: 'Bites the target with sharp teeth.'
            },
            'slam': {
                id: 21,
                name: 'slam',
                displayName: 'Slam',
                type: 'normal',
                category: 'physical',
                power: 80,
                accuracy: 75,
                pp: 20,
                maxPP: 20,
                priority: 0,
                description: 'Slams the target with a tail, vine, etc.'
            },
            'thunderbolt': {
                id: 85,
                name: 'thunderbolt',
                displayName: 'Thunderbolt',
                type: 'electric',
                category: 'special',
                power: 90,
                accuracy: 100,
                pp: 15,
                maxPP: 15,
                priority: 0,
                description: 'A strong electric blast that may paralyze.',
                statusChance: 10,
                status: 'paralyzed'
            },
            'flamethrower': {
                id: 53,
                name: 'flamethrower',
                displayName: 'Flamethrower',
                type: 'fire',
                category: 'special',
                power: 90,
                accuracy: 100,
                pp: 15,
                maxPP: 15,
                priority: 0,
                description: 'A powerful fire attack that may burn.',
                statusChance: 10,
                status: 'burned'
            },
            'water pulse': {
                id: 352,
                name: 'water pulse',
                displayName: 'Water Pulse',
                type: 'water',
                category: 'special',
                power: 60,
                accuracy: 100,
                pp: 20,
                maxPP: 20,
                priority: 0,
                description: 'A pulsing blast of water that may confuse.'
            },
            
            // DEFENSE/BUFF MOVES
            'defense curl': {
                id: 111,
                name: 'defense curl',
                displayName: 'Defense Curl',
                type: 'normal',
                category: 'status',
                power: 0,
                accuracy: 100,
                pp: 40,
                maxPP: 40,
                priority: 0,
                description: 'Curls up to boost Defense.',
                effect: { stat: 'defense', stages: 1, target: 'self' }
            },
            'swords dance': {
                id: 14,
                name: 'swords dance',
                displayName: 'Swords Dance',
                type: 'normal',
                category: 'status',
                power: 0,
                accuracy: 100,
                pp: 20,
                maxPP: 20,
                priority: 0,
                description: 'A frenetic dance that sharply raises Attack.',
                effect: { stat: 'attack', stages: 2, target: 'self' }
            },
            'growl': {
                id: 45,
                name: 'growl',
                displayName: 'Growl',
                type: 'normal',
                category: 'status',
                power: 0,
                accuracy: 100,
                pp: 40,
                maxPP: 40,
                priority: 0,
                description: 'Growls cutely to reduce opponent\'s Attack.',
                effect: { stat: 'attack', stages: -1, target: 'opponent' }
            },
            'withdraw': {
                id: 110,
                name: 'withdraw',
                displayName: 'Withdraw',
                type: 'water',
                category: 'status',
                power: 0,
                accuracy: 100,
                pp: 40,
                maxPP: 40,
                priority: 0,
                description: 'Withdraws into its shell to raise Defense.',
                effect: { stat: 'defense', stages: 1, target: 'self' }
            },
            'double team': {
                id: 104,
                name: 'double team',
                displayName: 'Double Team',
                type: 'normal',
                category: 'status',
                power: 0,
                accuracy: 100,
                pp: 15,
                maxPP: 15,
                priority: 0,
                description: 'Creates copies to make it harder to hit.',
                effect: { stat: 'evasion', stages: 1, target: 'self' }
            },
            
            // DEBUFF MOVES
            'leer': {
                id: 43,
                name: 'leer',
                displayName: 'Leer',
                type: 'normal',
                category: 'status',
                power: 0,
                accuracy: 100,
                pp: 30,
                maxPP: 30,
                priority: 0,
                description: 'Leers to reduce opponent\'s Defense.',
                effect: { stat: 'defense', stages: -1, target: 'opponent' }
            },
            'tail whip': {
                id: 39,
                name: 'tail whip',
                displayName: 'Tail Whip',
                type: 'normal',
                category: 'status',
                power: 0,
                accuracy: 100,
                pp: 30,
                maxPP: 30,
                priority: 0,
                description: 'Wags tail to lower opponent\'s Defense.',
                effect: { stat: 'defense', stages: -1, target: 'opponent' }
            },
            'smokescreen': {
                id: 108,
                name: 'smokescreen',
                displayName: 'Smokescreen',
                type: 'normal',
                category: 'status',
                power: 0,
                accuracy: 100,
                pp: 20,
                maxPP: 20,
                priority: 0,
                description: 'Releases smoke that reduces accuracy.',
                effect: { stat: 'accuracy', stages: -1, target: 'opponent' }
            },
            
            // STATUS EFFECT MOVES
            'thunder wave': {
                id: 86,
                name: 'thunder wave',
                displayName: 'Thunder Wave',
                type: 'electric',
                category: 'status',
                power: 0,
                accuracy: 90,
                pp: 20,
                maxPP: 20,
                priority: 0,
                description: 'A weak electric charge that paralyzes.',
                status: 'paralyzed',
                statusChance: 100
            },
            'toxic': {
                id: 92,
                name: 'toxic',
                displayName: 'Toxic',
                type: 'poison',
                category: 'status',
                power: 0,
                accuracy: 90,
                pp: 10,
                maxPP: 10,
                priority: 0,
                description: 'A poison move that gets more damaging each turn.',
                status: 'badly poisoned',
                statusChance: 100
            },
            'poison powder': {
                id: 77,
                name: 'poison powder',
                displayName: 'Poison Powder',
                type: 'poison',
                category: 'status',
                power: 0,
                accuracy: 75,
                pp: 35,
                maxPP: 35,
                priority: 0,
                description: 'Scatters poison powder that may poison.',
                status: 'poisoned',
                statusChance: 100
            },
            'sleep powder': {
                id: 79,
                name: 'sleep powder',
                displayName: 'Sleep Powder',
                type: 'grass',
                category: 'status',
                power: 0,
                accuracy: 75,
                pp: 15,
                maxPP: 15,
                priority: 0,
                description: 'Scatters sleep-inducing powder.',
                status: 'asleep',
                statusChance: 100
            },
            
            // OTHER SPECIAL MOVES
            'recover': {
                id: 105,
                name: 'recover',
                displayName: 'Recover',
                type: 'normal',
                category: 'status',
                power: 0,
                accuracy: 100,
                pp: 10,
                maxPP: 10,
                priority: 0,
                description: 'Restores up to half of max HP.',
                heal: 0.5
            },
            'protect': {
                id: 182,
                name: 'protect',
                displayName: 'Protect',
                type: 'normal',
                category: 'status',
                power: 0,
                accuracy: 100,
                pp: 10,
                maxPP: 10,
                priority: 4,
                description: 'Protects from all attacks for one turn.',
                protects: true
            },
            'quick attack': {
                id: 98,
                name: 'quick attack',
                displayName: 'Quick Attack',
                type: 'normal',
                category: 'physical',
                power: 40,
                accuracy: 100,
                pp: 30,
                maxPP: 30,
                priority: 1,
                description: 'A lightning-fast attack.'
            },
            'synthesis': {
                id: 235,
                name: 'synthesis',
                displayName: 'Synthesis',
                type: 'grass',
                category: 'status',
                power: 0,
                accuracy: 100,
                pp: 5,
                maxPP: 5,
                priority: 0,
                description: 'Restores HP based on weather.',
                heal: 0.5
            },
            'sweet scent': {
                id: 230,
                name: 'sweet scent',
                displayName: 'Sweet Scent',
                type: 'normal',
                category: 'status',
                power: 0,
                accuracy: 100,
                pp: 20,
                maxPP: 20,
                priority: 0,
                description: 'Reduces the target\'s evasion.',
                effect: { stat: 'evasion', stages: -1, target: 'opponent' }
            },
            'rapid spin': {
                id: 229,
                name: 'rapid spin',
                displayName: 'Rapid Spin',
                type: 'normal',
                category: 'physical',
                power: 50,
                accuracy: 100,
                pp: 40,
                maxPP: 40,
                priority: 0,
                description: 'A spinning attack that can break traps.'
            },
            'dragon rage': {
                id: 82,
                name: 'dragon rage',
                displayName: 'Dragon Rage',
                type: 'dragon',
                category: 'special',
                power: 0,
                accuracy: 100,
                pp: 10,
                maxPP: 10,
                priority: 0,
                description: 'Always does 40 HP damage if it hits.',
                fixedDamage: 40
            },
            'fire fang': {
                id: 424,
                name: 'fire fang',
                displayName: 'Fire Fang',
                type: 'fire',
                category: 'physical',
                power: 65,
                accuracy: 95,
                pp: 15,
                maxPP: 15,
                priority: 0,
                description: 'Bites with flame-covered fangs.',
                statusChance: 10,
                status: 'burned'
            },
            'flame burst': {
                id: 481,
                name: 'flame burst',
                displayName: 'Flame Burst',
                type: 'fire',
                category: 'special',
                power: 70,
                accuracy: 100,
                pp: 15,
                maxPP: 15,
                priority: 0,
                description: 'A bursting flame that may burn.'
            },
            'bubble': {
                id: 145,
                name: 'bubble',
                displayName: 'Bubble',
                type: 'water',
                category: 'special',
                power: 40,
                accuracy: 100,
                pp: 30,
                maxPP: 30,
                priority: 0,
                description: 'Showers bubbles that may lower Speed.',
                effect: { stat: 'speed', stages: -1, target: 'opponent', chance: 10 }
            },
            'take down': {
                id: 36,
                name: 'take down',
                displayName: 'Take Down',
                type: 'normal',
                category: 'physical',
                power: 90,
                accuracy: 85,
                pp: 20,
                maxPP: 20,
                priority: 0,
                description: 'A reckless charge that also hurts the user.',
                recoil: 0.25
            },
            'razor leaf': {
                id: 75,
                name: 'razor leaf',
                displayName: 'Razor Leaf',
                type: 'grass',
                category: 'physical',
                power: 55,
                accuracy: 95,
                pp: 25,
                maxPP: 25,
                priority: 0,
                description: 'Cuts with sharp leaves. High critical-hit ratio.'
            },
            'teleport': {
                id: 100,
                name: 'teleport',
                displayName: 'Teleport',
                type: 'psychic',
                category: 'status',
                power: 0,
                accuracy: 100,
                pp: 20,
                maxPP: 20,
                priority: -6,
                description: 'Flees from battle. Not useful in trainer battles.'
            },
            'confusion': {
                id: 93,
                name: 'confusion',
                displayName: 'Confusion',
                type: 'psychic',
                category: 'special',
                power: 50,
                accuracy: 100,
                pp: 25,
                maxPP: 25,
                priority: 0,
                description: 'A psychic attack that may confuse the target.',
                statusChance: 10,
                status: 'confused'
            },
            'psybeam': {
                id: 60,
                name: 'psybeam',
                displayName: 'Psybeam',
                type: 'psychic',
                category: 'special',
                power: 65,
                accuracy: 100,
                pp: 20,
                maxPP: 20,
                priority: 0,
                description: 'A psychic beam that may confuse the target.',
                statusChance: 10,
                status: 'confused'
            },
            'flame wheel': {
                id: 172,
                name: 'flame wheel',
                displayName: 'Flame Wheel',
                type: 'fire',
                category: 'physical',
                power: 60,
                accuracy: 100,
                pp: 25,
                maxPP: 25,
                priority: 0,
                description: 'A fiery wheel attack that may burn.',
                statusChance: 10,
                status: 'burned'
            }
        };
    }
    
    initializePokemonMovePools() {
        return {
            'pikachu': [
                { name: 'thunder shock', type: 'electric', category: 'special', power: 40, learnedAt: 1 },
                { name: 'quick attack', type: 'normal', category: 'physical', power: 40, learnedAt: 1 },
                { name: 'growl', type: 'normal', category: 'status', power: 0, learnedAt: 1 },
                { name: 'tail whip', type: 'normal', category: 'status', power: 0, learnedAt: 1 },
                { name: 'thunder wave', type: 'electric', category: 'status', power: 0, learnedAt: 9 },
                { name: 'double team', type: 'normal', category: 'status', power: 0, learnedAt: 16 },
                { name: 'slam', type: 'normal', category: 'physical', power: 80, learnedAt: 26 },
                { name: 'thunderbolt', type: 'electric', category: 'special', power: 90, learnedAt: 33 }
            ],
            'charmander': [
                { name: 'scratch', type: 'normal', category: 'physical', power: 40, learnedAt: 1 },
                { name: 'growl', type: 'normal', category: 'status', power: 0, learnedAt: 1 },
                { name: 'ember', type: 'fire', category: 'special', power: 40, learnedAt: 7 },
                { name: 'smokescreen', type: 'normal', category: 'status', power: 0, learnedAt: 13 },
                { name: 'dragon rage', type: 'dragon', category: 'special', power: 40, learnedAt: 19 },
                { name: 'fire fang', type: 'fire', category: 'physical', power: 65, learnedAt: 25 },
                { name: 'flame burst', type: 'fire', category: 'special', power: 70, learnedAt: 31 },
                { name: 'flamethrower', type: 'fire', category: 'special', power: 90, learnedAt: 37 }
            ],
            'squirtle': [
                { name: 'tackle', type: 'normal', category: 'physical', power: 40, learnedAt: 1 },
                { name: 'tail whip', type: 'normal', category: 'status', power: 0, learnedAt: 4 },
                { name: 'water gun', type: 'water', category: 'special', power: 40, learnedAt: 7 },
                { name: 'withdraw', type: 'water', category: 'status', power: 0, learnedAt: 10 },
                { name: 'bubble', type: 'water', category: 'special', power: 40, learnedAt: 13 },
                { name: 'bite', type: 'dark', category: 'physical', power: 60, learnedAt: 16 },
                { name: 'rapid spin', type: 'normal', category: 'physical', power: 50, learnedAt: 19 },
                { name: 'water pulse', type: 'water', category: 'special', power: 60, learnedAt: 22 }
            ],
            'bulbasaur': [
                { name: 'tackle', type: 'normal', category: 'physical', power: 40, learnedAt: 1 },
                { name: 'growl', type: 'normal', category: 'status', power: 0, learnedAt: 3 },
                { name: 'vine whip', type: 'grass', category: 'physical', power: 45, learnedAt: 7 },
                { name: 'poison powder', type: 'poison', category: 'status', power: 0, learnedAt: 9 },
                { name: 'sleep powder', type: 'grass', category: 'status', power: 0, learnedAt: 13 },
                { name: 'razor leaf', type: 'grass', category: 'physical', power: 55, learnedAt: 15 },
                { name: 'sweet scent', type: 'normal', category: 'status', power: 0, learnedAt: 19 },
                { name: 'synthesis', type: 'grass', category: 'status', power: 0, learnedAt: 25 }
            ],
            'default': [
                { name: 'tackle', type: 'normal', category: 'physical', power: 40, learnedAt: 1 },
                { name: 'growl', type: 'normal', category: 'status', power: 0, learnedAt: 1 },
                { name: 'defense curl', type: 'normal', category: 'status', power: 0, learnedAt: 5 },
                { name: 'quick attack', type: 'normal', category: 'physical', power: 40, learnedAt: 10 },
                { name: 'protect', type: 'normal', category: 'status', power: 0, learnedAt: 15 },
                { name: 'take down', type: 'normal', category: 'physical', power: 90, learnedAt: 20 }
            ]
        };
    }
    
    getMoveByName(name) {
        const move = this.allMoves[name.toLowerCase()];
        if (move) {
            return { ...move };
        }
        console.warn(`Move not found: ${name}`);
        return null;
    }
    
    getMovesForPokemon(pokemonName) {
        const pokemonKey = pokemonName.toLowerCase();
        const defaultMovesets = {
            'pikachu': ['thunder shock', 'quick attack', 'growl', 'tail whip', 'thunder wave', 'defense curl'],
            'charmander': ['scratch', 'growl', 'ember', 'defense curl', 'leer', 'swords dance'],
            'squirtle': ['tackle', 'tail whip', 'water gun', 'defense curl', 'protect', 'withdraw'],
            'bulbasaur': ['tackle', 'growl', 'vine whip', 'defense curl', 'poison powder', 'synthesis'],
            'default': ['tackle', 'growl', 'defense curl', 'leer', 'quick attack', 'protect']
        };
        
        const moveset = defaultMovesets[pokemonKey] || defaultMovesets.default;
        return moveset.map(moveName => this.getMoveByName(moveName)).filter(Boolean);
    }
    
    getAvailableMovesForPokemon(pokemonName, level = 5) {
        const pokemonKey = pokemonName.toLowerCase();
        const movePool = this.pokemonMovePools[pokemonKey] || this.pokemonMovePools['default'];
        
        const availableMoves = movePool
            .filter(move => move.learnedAt <= level)
            .map(move => this.getMoveByName(move.name))
            .filter(move => move !== null);
        
        return availableMoves;
    }
    
    getCurrentMoves(pokemon) {
        if (!pokemon) return [];
        
        if (pokemon.moves && Array.isArray(pokemon.moves)) {
            return pokemon.moves.map(moveName => this.getMoveByName(moveName)).filter(Boolean);
        }
        
        return this.getDefaultMovesForPokemon(pokemon.name);
    }
    
    getDefaultMovesForPokemon(pokemonName) {
        const defaultMovesets = {
            'pikachu': ['thunder shock', 'quick attack', 'growl', 'tail whip', 'thunder wave', 'defense curl'],
            'charmander': ['scratch', 'growl', 'ember', 'defense curl', 'leer', 'swords dance'],
            'squirtle': ['tackle', 'tail whip', 'water gun', 'defense curl', 'protect', 'withdraw'],
            'bulbasaur': ['tackle', 'growl', 'vine whip', 'defense curl', 'poison powder', 'synthesis']
        };
        
        const moveset = defaultMovesets[pokemonName.toLowerCase()] || ['tackle', 'growl', 'defense curl', 'leer', 'quick attack', 'protect'];
        return moveset.map(moveName => this.getMoveByName(moveName)).filter(Boolean);
    }
    
    setPokemonMoves(pokemon, moveNames) {
        const limitedMoves = moveNames.slice(0, this.DEFAULT_MOVE_SLOTS);
        pokemon.moves = limitedMoves;
        this.savePokemonToTeam(pokemon);
        return limitedMoves;
    }
    
    savePokemonToTeam(pokemon) {
        try {
            const team = JSON.parse(localStorage.getItem('pokemonTeam') || '[]');
            const index = team.findIndex(p => p.id === pokemon.id);
            
            if (index !== -1) {
                team[index] = pokemon;
                localStorage.setItem('pokemonTeam', JSON.stringify(team));
                console.log('Pokemon moves saved:', pokemon.name);
            }
        } catch (error) {
            console.error('Error saving pokemon moves:', error);
        }
    }
    
    async canLearnMove(pokemon, moveName, level) {
        const availableMoves = this.getAvailableMovesForPokemon(pokemon.name, level);
        return availableMoves.some(move => move && move.name === moveName);
    }
    
    // Move execution system
    executeMove(moveName, attacker, defender, attackerSide, battleEngine) {
        const moveData = this.getMoveByName(moveName);
        if (!moveData) {
            console.error(`Move not found: ${moveName}`);
            return { success: false, message: `${this.formatName(attacker.name)}'s move failed!` };
        }
        
        // Check PP
        if (moveData.pp <= 0) {
            return { 
                success: false, 
                message: `${this.formatName(attacker.name)} has no PP left for ${moveData.displayName}!` 
            };
        }
        
        // Use PP
        moveData.pp--;
        
        // Check accuracy
        if (!this.checkAccuracy(moveData.accuracy)) {
            return { 
                success: false, 
                message: `${this.formatName(attacker.name)}'s ${moveData.displayName} missed!` 
            };
        }
        
        let result = { success: true, message: '' };
        
        // Execute based on move category
        if (moveData.category === 'status') {
            result = this.executeStatusMove(moveData, attacker, defender, attackerSide, battleEngine);
        } else {
            result = this.executeAttackMove(moveData, attacker, defender, attackerSide, battleEngine);
        }
        
        return result;
    }

    executeAttackMove(moveData, attacker, defender, attackerSide, battleEngine) {
        // Calculate damage
        const attackStat = moveData.category === 'special' 
            ? (attacker.stats.specialAttack || attacker.stats.attack)
            : attacker.stats.attack;
            
        const defenseStat = moveData.category === 'special'
            ? (defender.stats.specialDefense || defender.stats.defense)
            : defender.stats.defense;
        
        // Calculate base damage
        let damage = this.calculateDamage(
            attacker.level || 5,
            attackStat,
            defenseStat,
            moveData.power,
            moveData.type,
            defender.types,
            battleEngine
        );
        
        // Apply damage
        defender.currentHP -= damage;
        defender.currentHP = Math.max(0, defender.currentHP);
        
        let message = `${this.formatName(attacker.name)} used ${moveData.displayName}!`;
        if (damage > 0) {
            message += ` It dealt ${damage} damage!`;
        }
        
        // Check for status chance (like Ember's burn chance)
        if (moveData.statusChance && Math.random() * 100 < moveData.statusChance) {
            message += ` ${this.formatName(defender.name)} was ${moveData.status}!`;
        }
        
        // Log type effectiveness
        if (battleEngine) {
            const effectiveness = battleEngine.getTypeEffectiveness([moveData.type], defender.types);
            if (effectiveness > 1) {
                battleEngine.addLog("It's super effective!");
            } else if (effectiveness < 1 && effectiveness > 0) {
                battleEngine.addLog("It's not very effective...");
            } else if (effectiveness === 0) {
                battleEngine.addLog("It has no effect!");
            }
        }
        
        return { success: true, damage: damage, message: message };
    }

    calculateDamage(level, attack, defense, power, moveType, defenderTypes, battleEngine) {
        // Simple damage formula
        let damage = Math.floor((2 * level + 10) / 250 * (attack / defense) * power + 2);
        
        // Apply type effectiveness
        if (battleEngine) {
            const effectiveness = battleEngine.getTypeEffectiveness([moveType], defenderTypes);
            damage = Math.floor(damage * effectiveness);
        }
        
        // Random factor (85-100%)
        damage = Math.floor(damage * (0.85 + Math.random() * 0.15));
        
        // Critical hit chance (6.25%)
        if (Math.random() < 0.0625) {
            damage = Math.floor(damage * 1.5);
            if (battleEngine) {
                battleEngine.addLog("Critical hit!");
            }
        }
        
        return Math.max(1, damage);
    }
}

// Create a global instance
if (typeof window.MovesDatabase === 'undefined') {
    window.MovesDatabase = new MovesDatabase();
}
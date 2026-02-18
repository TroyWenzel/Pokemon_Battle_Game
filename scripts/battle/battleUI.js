// ===== BATTLE UI HANDLER =====
// Manages all UI interactions during battle
class BattleUIHandler {
    constructor() {
        this.currentContent = 'none';
        this.initializeEventListeners();
    }
    
    // Set up event listeners for battle actions
    initializeEventListeners() {
        document.querySelectorAll('.battle-action-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const action = e.currentTarget.dataset.action;
                this.handleActionClick(action);
            });
        });
        
        // Back button handler
        document.addEventListener('click', (e) => {
            if (e.target.id === 'backBtn' || e.target.classList.contains('back-btn')) {
                this.showMainCommands();
            }
        });
    }
    
    // Route action to appropriate handler
    handleActionClick(action) {
        if (!window.currentBattle || window.currentBattle.isBattleOver) {
            return;
        }
        
        if (window.currentBattle.turn !== 'player') {
            return;
        }
        
        switch(action) {
            case 'fight':
                this.performStandardAttack();
                break;
            case 'special':
                this.showSpecialMoves();
                break;
            case 'bag':
                this.showItems();
                break;
            case 'pokemon':
                this.showTeam();
                break;
            case 'run':
                this.handleRun();
                break;
        }
    }
    
    // Execute a standard attack move
    performStandardAttack() {
        if (!window.currentBattle || window.currentBattle.turn !== 'player') {
            return;
        }
        
        const success = window.currentBattle.playerAttack();
        
        if (success) {
            this.updateBattleUI();
            
            // Trigger AI turn after delay
            if (!window.currentBattle.isBattleOver && window.currentBattle.turn === 'ai') {
                setTimeout(() => {
                    if (window.currentBattle && window.currentBattle.turn === 'ai') {
                        window.currentBattle.aiChooseAndExecuteMove();
                        this.updateBattleUI();
                        
                        if (window.currentBattle.isBattleOver) {
                            setTimeout(() => {
                                BattleActions.showBattleResults();
                            }, 1000);
                        }
                    }
                }, 1500);
            }
        }
    }

    // Execute AI's turn
    executeAITurn() {
        if (!window.currentBattle || window.currentBattle.turn !== 'ai') {
            return;
        }
        
        this.showThinkingMessage();
        
        setTimeout(() => {
            if (window.currentBattle && window.currentBattle.turn === 'ai') {
                window.currentBattle.aiChooseAndExecuteMove();
                this.updateBattleUI();
                
                if (window.currentBattle.isBattleOver) {
                    setTimeout(() => {
                        BattleActions.showBattleResults();
                    }, 1500);
                } else {
                    this.updateControlsForPlayerTurn();
                }
            }
        }, 2000);
    }
    
    // Display special move selection
    showSpecialMoves() {
        if (!window.currentBattle) return;
        
        const moves = window.currentBattle.getPlayerMoves();
        
        const specialMoves = moves.filter(move => 
            move && (move.category === 'special' || move.category === 'status')
        );
        
        if (specialMoves.length === 0) {
            this.showMessage('No special moves available! Use ATTACK instead.');
            return;
        }
        
        // Build move buttons
        let movesHTML = '';
        specialMoves.forEach((move, index) => {
            if (!move) return;
            const typeColor = BattleUtilities.getTypeColor(move.type);
            const isDisabled = move.pp <= 0;
            const moveNumber = (index + 1).toString();
            
            movesHTML += `
                <button class="move-btn" data-move="${move.name}" ${isDisabled ? 'disabled' : ''}>
                    <div class="move-name">${moveNumber}. ${move.displayName}</div>
                    <div class="move-details">
                        <span class="move-type" style="background: ${typeColor}">${move.type.toUpperCase()}</span>
                        <span>${move.power > 0 ? 'PWR: ' + move.power : 'STATUS'}</span>
                        <span class="move-pp">PP: ${move.pp}/${move.maxPP}</span>
                    </div>
                </button>
            `;
        });
        
        const header = document.getElementById('dynamicContentHeader');
        const title = document.getElementById('dynamicContentTitle');
        if (header) header.style.display = 'flex';
        if (title) title.textContent = 'Select a Special Move';
        
        const contentHTML = `
            <div class="moves-grid">
                ${movesHTML}
            </div>
        `;
        
        this.updateDynamicContent(contentHTML);
        this.currentContent = 'moves';
        
        // Add move button handlers
        setTimeout(() => {
            document.querySelectorAll('.move-btn:not(:disabled)').forEach(btn => {
                btn.addEventListener('click', () => {
                    const moveName = btn.dataset.move;
                    
                    const result = window.currentBattle.executePlayerMove(moveName);
                    
                    if (result && result.success) {
                        this.updateBattleUI();
                        this.showMainCommands();
                        
                        if (window.currentBattle.isBattleOver) {
                            setTimeout(() => {
                                BattleActions.showBattleResults();
                            }, 1500);
                        } else if (window.currentBattle.turn === 'ai') {
                            setTimeout(() => {
                                if (window.currentBattle && window.currentBattle.turn === 'ai') {
                                    window.currentBattle.aiChooseAndExecuteMove();
                                    this.updateBattleUI();
                                    
                                    if (window.currentBattle.isBattleOver) {
                                        setTimeout(() => {
                                            BattleActions.showBattleResults();
                                        }, 1000);
                                    }
                                }
                            }, 1500);
                        }
                    }
                });
            });
        }, 100);
    }
    
    // Show main command menu
    showMainCommands() {
        const header = document.getElementById('dynamicContentHeader');
        if (header) header.style.display = 'none';
        
        const contentHTML = `
            <div class="content-placeholder">
                <p>Select an action to see available options...</p>
            </div>
        `;
        
        this.updateDynamicContent(contentHTML);
        this.currentContent = 'none';
    }
    
    // Update dynamic content area
    updateDynamicContent(html) {
        const contentArea = document.getElementById('dynamicContentArea');
        if (contentArea) {
            contentArea.innerHTML = html;
            contentArea.scrollTop = 0;
        }
    }
    
    // Show a message to the player
    showMessage(message) {
        const contentHTML = `
            <div class="content-placeholder">
                <p>${message}</p>
                <button class="back-btn" style="margin-top: 10px;">OK</button>
            </div>
        `;
        
        this.updateDynamicContent(contentHTML);
        
        setTimeout(() => {
            const okBtn = document.querySelector('.back-btn');
            if (okBtn) {
                okBtn.addEventListener('click', () => {
                    this.showMainCommands();
                });
            }
        }, 50);
    }
    
    // Display item selection menu
    showItems() {
        if (!window.currentBattle) return;
    
        const items = [
            { name: 'Potion', effect: 'heal', value: 20, icon: 'fa-flask', available: 3 },
            { name: 'Super Potion', effect: 'heal', value: 50, icon: 'fa-flask', available: 1 },
            { name: 'Full Heal', effect: 'cure', value: 0, icon: 'fa-heart', available: 2 },
            { name: 'X Attack', effect: 'boost-attack', value: 1, icon: 'fa-fist-raised', available: 1 },
            { name: 'X Defense', effect: 'boost-defense', value: 1, icon: 'fa-shield-alt', available: 1 }
        ];
        
        const header = document.getElementById('dynamicContentHeader');
        const title = document.getElementById('dynamicContentTitle');
        if (header) header.style.display = 'flex';
        if (title) title.textContent = 'Select an Item';
        
        let itemsHTML = '';
        items.forEach((item, index) => {
            const isDisabled = item.available <= 0;
            
            itemsHTML += `
                <button class="item-btn" data-item="${item.name}" data-effect="${item.effect}" data-value="${item.value}" ${isDisabled ? 'disabled' : ''}>
                    <div style="display: flex; align-items: center; gap: 10px;">
                        <i class="fas ${item.icon}" style="font-size: 20px;"></i>
                        <div style="flex: 1; text-align: left;">
                            <div style="font-weight: bold; font-size: 16px;">${item.name}</div>
                            <div style="font-size: 12px; color: #ccc;">x${item.available}</div>
                        </div>
                    </div>
                </button>
            `;
        });
        
        const contentHTML = `
            <div class="items-grid">
                ${itemsHTML}
            </div>
        `;
        
        this.updateDynamicContent(contentHTML);
        this.currentContent = 'items';
        
        // Add item button handlers
        setTimeout(() => {
            document.querySelectorAll('.item-btn:not(:disabled)').forEach(btn => {
                const newBtn = btn.cloneNode(true);
                btn.replaceWith(newBtn);
                
                newBtn.addEventListener('click', async () => {
                    const itemName = newBtn.dataset.item;
                    const effect = newBtn.dataset.effect;
                    const value = parseInt(newBtn.dataset.value);
                    
                    document.querySelectorAll('.item-btn').forEach(b => b.disabled = true);
                    
                    try {
                        await this.useItem(itemName, effect, value);
                        this.showMainCommands();
                        
                        await new Promise(resolve => setTimeout(resolve, 500));
                        this.updateBattleUI();
                        
                        if (window.currentBattle && 
                            !window.currentBattle.isBattleOver && 
                            window.currentBattle.turn === 'ai') {
                            this.executeAITurn();
                        }
                    } catch (error) {
                        console.error('Error using item:', error);
                        this.showMessage('Failed to use item!');
                    }
                });
            });
        }, 100);
    }
    
    // Display team switching menu
    showTeam() {
        if (!window.currentBattle) return;
        
        const team = JSON.parse(localStorage.getItem('pokemonTeam') || '[]');
        
        if (team.length <= 1) {
            this.showMessage('You only have one Pokémon! Cannot switch.');
            return;
        }
        
        const currentPokemon = window.currentBattle.player.pokemon;
        
        const header = document.getElementById('dynamicContentHeader');
        const title = document.getElementById('dynamicContentTitle');
        if (header) header.style.display = 'flex';
        if (title) title.textContent = 'Switch Pokémon';
        
        let teamHTML = '';
        team.forEach((pokemon, index) => {
            const isActive = pokemon.id === currentPokemon.id;
            const isFainted = (pokemon.currentHP || pokemon.stats?.hp || 0) <= 0;
            const isDisabled = isActive || isFainted;
            
            const hpPercent = ((pokemon.currentHP || pokemon.stats?.hp || 0) / (pokemon.stats?.hp || 50)) * 100;
            const statusClass = isFainted ? 'fainted' : (isActive ? 'active' : 'ready');
            const statusText = isFainted ? 'Fainted' : (isActive ? 'Active' : 'Ready');
            
            teamHTML += `
                <button class="team-member-btn" data-index="${index}" ${isDisabled ? 'disabled' : ''}>
                    <img src="${pokemon.sprite}" alt="${pokemon.name}" class="pokemon-sprite-small">
                    <div class="team-member-info">
                        <div class="team-member-name">${pokemon.name.charAt(0).toUpperCase() + pokemon.name.slice(1)}</div>
                        <div class="team-member-details">
                            <span>Lv. ${pokemon.level || 5}</span>
                            <span class="team-member-status ${statusClass}">${statusText}</span>
                        </div>
                        <div class="team-member-hp">
                            HP: ${Math.floor(pokemon.currentHP || pokemon.stats?.hp || 50)}/${pokemon.stats?.hp || 50}
                        </div>
                        <div class="mini-hp-bar">
                            <div class="mini-hp-fill ${hpPercent < 25 ? 'danger' : ''}" style="width: ${hpPercent}%"></div>
                        </div>
                    </div>
                </button>
            `;
        });
        
        const contentHTML = `
            <div class="team-grid">
                ${teamHTML}
            </div>
        `;
        
        this.updateDynamicContent(contentHTML);
        this.currentContent = 'team';
        
        // Add team member button handlers
        setTimeout(() => {
            document.querySelectorAll('.team-member-btn:not(:disabled)').forEach(btn => {
                btn.addEventListener('click', () => {
                    const index = parseInt(btn.dataset.index);
                    
                    if (confirm('Switch Pokémon? This will use your turn!')) {
                        document.querySelectorAll('.team-member-btn').forEach(b => b.disabled = true);
                        
                        try {
                            const result = this.switchPokemon(index);
                            
                            if (result && result.success) {
                                this.showMainCommands();
                                
                                setTimeout(() => {
                                    this.updateBattleUI();
                                }, 500);
                                
                                if (window.currentBattle && 
                                    !window.currentBattle.isBattleOver && 
                                    window.currentBattle.turn === 'ai') {
                                    setTimeout(() => {
                                        if (window.currentBattle && window.currentBattle.turn === 'ai') {
                                            window.currentBattle.aiChooseAndExecuteMove();
                                            this.updateBattleUI();
                                        }
                                    }, 1500);
                                }
                            } else {
                                document.querySelectorAll('.team-member-btn').forEach(b => {
                                    if (b.dataset.index !== index.toString()) {
                                        b.disabled = false;
                                    }
                                });
                                this.showMessage(`Failed to switch Pokémon: ${result?.error || 'Unknown error'}`);
                            }
                        } catch (error) {
                            console.error('Error in switch handler:', error);
                            this.showMessage('Failed to switch Pokémon!');
                            document.querySelectorAll('.team-member-btn').forEach(b => b.disabled = false);
                        }
                    }
                });
            });
        }, 100);
    }

    // Handle Pokémon switching logic
    switchPokemon(index) {
        console.log('=== SWITCH POKEMON START ===');
        console.log('Index:', index);
        console.log('Current battle exists:', !!window.currentBattle);
        console.log('Current turn:', window.currentBattle?.turn);
        
        if (!window.currentBattle || window.currentBattle.turn !== 'player') {
            console.log('Cannot switch - no battle or not player turn');
            return { success: false, error: 'No battle or not player turn' };
        }
        
        const team = JSON.parse(localStorage.getItem('pokemonTeam') || '[]');
        console.log('Team length:', team.length);
        
        if (index >= team.length || index < 0) {
            console.log('Invalid index');
            return { success: false, error: 'Invalid index' };
        }
        
        const newPokemon = team[index];
        console.log('Selected Pokémon:', newPokemon);
        
        if (!newPokemon) {
            console.log('No Pokémon at index');
            window.currentBattle.addLog('Cannot switch to that Pokémon!');
            return { success: false, error: 'No Pokémon at index' };
        }
        
        try {
            const normalizedPokemon = window.currentBattle.normalizePokemonData(newPokemon);
            console.log('Normalized Pokémon:', normalizedPokemon);
            
            if (!normalizedPokemon) {
                console.log('Failed to normalize Pokémon');
                window.currentBattle.addLog('Cannot switch to that Pokémon!');
                return { success: false, error: 'Failed to normalize' };
            }
            
            console.log('Current HP:', normalizedPokemon.currentHP);
            if (normalizedPokemon.currentHP <= 0) {
                console.log('Pokémon is fainted');
                window.currentBattle.addLog('Cannot switch to a fainted Pokémon!');
                return { success: false, error: 'Fainted' };
            }
            
            const oldName = window.currentBattle.player.pokemon.name;
            const newName = normalizedPokemon.name;
            
            if (oldName === newName) {
                console.log('Trying to switch to same Pokémon');
                window.currentBattle.addLog(`${oldName} is already in battle!`);
                return { success: false, error: 'Same Pokémon' };
            }
            
            console.log('Updating battle state...');
            window.currentBattle.player.pokemon = normalizedPokemon;
            window.currentBattle.player.currentHP = normalizedPokemon.currentHP;
            
            console.log('Getting moves for new Pokémon...');
            if (window.MovesDatabase && typeof window.MovesDatabase.getMovesForPokemon === 'function') {
                window.currentBattle.playerMoves = window.MovesDatabase.getMovesForPokemon(newName);
                window.currentBattle.player.moves = window.currentBattle.playerMoves;
                console.log('Moves loaded:', window.currentBattle.playerMoves);
            } else {
                console.log('Using fallback moves');
                window.currentBattle.playerMoves = [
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
                window.currentBattle.player.moves = window.currentBattle.playerMoves;
            }
            
            console.log('Updating sprite...');
            const playerImg = document.getElementById('playerPokemonImg');
            if (playerImg) {
                playerImg.src = normalizedPokemon.sprite;
                console.log('Sprite updated to:', normalizedPokemon.sprite);
            }
            
            window.currentBattle.addLog(`${oldName.charAt(0).toUpperCase() + oldName.slice(1)}, come back!`);
            window.currentBattle.addLog(`Go! ${newName.charAt(0).toUpperCase() + newName.slice(1)}!`);
            
            window.currentBattle.turn = 'ai';
            console.log('Turn switched to AI');
            
            console.log('=== SWITCH POKEMON SUCCESS ===');
            return { success: true };
            
        } catch (error) {
            console.error('Error switching Pokémon:', error);
            window.currentBattle.addLog('Failed to switch Pokémon!');
            return { success: false, error: error.message };
        }
    }
    
    // Handle run from battle
    handleRun() {
        if (window.currentBattle && !window.currentBattle.isBattleOver) {
                BattleActions.fleeBattle();
            
        }
    }
    
    // Use an item in battle
    async useItem(itemName, effect, value) {
        if (!window.currentBattle || window.currentBattle.turn !== 'player') {
            return;
        }
        
        const player = window.currentBattle.player.pokemon;
        let message = '';
        
        switch(effect) {
            case 'heal':
                const healAmount = Math.min(value, player.stats.hp - player.currentHP);
                player.currentHP += healAmount;
                message = `Used ${itemName}! Restored ${healAmount} HP!`;
                break;
                
            case 'cure':
                message = `Used ${itemName}! Cured status conditions!`;
                break;
                
            case 'boost-attack':
                message = `Used ${itemName}! ${player.name}'s Attack rose!`;
                break;
                
            case 'boost-defense':
                message = `Used ${itemName}! ${player.name}'s Defense rose!`;
                break;
        }
        
        window.currentBattle.addLog(message);
        window.currentBattle.turn = 'ai';
        
        return { success: true, message: message };
    }
    
    // Show AI thinking animation
    showThinkingMessage() {
        const controlsTitle = document.getElementById('controlsTitle');
        if (controlsTitle) {
            controlsTitle.innerHTML = `
                <i class="fas fa-brain"></i> 
                <span class="thinking-dots">Opponent is thinking</span>
            `;
            
            let dots = 0;
            const thinkingInterval = setInterval(() => {
                const dotsEl = controlsTitle.querySelector('.thinking-dots');
                if (dotsEl) {
                    dots = (dots + 1) % 4;
                    dotsEl.textContent = `Opponent is thinking${'.'.repeat(dots)}`;
                } else {
                    clearInterval(thinkingInterval);
                }
            }, 500);
            
            this._thinkingInterval = thinkingInterval;
        }
        
        document.querySelectorAll('.battle-action-btn').forEach(btn => {
            btn.disabled = true;
        });
    }
    
    // Update controls for player's turn
    updateControlsForPlayerTurn() {
        if (this._thinkingInterval) {
            clearInterval(this._thinkingInterval);
            this._thinkingInterval = null;
        }
        
        const controlsTitle = document.getElementById('controlsTitle');
        if (controlsTitle && window.currentBattle) {
            const playerName = window.currentBattle.player.pokemon.name;
            controlsTitle.innerHTML = `
                <i class="fas fa-question-circle"></i> 
                What will ${BattleUtilities.formatName(playerName)} do?
            `;
        }
        
        document.querySelectorAll('.battle-action-btn').forEach(btn => {
            btn.disabled = false;
        });
        
        this.showMainCommands();
    }
    
    // Update all battle UI elements
    updateBattleUI() {
        if (!window.currentBattle) return;
        
        const state = window.currentBattle.getBattleState();
        
        // Update player display
        const playerHPPercent = (state.player.hp / state.player.maxHP) * 100;
        document.getElementById('playerName').textContent = BattleUtilities.formatName(state.player.name);
        
        const playerHPText = `${Math.floor(state.player.hp)}/${state.player.maxHP}`;
        document.getElementById('playerHP').textContent = playerHPText;
        document.getElementById('playerHealthBar').style.width = `${playerHPPercent}%`;
        
        const playerLevel = document.getElementById('playerLevel');
        if (playerLevel) playerLevel.textContent = `Lv. ${state.player.level}`;
        
        if (playerHPPercent < 25) {
            document.getElementById('playerHealthBar').classList.add('danger');
        } else {
            document.getElementById('playerHealthBar').classList.remove('danger');
        }
        
        // Update opponent display
        const opponentHPPercent = (state.ai.hp / state.ai.maxHP) * 100;
        document.getElementById('opponentName').textContent = BattleUtilities.formatName(state.ai.name);
        
        const opponentHPText = `${Math.floor(state.ai.hp)}/${state.ai.maxHP}`;
        document.getElementById('opponentHP').textContent = opponentHPText;
        document.getElementById('opponentHealthBar').style.width = `${opponentHPPercent}%`;
        
        const opponentLevel = document.getElementById('opponentLevel');
        if (opponentLevel) opponentLevel.textContent = `Lv. ${state.ai.level}`;
        
        if (opponentHPPercent < 25) {
            document.getElementById('opponentHealthBar').classList.add('danger');
        } else {
            document.getElementById('opponentHealthBar').classList.remove('danger');
        }
        
        // Update battle log
        const logContent = document.getElementById('battleLog');
        if (logContent) {
            logContent.innerHTML = state.log.map(entry => 
                `<div class="log-entry">${entry}</div>`
            ).join('');
            logContent.scrollTop = logContent.scrollHeight;
        }
        
        // Update controls title
        const controlsTitle = document.getElementById('controlsTitle');
        if (controlsTitle) {
            if (state.isBattleOver) {
                controlsTitle.innerHTML = `<i class="fas fa-flag-checkered"></i> Battle Ended!`;
            } else if (state.turn === 'player') {
                controlsTitle.innerHTML = `<i class="fas fa-question-circle"></i> What will ${BattleUtilities.formatName(state.player.name)} do?`;
            } else {
                controlsTitle.innerHTML = `<i class="fas fa-robot"></i> Opponent is thinking...`;
            }
        }
        
        // Update action button states
        const actionButtons = document.querySelectorAll('.battle-action-btn');
        actionButtons.forEach(btn => {
            if (state.isBattleOver || state.turn !== 'player') {
                btn.disabled = true;
            } else {
                btn.disabled = false;
            }
        });
    }
}

let battleUIHandler;

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
    battleUIHandler = new BattleUIHandler();
    window.battleUIHandler = battleUIHandler;
    
    // Override BattleActions methods if they exist
    if (window.BattleActions) {
        const originalPerformAction = BattleActions.performAction;
        BattleActions.performAction = function(action) {
            // If battleUIHandler exists and we're in battle, let it handle fight/special
            if (window.battleUIHandler && window.currentBattle && 
                !window.currentBattle.isBattleOver && 
                (action === 'fight' || action === 'special')) {
                // battleUIHandler will handle this via its own methods
                return window.battleUIHandler.handleActionClick(action);
            }
            
            // Otherwise use original handler for other actions
            if (typeof originalPerformAction === 'function') {
                return originalPerformAction.call(this, action);
            }
        };
    }
});

window.BattleUIHandler = BattleUIHandler;
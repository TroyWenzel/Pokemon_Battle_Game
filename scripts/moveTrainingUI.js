// Move Training UI - lets you edit Pokemon moves
function MoveTrainingUI() {
    this.selectedPokemon = null;
    this.availableMoves = [];
    this.currentMoves = [];
    
    this.initializeUI();
}

MoveTrainingUI.prototype.initializeUI = function() {
    var self = this;
    
    document.addEventListener('DOMContentLoaded', function() {
        self.addEditMovesButton();
    });
};

// Add edit button to team Pokemon
MoveTrainingUI.prototype.addEditMovesButton = function() {
    var self = this;
    var teamContainer = document.querySelector('.team-selection');
    if (!teamContainer) return;
    
    // Watch for when team Pokemon are added to the page
    var observer = new MutationObserver(function() {
        var teamPokemonElements = document.querySelectorAll('.team-pokemon');
        
        for (var i = 0; i < teamPokemonElements.length; i++) {
            var element = teamPokemonElements[i];
            var index = i;
            
            // Check if button already exists
            if (!element.querySelector('.edit-moves-btn')) {
                var editBtn = document.createElement('button');
                editBtn.className = 'edit-moves-btn';
                editBtn.textContent = '✏️';
                editBtn.title = 'Edit Moves';
                editBtn.style.cssText = 
                    'position: absolute; top: 5px; right: 5px;' +
                    'background: rgba(0, 0, 0, 0.7); border: none;' +
                    'border-radius: 50%; width: 24px; height: 24px;' +
                    'color: white; cursor: pointer; font-size: 12px;' +
                    'display: none;';
                
                element.style.position = 'relative';
                element.appendChild(editBtn);
                
                // Show button when hovering over Pokemon
                element.addEventListener('mouseenter', function() {
                    editBtn.style.display = 'block';
                });
                element.addEventListener('mouseleave', function() {
                    editBtn.style.display = 'none';
                });
                
                // Open editor when clicked
                (function(idx) {
                    editBtn.addEventListener('click', function(e) {
                        e.stopPropagation();
                        self.openMoveEditor(idx);
                    });
                })(index);
            }
        }
    });
    
    observer.observe(teamContainer, { childList: true, subtree: true });
};

// Open the move editor for a Pokemon
MoveTrainingUI.prototype.openMoveEditor = function(pokemonIndex) {
    const self = this;
    let team = localStorage.getItem('pokemonTeam');
    if (!team) return;
    
    team = JSON.parse(team);
    if (pokemonIndex >= team.length) return;
    
    this.selectedPokemon = team[pokemonIndex];
    this.currentMoves = PokemonMoves.getCurrentMoves(this.selectedPokemon);
    
    // Get available moves for this Pokemon
    PokemonMoves.getAvailableMovesForPokemon(
        this.selectedPokemon.name,
        this.selectedPokemon.level || 5
    ).then(function(moves) {
        self.availableMoves = moves;
        self.showMoveEditor();
    });
};

// Show the move editor modal
MoveTrainingUI.prototype.showMoveEditor = function() {
    const self = this;
    
    // Create modal background
    const modal = document.createElement('div');
    modal.id = 'moveEditorModal';
    modal.style.cssText = 
        'position: fixed; top: 0; left: 0; width: 100%; height: 100%;' +
        'background: rgba(0, 0, 0, 0.8); display: flex;' +
        'justify-content: center; align-items: center; z-index: 1000;';
    
    const pokemonName = this.selectedPokemon.name.charAt(0).toUpperCase() + 
                    this.selectedPokemon.name.slice(1);
    
    // Create the editor HTML
    modal.innerHTML = 
        '<div class="move-editor" style="background: linear-gradient(145deg, #2d3748, #1a202c);' +
        'border-radius: 15px; padding: 25px; width: 90%; max-width: 800px;' +
        'max-height: 80vh; overflow-y: auto; border: 3px solid #4a5568;' +
        'box-shadow: 0 10px 30px rgba(0, 0, 0, 0.5);">' +
            '<div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">' +
                '<h2 style="color: #e2e8f0; margin: 0;">Edit Moves for ' + pokemonName + '</h2>' +
                '<button id="closeEditor" style="background: #e53e3e; border: none;' +
                'border-radius: 50%; width: 32px; height: 32px; color: white;' +
                'font-size: 18px; cursor: pointer; display: flex; align-items: center;' +
                'justify-content: center;">×</button>' +
            '</div>' +
            '<div style="margin-bottom: 25px; padding: 15px; background: rgba(0, 0, 0, 0.3); border-radius: 10px;">' +
                '<h3 style="color: #cbd5e0; margin-top: 0;">Current Moves (Select up to 6)</h3>' +
                '<div id="currentMovesContainer" style="display: grid; grid-template-columns: repeat(3, 1fr);' +
                'gap: 12px; margin-bottom: 20px;"></div>' +
            '</div>' +
            '<div style="padding: 15px; background: rgba(0, 0, 0, 0.3); border-radius: 10px;">' +
                '<h3 style="color: #cbd5e0; margin-top: 0;">Available Moves</h3>' +
                '<div style="margin-bottom: 15px;">' +
                    '<input type="text" id="moveSearch" placeholder="Search moves..."' +
                    'style="width: 100%; padding: 10px; border-radius: 6px;' +
                    'border: 2px solid #4a5568; background: #1a202c; color: white; font-size: 14px;">' +
                '</div>' +
                '<div id="availableMovesContainer" style="display: grid; grid-template-columns: repeat(4, 1fr);' +
                'gap: 10px; max-height: 300px; overflow-y: auto; padding-right: 5px;"></div>' +
            '</div>' +
            '<div style="display: flex; justify-content: space-between; margin-top: 25px;">' +
                '<button id="resetMoves" style="background: #718096; color: white; border: none;' +
                'padding: 10px 20px; border-radius: 6px; cursor: pointer; font-weight: bold;">Reset to Default</button>' +
                '<div>' +
                    '<button id="cancelEdit" style="background: #a0aec0; color: white; border: none;' +
                    'padding: 10px 20px; border-radius: 6px; cursor: pointer; margin-right: 10px;' +
                    'font-weight: bold;">Cancel</button>' +
                    '<button id="saveMoves" style="background: #48bb78; color: white; border: none;' +
                    'padding: 10px 20px; border-radius: 6px; cursor: pointer; font-weight: bold;">Save Moves</button>' +
                '</div>' +
            '</div>' +
            '<div style="margin-top: 20px; padding: 15px; background: rgba(74, 85, 104, 0.3); border-radius: 8px;">' +
                '<p style="color: #cbd5e0; margin: 0; font-size: 13px;">' +
                '<strong>Tip:</strong> Pokémon can have up to 6 moves. Choose a balanced mix!</p>' +
            '</div>' +
        '</div>';
    
    document.body.appendChild(modal);
    
    // Fill in the current and available moves
    this.renderCurrentMoves();
    this.renderAvailableMoves();
    
    // Setup button clicks
    document.getElementById('closeEditor').addEventListener('click', function() {
        self.closeEditor();
    });
    document.getElementById('cancelEdit').addEventListener('click', function() {
        self.closeEditor();
    });
    document.getElementById('resetMoves').addEventListener('click', function() {
        self.resetToDefault();
    });
    document.getElementById('saveMoves').addEventListener('click', function() {
        self.saveMoves();
    });
    document.getElementById('moveSearch').addEventListener('input', function(e) {
        self.filterMoves(e.target.value);
    });
    
    // Close when pressing Escape key
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            self.closeEditor();
        }
    });
};

// Show current moves
MoveTrainingUI.prototype.renderCurrentMoves = function() {
    const self = this;
    const container = document.getElementById('currentMovesContainer');
    if (!container) return;
    
    container.innerHTML = '';
    
    // If no moves, show message
    if (this.currentMoves.length === 0) {
        container.innerHTML = '<p style="grid-column: 1 / -1; text-align: center; color: #a0aec0;">No moves selected</p>';
        return;
    }
    
    // Show each current move
    for (let i = 0; i < this.currentMoves.length; i++) {
        const move = this.currentMoves[i];
        if (!move) continue;
        
        const moveCard = document.createElement('div');
        moveCard.className = 'current-move-card';
        moveCard.style.cssText = 
            'background: rgba(45, 55, 72, 0.8); border-radius: 8px; padding: 12px;' +
            'border-left: 4px solid ' + this.getTypeColor(move.type) + ';' +
            'position: relative; cursor: pointer; transition: all 0.2s;';
        
        const powerText = move.power > 0 ? 'PWR: ' + move.power : 'STATUS';
        
        moveCard.innerHTML = 
            '<div style="font-weight: bold; color: #e2e8f0; margin-bottom: 5px; font-size: 14px;">' +
            move.displayName + '</div>' +
            '<div style="display: flex; justify-content: space-between; font-size: 11px; color: #cbd5e0;">' +
                '<span style="background: ' + this.getTypeColor(move.type) + '; padding: 2px 6px; border-radius: 3px;">' +
                move.type.toUpperCase() + '</span>' +
                '<span>' + powerText + '</span>' +
            '</div>' +
            '<div style="position: absolute; top: 5px; right: 5px; color: #e53e3e;' +
            'font-weight: bold; cursor: pointer;">×</div>';
        
        // Click X to remove
        (function(index) {
            moveCard.querySelector('div:last-child').addEventListener('click', function(e) {
                e.stopPropagation();
                self.removeMove(index);
            });
        })(i);
        
        container.appendChild(moveCard);
    }
    
    // Add empty slots for remaining space (up to 6 total)
    for (let j = this.currentMoves.length; j < 6; j++) {
        const emptySlot = document.createElement('div');
        emptySlot.className = 'move-empty-slot';
        emptySlot.style.cssText = 
            'background: rgba(0, 0, 0, 0.2); border: 2px dashed #4a5568;' +
            'border-radius: 8px; padding: 12px; display: flex;' +
            'align-items: center; justify-content: center; color: #a0aec0;' +
            'font-style: italic; font-size: 13px;';
        emptySlot.textContent = 'Empty Slot';
        container.appendChild(emptySlot);
    }
};

// Show available moves
MoveTrainingUI.prototype.renderAvailableMoves = function(filter) {
    const self = this;
    filter = filter || '';
    const container = document.getElementById('availableMovesContainer');
    if (!container) return;
    
    container.innerHTML = '';
    
    // Filter moves based on search
    const filteredMoves = [];
    for (let i = 0; i < this.availableMoves.length; i++) {
        const move = this.availableMoves[i];
        if (!move) continue;
        
        const searchTerm = filter.toLowerCase();
        const matchesName = move.displayName.toLowerCase().indexOf(searchTerm) !== -1;
        const matchesType = move.type.toLowerCase().indexOf(searchTerm) !== -1;
        const matchesCategory = move.category.toLowerCase().indexOf(searchTerm) !== -1;
        
        if (matchesName || matchesType || matchesCategory) {
            filteredMoves.push(move);
        }
    }
    
    // If no moves found
    if (filteredMoves.length === 0) {
        container.innerHTML = '<p style="grid-column: 1 / -1; text-align: center; color: #a0aec0;">No moves found</p>';
        return;
    }
    
    // Show each available move
    for (let j = 0; j < filteredMoves.length; j++) {
        const move = filteredMoves[j];
        if (!move) continue;
        
        // Check if already selected
        let isSelected = false;
        for (let k = 0; k < this.currentMoves.length; k++) {
            if (this.currentMoves[k] && this.currentMoves[k].name === move.name) {
                isSelected = true;
                break;
            }
        }
        
        const isFull = this.currentMoves.length >= 6;
        
        const moveCard = document.createElement('div');
        moveCard.className = 'available-move-card';
        
        const bgColor = isSelected ? 'rgba(72, 187, 120, 0.2)' : 'rgba(45, 55, 72, 0.8)';
        const cursor = (isFull && !isSelected) ? 'not-allowed' : 'pointer';
        const opacity = (isFull && !isSelected) ? '0.5' : '1';
        
        moveCard.style.cssText = 
            'background: ' + bgColor + '; border-radius: 6px; padding: 10px;' +
            'border-left: 3px solid ' + this.getTypeColor(move.type) + ';' +
            'cursor: ' + cursor + '; opacity: ' + opacity + '; transition: all 0.2s;';
        
        // Add hover effect if clickable
        if (!isSelected && !isFull) {
            moveCard.addEventListener('mouseenter', function() {
                this.style.background = 'rgba(66, 153, 225, 0.3)';
            });
            moveCard.addEventListener('mouseleave', function() {
                this.style.background = 'rgba(45, 55, 72, 0.8)';
            });
        }
        
        const checkmark = isSelected ? '<div style="position: absolute; top: 5px; right: 5px; color: #48bb78; font-weight: bold;">✓</div>' : '';
        
        moveCard.innerHTML = 
            '<div style="font-weight: bold; color: #e2e8f0; margin-bottom: 4px; font-size: 13px;">' +
            move.displayName + '</div>' +
            '<div style="display: flex; justify-content: space-between; font-size: 10px; color: #cbd5e0;">' +
                '<span style="background: ' + this.getTypeColor(move.type) + '; padding: 1px 4px; border-radius: 2px;">' +
                move.type.toUpperCase() + '</span>' +
                '<span>' + move.category.toUpperCase().charAt(0) + '</span>' +
            '</div>' +
            '<div style="font-size: 10px; color: #a0aec0; margin-top: 4px;">PWR: ' + 
            (move.power || 0) + ' | ACC: ' + move.accuracy + '%</div>' +
            checkmark;
        
        // Click to add/remove
        if (!isSelected && !isFull) {
            (function(m) {
                moveCard.addEventListener('click', function() {
                    self.addMove(m);
                });
            })(move);
        } else if (isSelected) {
            (function(m) {
                moveCard.addEventListener('click', function() {
                    self.removeMoveByName(m.name);
                });
            })(move);
        }
        
        container.appendChild(moveCard);
    }
};

// Add a move to current moves
MoveTrainingUI.prototype.addMove = function(move) {
    if (this.currentMoves.length >= 6) {
        alert('Maximum of 6 moves reached! Remove a move first.');
        return;
    }
    
    // Check if already added
    for (let i = 0; i < this.currentMoves.length; i++) {
        if (this.currentMoves[i] && this.currentMoves[i].name === move.name) {
            return;
        }
    }
    
    this.currentMoves.push(move);
    this.renderCurrentMoves();
    
    const searchValue = document.getElementById('moveSearch');
    this.renderAvailableMoves(searchValue ? searchValue.value : '');
};

// Remove a move by index
MoveTrainingUI.prototype.removeMove = function(index) {
    this.currentMoves.splice(index, 1);
    this.renderCurrentMoves();
    
    const searchValue = document.getElementById('moveSearch');
    this.renderAvailableMoves(searchValue ? searchValue.value : '');
};

// Remove a move by name
MoveTrainingUI.prototype.removeMoveByName = function(moveName) {
    for (let i = 0; i < this.currentMoves.length; i++) {
        if (this.currentMoves[i] && this.currentMoves[i].name === moveName) {
            this.removeMove(i);
            return;
        }
    }
};

// Filter moves based on search
MoveTrainingUI.prototype.filterMoves = function(searchTerm) {
    this.renderAvailableMoves(searchTerm);
};

// Reset to default moves
MoveTrainingUI.prototype.resetToDefault = function() {
    if (confirm('Reset to default moves for this Pokémon?')) {
        this.currentMoves = PokemonMoves.getDefaultMovesForPokemon(this.selectedPokemon.name);
        this.renderCurrentMoves();
        
        var searchValue = document.getElementById('moveSearch');
        this.renderAvailableMoves(searchValue ? searchValue.value : '');
    }
};

// Save the moves
MoveTrainingUI.prototype.saveMoves = function() {
    if (this.currentMoves.length === 0) {
        alert('Please select at least one move!');
        return;
    }
    
    // Get just the move names
    const moveNames = [];
    for (let i = 0; i < this.currentMoves.length; i++) {
        moveNames.push(this.currentMoves[i].name);
    }
    
    PokemonMoves.setPokemonMoves(this.selectedPokemon, moveNames);
    
    // Update team in storage
    let team = localStorage.getItem('pokemonTeam');
    if (team) {
        team = JSON.parse(team);
        
        // Find this Pokemon in the team
        for (let j = 0; j < team.length; j++) {
            if (team[j].id === this.selectedPokemon.id) {
                team[j] = this.selectedPokemon;
                break;
            }
        }
        
        localStorage.setItem('pokemonTeam', JSON.stringify(team));
    }
    
    const pokemonName = this.selectedPokemon.name.charAt(0).toUpperCase() + 
                    this.selectedPokemon.name.slice(1);
    alert('Moves saved for ' + pokemonName + '!');
    this.closeEditor();
    
    // Refresh display if needed
    if (window.battleSelection) {
        window.battleSelection.loadTeamIntoSelection();
    }
};

// Close the editor
MoveTrainingUI.prototype.closeEditor = function() {
    const modal = document.getElementById('moveEditorModal');
    if (modal) {
        modal.remove();
    }
};

// Get color for Pokemon type
MoveTrainingUI.prototype.getTypeColor = function(type) {
    const typeColors = {
        'normal': '#A8A878', 'fire': '#F08030', 'water': '#6890F0',
        'electric': '#F8D030', 'grass': '#78C850', 'ice': '#98D8D8',
        'fighting': '#C03028', 'poison': '#A040A0', 'ground': '#E0C068',
        'flying': '#A890F0', 'psychic': '#F85888', 'bug': '#A8B820',
        'rock': '#B8A038', 'ghost': '#705898', 'dragon': '#7038F8',
        'dark': '#705848', 'steel': '#B8B8D0', 'fairy': '#EE99AC'
    };
    return typeColors[type] || '#68A090';
};

// Make it available globally
window.MoveTrainingUI = MoveTrainingUI;
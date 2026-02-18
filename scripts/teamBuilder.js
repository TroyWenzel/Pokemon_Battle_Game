// Team Builder - build your Pokemon team

// Get page elements
const teamContainer = document.getElementById('teamContainer');
const pokemonGrid = document.getElementById('pokemonGrid');
const clearTeamBtn = document.getElementById('clearTeam');
const saveTeamBtn = document.getElementById('saveTeam');
const loadTeamBtn = document.getElementById('loadTeam');

// Variables to keep track of our data
let currentTeam = [];
let availablePokemon = [];
let currentPage = 1;
const pokemonPerPage = 100;

// Wait for page to load
document.addEventListener('DOMContentLoaded', function() {
    console.log('TeamBuilder loaded');
    
    // Check if we're on the team page
    if (teamContainer) {
        // Load saved team
        loadTeam();
        
        // Load available Pokemon to add
        loadAvailablePokemon(1);
        
        // Setup button clicks
        setupEventListeners();
    }
});

// Setup all the button clicks
function setupEventListeners() {
    if (clearTeamBtn) {
        clearTeamBtn.addEventListener('click', clearTeamHandler);
    }
    
    if (saveTeamBtn) {
        saveTeamBtn.addEventListener('click', saveTeamHandler);
    }
    
    if (loadTeamBtn) {
        loadTeamBtn.addEventListener('click', function() {
            console.log('Load Team button clicked');
            loadTeam();
        });
    }
}

// Clear the entire team
function clearTeamHandler() {
    if (currentTeam.length === 0) {
        alert('Team is already empty!');
        return;
    }
    
    if (confirm('Are you sure you want to clear your team? This cannot be undone.')) {
        currentTeam = [];
        
        // Clear from cloud if logged in
        if (isUserLoggedIn()) {
            const user = window.authManager.currentUser;
            if (user && window.db) {
                window.db.collection('teams').doc(user.uid).delete()
                    .then(function() {
                        console.log('Team cleared from cloud');
                    })
                    .catch(function(error) {
                        console.error('Error clearing from cloud:', error);
                    });
            }
        }
        
        // Clear from local storage
        localStorage.removeItem('pokemonTeam');
        
        // Update display
        initializeTeamSlots();
        updateAddButtons();
        
        alert('Team cleared!');
    }
}

// Save the team
function saveTeamHandler() {
    if (currentTeam.length === 0) {
        alert('Add some Pokémon to your team first!');
        return;
    }
    
    console.log("Saving team:", currentTeam);
    
    // If logged in, save to cloud
    if (isUserLoggedIn() && window.db) {
        const user = window.authManager.currentUser;
        
        window.db.collection('teams').doc(user.uid).set({
            pokemon: currentTeam,
            updatedAt: window.firebaseApp.firestore.FieldValue.serverTimestamp(),
            teamName: 'My Pokémon Team'
        })
        .then(function() {
            console.log('Team saved to cloud');
            alert('Team saved to cloud!');
            
            // Also save locally as backup
            localStorage.setItem('pokemonTeam', JSON.stringify(currentTeam));
        })
        .catch(function(error) {
            console.error('Error saving to cloud:', error);
            alert('Failed to save to cloud. Using local storage.');
            localStorage.setItem('pokemonTeam', JSON.stringify(currentTeam));
        });
    } else {
        // Not logged in, use local storage
        localStorage.setItem('pokemonTeam', JSON.stringify(currentTeam));
        console.log('Team saved locally');
        alert('Team saved locally. Log in to save to cloud!');
    }
}

// Check if user is logged in
function isUserLoggedIn() {
    return window.authManager && window.authManager.currentUser;
}

// Load team from storage
function loadTeam() {
    console.log("Loading team...");
    
    // Remember what team we had before
    const previousTeam = currentTeam.slice();
    currentTeam = [];
    
    // Try local storage first
    const localTeam = localStorage.getItem('pokemonTeam');
    let loadedFrom = 'local storage';
    
    if (localTeam) {
        try {
            currentTeam = JSON.parse(localTeam);
            console.log('Found team in local storage:', currentTeam.length, 'pokemon');
        } catch (error) {
            console.error('Error reading local storage:', error);
            currentTeam = [];
        }
    }
    
    // If logged in, try to load from cloud
    if (isUserLoggedIn() && window.db) {
        const user = window.authManager.currentUser;
        
        window.db.collection('teams').doc(user.uid).get()
            .then(function(teamDoc) {
                if (teamDoc.exists && teamDoc.data().pokemon) {
                    const cloudTeam = teamDoc.data().pokemon;
                    console.log('Found team in cloud:', cloudTeam.length, 'pokemon');
                    
                    // Use cloud version if it has Pokemon
                    if (cloudTeam.length > 0) {
                        currentTeam = cloudTeam;
                        localStorage.setItem('pokemonTeam', JSON.stringify(currentTeam));
                        loadedFrom = 'cloud';
                    }
                }
                
                // Update display
                initializeTeamSlots();
                updateAddButtons();
                
                // Show message
                if (currentTeam.length > 0) {
                    const teamChanged = JSON.stringify(currentTeam) !== JSON.stringify(previousTeam);
                    if (teamChanged) {
                        alert('Loaded ' + currentTeam.length + ' Pokémon from ' + loadedFrom + '!');
                    } else {
                        alert('Team already loaded (' + currentTeam.length + ' Pokémon)');
                    }
                } else {
                    alert('No team found to load. Save a team first!');
                }
            })
            .catch(function(error) {
                console.error('Error loading from cloud:', error);
                
                // Update display anyway
                initializeTeamSlots();
                updateAddButtons();
                
                if (currentTeam.length > 0) {
                    alert('Loaded ' + currentTeam.length + ' Pokémon from local storage!');
                } else {
                    alert('No team found to load. Save a team first!');
                }
            });
    } else {
        // Not logged in, just use what we have
        initializeTeamSlots();
        updateAddButtons();
        
        if (currentTeam.length > 0) {
            alert('Loaded ' + currentTeam.length + ' Pokémon from local storage!');
        } else {
            alert('No team found to load. Save a team first!');
        }
    }
}

// Create the 6 team slots
function initializeTeamSlots() {
    if (!teamContainer) return;
    
    teamContainer.innerHTML = '';
    
    // Create 6 slots
    for (let i = 0; i < 6; i++) {
        const slot = document.createElement('div');
        slot.className = 'team-slot';
        slot.dataset.slot = i;
        
        // If there's a Pokemon in this slot
        if (currentTeam[i]) {
            const pokemon = currentTeam[i];
            const pokemonName = pokemon.name.charAt(0).toUpperCase() + pokemon.name.slice(1);
            const spriteUrl = pokemon.sprite || 'https://via.placeholder.com/80?text=Pokemon';
            
            slot.innerHTML = 
                '<img src="' + spriteUrl + '" alt="' + pokemonName + '"' +
                ' onerror="this.src=\'https://via.placeholder.com/80?text=Pokemon\'">' +
                '<p>' + pokemonName + '</p>' +
                '<button class="remove-btn" data-index="' + i + '">✕</button>';
            
            // Setup remove button
            const removeBtn = slot.querySelector('.remove-btn');
            (function(index) {
                removeBtn.addEventListener('click', function(e) {
                    e.stopPropagation();
                    removeFromTeam(index);
                });
            })(i);
        } else {
            // Empty slot
            slot.innerHTML = '<p class="empty-slot">Empty Slot</p>';
        }
        
        teamContainer.appendChild(slot);
    }
}

// Load Pokemon from the API
function loadAvailablePokemon(page) {
    if (!pokemonGrid) return;
    
    currentPage = page;
    pokemonGrid.innerHTML = '<div class="spinner"></div>';
    
    const offset = (page - 1) * pokemonPerPage;
    
    fetch('https://pokeapi.co/api/v2/pokemon?limit=' + pokemonPerPage + '&offset=' + offset)
        .then(function(response) {
            return response.json();
        })
        .then(function(data) {
            // Clear grid if first page
            if (page === 1) {
                availablePokemon = [];
                pokemonGrid.innerHTML = '';
            }
            
            // Save Pokemon list
            availablePokemon = availablePokemon.concat(data.results);
            
            // Load details for each Pokemon
            const promises = [];
            for (let i = 0; i < data.results.length; i++) {
                promises.push(
                    fetch(data.results[i].url)
                        .then(function(res) { return res.json(); })
                        .catch(function(error) {
                            console.error('Error loading pokemon:', error);
                            return null;
                        })
                );
            }
            
            Promise.all(promises).then(function(pokemonDataArray) {
                for (let j = 0; j < pokemonDataArray.length; j++) {
                    if (pokemonDataArray[j]) {
                        const pokemonCard = createPokemonCard(pokemonDataArray[j]);
                        pokemonGrid.appendChild(pokemonCard);
                    }
                }
                
                // Add page controls
                addPaginationControls(data.count);
            });
        })
        .catch(function(error) {
            pokemonGrid.innerHTML = '<p class="error">Failed to load Pokémon. Please try again.</p>';
            console.error('Error loading Pokemon:', error);
        });
}

// Add next/previous buttons
function addPaginationControls(totalCount) {
    const totalPages = Math.ceil(totalCount / pokemonPerPage);
    
    const paginationDiv = document.createElement('div');
    paginationDiv.className = 'pagination-controls';
    
    const startNum = (currentPage - 1) * pokemonPerPage + 1;
    const endNum = Math.min(currentPage * pokemonPerPage, totalCount);
    
    paginationDiv.innerHTML = 
        '<div class="pagination-info">' +
            'Showing Pokémon ' + startNum + ' - ' + endNum + ' of ' + totalCount +
        '</div>' +
        '<div class="pagination-buttons">' +
            '<button class="pagination-btn prev-btn"' + (currentPage === 1 ? ' disabled' : '') + '>' +
                '← Previous' +
            '</button>' +
            '<span class="page-numbers">Page ' + currentPage + ' of ' + totalPages + '</span>' +
            '<button class="pagination-btn next-btn"' + (currentPage === totalPages ? ' disabled' : '') + '>' +
                'Next →' +
            '</button>' +
        '</div>';
    
    // Remove old pagination
    const existingPagination = document.querySelector('.pagination-controls');
    if (existingPagination) {
        existingPagination.remove();
    }
    
    pokemonGrid.appendChild(paginationDiv);
    
    // Setup button clicks
    const prevBtn = paginationDiv.querySelector('.prev-btn');
    const nextBtn = paginationDiv.querySelector('.next-btn');
    
    if (prevBtn) {
        prevBtn.addEventListener('click', function() {
            if (currentPage > 1) {
                loadAvailablePokemon(currentPage - 1);
            }
        });
    }
    
    if (nextBtn) {
        nextBtn.addEventListener('click', function() {
            loadAvailablePokemon(currentPage + 1);
        });
    }
}

// Create a card for each Pokemon
function createPokemonCard(pokemonData) {
    const card = document.createElement('div');
    card.className = 'pokemon-grid-card';
    
    // Get sprite image
    let sprite = pokemonData.sprites.other.dream_world.front_default;
    if (!sprite) {
        sprite = pokemonData.sprites.other['official-artwork'].front_default;
    }
    if (!sprite) {
        sprite = pokemonData.sprites.front_default;
    }
    if (!sprite) {
        sprite = 'https://via.placeholder.com/70?text=Pokemon';
    }
    
    const pokemonName = pokemonData.name.charAt(0).toUpperCase() + pokemonData.name.slice(1);
    
    // Check if already in team
    let isInTeam = false;
    for (let i = 0; i < currentTeam.length; i++) {
        if (currentTeam[i].id === pokemonData.id) {
            isInTeam = true;
            break;
        }
    }
    
    // Get first type
    let primaryType = 'normal';
    if (pokemonData.types[0]) {
        primaryType = pokemonData.types[0].type.name;
    }
    
    const idText = '#' + pokemonData.id.toString().padStart(3, '0');
    const buttonText = isInTeam ? '✓ In Team' : 'Add';
    const buttonDisabled = isInTeam ? ' disabled' : '';
    
    card.innerHTML = 
        '<img src="' + sprite + '" alt="' + pokemonName + '"' +
        ' onerror="this.src=\'https://via.placeholder.com/70?text=Pokemon\'">' +
        '<h4>' + pokemonName + '</h4>' +
        '<span class="type-badge type-' + primaryType + '">' + primaryType + '</span>' +
        '<p>' + idText + '</p>' +
        '<button class="add-to-team" data-id="' + pokemonData.id + '"' + buttonDisabled + '>' +
        buttonText + '</button>';
    
    // Setup add button
    const addBtn = card.querySelector('.add-to-team');
    if (!isInTeam) {
        addBtn.addEventListener('click', function() {
            addToTeam(pokemonData);
        });
    } else {
        addBtn.style.background = '#666';
    }
    
    return card;
}

// Add Pokemon to team
function addToTeam(pokemonData) {
    // Check if team is full
    if (currentTeam.length >= 6) {
        alert('Team is full! Remove a Pokémon first.');
        return;
    }
    
    // Check if already in team
    for (let i = 0; i < currentTeam.length; i++) {
        if (currentTeam[i].id === pokemonData.id) {
            alert(pokemonData.name + ' is already in your team!');
            return;
        }
    }
    
    // Get sprite
    let sprite = pokemonData.sprites.other.dream_world.front_default;
    if (!sprite) {
        sprite = pokemonData.sprites.other['official-artwork'].front_default;
    }
    if (!sprite) {
        sprite = pokemonData.sprites.front_default;
    }
    if (!sprite) {
        sprite = 'https://via.placeholder.com/80?text=Pokemon';
    }
    
    // Get types
    const types = [];
    for (let j = 0; j < pokemonData.types.length; j++) {
        types.push(pokemonData.types[j].type.name);
    }
    
    // Create simplified Pokemon object
    const simplifiedPokemon = {
        id: pokemonData.id,
        name: pokemonData.name,
        sprite: sprite,
        types: types,
        stats: {
            hp: pokemonData.stats[0].base_stat,
            attack: pokemonData.stats[1].base_stat,
            defense: pokemonData.stats[2].base_stat,
            speed: pokemonData.stats[5].base_stat
        }
    };
    
    currentTeam.push(simplifiedPokemon);
    alert(pokemonData.name + ' added to team!');
    
    // Update display
    initializeTeamSlots();
    updateAddButtons();
}

// Remove Pokemon from team
function removeFromTeam(index) {
    const removedPokemon = currentTeam[index];
    currentTeam.splice(index, 1);
    
    alert(removedPokemon.name + ' removed from team.');
    
    // Update display
    initializeTeamSlots();
    updateAddButtons();
}

// Update all the add buttons based on team
function updateAddButtons() {
    const addButtons = document.querySelectorAll('.add-to-team');
    
    for (let i = 0; i < addButtons.length; i++) {
        const btn = addButtons[i];
        const pokemonId = parseInt(btn.dataset.id);
        
        // Check if in team
        let isInTeam = false;
        for (let j = 0; j < currentTeam.length; j++) {
            if (currentTeam[j].id === pokemonId) {
                isInTeam = true;
                break;
            }
        }
        
        if (isInTeam) {
            btn.textContent = '✓ In Team';
            btn.disabled = true;
            btn.style.background = '#666';
        } else {
            btn.textContent = 'Add to Team';
            btn.disabled = false;
            btn.style.background = '#4CAF50';
        }
    }
}

// Make loadTeam available for debugging
window.loadTeamDebug = loadTeam;
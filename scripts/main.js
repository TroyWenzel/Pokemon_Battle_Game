// Get elements from the page
const myInput = document.getElementById("searchBar");
const myForm = document.getElementsByTagName("form")[0];
const cardContainer = document.getElementsByClassName("card-container")[0];
const prevBtn = document.getElementById("prevBtn");
const nextBtn = document.getElementById("nextBtn");

// Keep track of which Pokemon we're looking at
let currentPokemonId = 1;

// Function to get Pokemon data from the API
function getPokemon(pokemon) {
    return fetch('https://pokeapi.co/api/v2/pokemon/' + pokemon)
        .then(function(response) {
            return response.json();
        })
        .then(function(data) {
            currentPokemonId = data.id;
            
            // Try to get the best sprite image
            let sprite = data.sprites.other.dream_world.front_default;
            if (!sprite) {
                sprite = data.sprites.other['official-artwork'].front_default;
            }
            if (!sprite) {
                sprite = data.sprites.front_default;
            }
            if (!sprite) {
                sprite = 'https://via.placeholder.com/150?text=No+Image';
            }
            
            // Get abilities
            const abilities = [];
            for (let i = 0; i < data.abilities.length; i++) {
                abilities.push({
                    name: data.abilities[i].ability.name,
                    isHidden: data.abilities[i].is_hidden
                });
            }
            
            // Get all types (some Pokemon have 2 types)
            const types = [];
            for (let j = 0; j < data.types.length; j++) {
                types.push(data.types[j].type.name);
            }
            
            // Create simplified Pokemon object
            const pokeData = {
                name: data.name,
                id: data.id,
                types: types,
                hp: data.stats[0].base_stat,
                attack: data.stats[1].base_stat,
                defense: data.stats[2].base_stat,
                spAttack: data.stats[3].base_stat,
                spDefense: data.stats[4].base_stat,
                speed: data.stats[5].base_stat,
                height: data.height,
                weight: data.weight,
                sprite: sprite,
                abilities: abilities
            };
            
            return pokeData;
        });
}

// Function to display Pokemon card on the page
function displayPokemon(pokeData) {
    cardContainer.innerHTML = '';
    
    const myCard = document.createElement('div');
    myCard.className = 'pokemon-card';

    // Create type badges HTML
    let typeBadgesHTML = '';
    for (let i = 0; i < pokeData.types.length; i++) {
        typeBadgesHTML += '<span class="type-badge type-' + pokeData.types[i] + '">' + 
                        pokeData.types[i] + '</span> ';
    }

    // Create abilities HTML
    let abilitiesHTML = '';
    for (let j = 0; j < pokeData.abilities.length; j++) {
        const abilityName = pokeData.abilities[j].name.replace('-', ' ');
        const hiddenText = pokeData.abilities[j].isHidden ? ' (Hidden)' : '';
        abilitiesHTML += '<div class="ability-item">' +
                        '<div class="ability-name">' + abilityName + hiddenText + '</div>' +
                        '</div>';
    }

    // Get type effectiveness info
    const typeEffectivenessHTML = displayTypeEffectiveness(pokeData.types);

    // Create the card HTML
    const pokemonName = pokeData.name.charAt(0).toUpperCase() + pokeData.name.slice(1);
    const pokemonIdText = '#' + String(pokeData.id).padStart(3, '0');
    
    myCard.innerHTML = 
        '<div class="pokemon-left">' +
            '<img class="pokemon-sprite" src="' + pokeData.sprite + '" alt="' + pokeData.name + '">' +
            '<h3 class="pokemon-name">' + pokemonName + '</h3>' +
            '<p class="pokemon-id">' + pokemonIdText + '</p>' +
            '<div class="pokemon-basic-info">' +
                '<p><strong>Type:</strong> ' + typeBadgesHTML + '</p>' +
                '<p><strong>Height:</strong> ' + (pokeData.height / 10) + 'm</p>' +
                '<p><strong>Weight:</strong> ' + (pokeData.weight / 10) + 'kg</p>' +
            '</div>' +
        '</div>' +
        '<div class="pokemon-stats-panel">' +
            '<div class="stats-header">Statistics</div>' +
            '<div class="pokemon-info">' +
                createStatRow('HP', pokeData.hp) +
                createStatRow('Attack', pokeData.attack) +
                createStatRow('Defense', pokeData.defense) +
                createStatRow('Sp. Attack', pokeData.spAttack) +
                createStatRow('Sp. Defense', pokeData.spDefense) +
                createStatRow('Speed', pokeData.speed) +
            '</div>' +
            '<div class="abilities-section">' +
                '<div class="abilities-header">Abilities</div>' +
                '<div class="abilities-list">' + abilitiesHTML + '</div>' +
            '</div>' +
            typeEffectivenessHTML +
        '</div>';

    cardContainer.appendChild(myCard);
}

// Helper function to create a stat row
function createStatRow(statName, statValue) {
    const percentage = (statValue / 255) * 100;
    return '<div class="stat-row">' +
        '<strong>' + statName + ':</strong>' +
        '<span class="stat-value">' + statValue + '</span>' +
        '<div class="stat-bar-container">' +
            '<div class="stat-bar" style="width: ' + percentage + '%"></div>' +
        '</div>' +
        '</div>';
}

// Figure out what types this Pokemon is weak/strong against (defensive)
function getDefensiveTypeEffectiveness(pokemonTypes) {
    const allTypes = [
        'normal', 'fire', 'water', 'electric', 'grass', 'ice',
        'fighting', 'poison', 'ground', 'flying', 'psychic', 'bug',
        'rock', 'ghost', 'dragon', 'dark', 'steel', 'fairy'
    ];
    
    // Chart showing what each type is strong/weak against
    const effectivenessChart = {
        'normal': { weak: ['rock', 'steel'], immune: ['ghost'] },
        'fire': { strong: ['grass', 'bug', 'ice', 'steel'], weak: ['fire', 'water', 'rock', 'dragon'] },
        'water': { strong: ['fire', 'ground', 'rock'], weak: ['water', 'grass', 'dragon'] },
        'electric': { strong: ['water', 'flying'], weak: ['electric', 'grass', 'dragon'], immune: ['ground'] },
        'grass': { strong: ['water', 'ground', 'rock'], weak: ['fire', 'grass', 'poison', 'flying', 'bug', 'dragon', 'steel'] },
        'ice': { strong: ['grass', 'ground', 'flying', 'dragon'], weak: ['fire', 'water', 'ice', 'steel'] },
        'fighting': { strong: ['normal', 'ice', 'rock', 'dark', 'steel'], weak: ['poison', 'flying', 'psychic', 'bug', 'fairy'], immune: ['ghost'] },
        'poison': { strong: ['grass', 'fairy'], weak: ['poison', 'ground', 'rock', 'ghost'], immune: ['steel'] },
        'ground': { strong: ['fire', 'electric', 'poison', 'rock', 'steel'], weak: ['grass', 'bug'], immune: ['flying'] },
        'flying': { strong: ['grass', 'fighting', 'bug'], weak: ['electric', 'rock', 'steel'] },
        'psychic': { strong: ['fighting', 'poison'], weak: ['psychic', 'steel'], immune: ['dark'] },
        'bug': { strong: ['grass', 'psychic', 'dark'], weak: ['fire', 'fighting', 'poison', 'flying', 'ghost', 'steel', 'fairy'] },
        'rock': { strong: ['fire', 'ice', 'flying', 'bug'], weak: ['fighting', 'ground', 'steel'] },
        'ghost': { strong: ['psychic', 'ghost'], weak: ['dark'], immune: ['normal'] },
        'dragon': { strong: ['dragon'], weak: ['steel'], immune: ['fairy'] },
        'dark': { strong: ['psychic', 'ghost'], weak: ['fighting', 'dark', 'fairy'] },
        'steel': { strong: ['ice', 'rock', 'fairy'], weak: ['fire', 'water', 'electric', 'steel'] },
        'fairy': { strong: ['fighting', 'dragon', 'dark'], weak: ['fire', 'poison', 'steel'] }
    };
    
    const effectiveness = {};
    
    // Check each attacking type
    for (let i = 0; i < allTypes.length; i++) {
        const attackType = allTypes[i];
        let multiplier = 1;
        
        // Check against each of this Pokemon's types
        for (let j = 0; j < pokemonTypes.length; j++) {
            const defType = pokemonTypes[j];
            const chart = effectivenessChart[attackType];
            if (!chart) continue;
            
            // Check if super effective
            if (chart.strong && chart.strong.indexOf(defType) !== -1) {
                multiplier = multiplier * 2;
            }
            // Check if not very effective
            if (chart.weak && chart.weak.indexOf(defType) !== -1) {
                multiplier = multiplier * 0.5;
            }
            // Check if immune
            if (chart.immune && chart.immune.indexOf(defType) !== -1) {
                multiplier = 0;
            }
        }
        
        // Only save if effectiveness is different from normal
        if (multiplier !== 1) {
            if (!effectiveness[multiplier]) {
                effectiveness[multiplier] = [];
            }
            effectiveness[multiplier].push(attackType);
        }
    }
    
    return effectiveness;
}

// Figure out what types this Pokemon is strong against (offensive)
function getOffensiveTypeEffectiveness(pokemonTypes) {
    const effectivenessChart = {
        'normal': { strong: [], weak: ['rock', 'steel'], immune: ['ghost'] },
        'fire': { strong: ['grass', 'bug', 'ice', 'steel'], weak: ['fire', 'water', 'rock', 'dragon'] },
        'water': { strong: ['fire', 'ground', 'rock'], weak: ['water', 'grass', 'dragon'] },
        'electric': { strong: ['water', 'flying'], weak: ['electric', 'grass', 'dragon'], immune: ['ground'] },
        'grass': { strong: ['water', 'ground', 'rock'], weak: ['fire', 'grass', 'poison', 'flying', 'bug', 'dragon', 'steel'] },
        'ice': { strong: ['grass', 'ground', 'flying', 'dragon'], weak: ['fire', 'water', 'ice', 'steel'] },
        'fighting': { strong: ['normal', 'ice', 'rock', 'dark', 'steel'], weak: ['poison', 'flying', 'psychic', 'bug', 'fairy'], immune: ['ghost'] },
        'poison': { strong: ['grass', 'fairy'], weak: ['poison', 'ground', 'rock', 'ghost'], immune: ['steel'] },
        'ground': { strong: ['fire', 'electric', 'poison', 'rock', 'steel'], weak: ['grass', 'bug'], immune: ['flying'] },
        'flying': { strong: ['grass', 'fighting', 'bug'], weak: ['electric', 'rock', 'steel'] },
        'psychic': { strong: ['fighting', 'poison'], weak: ['psychic', 'steel'], immune: ['dark'] },
        'bug': { strong: ['grass', 'psychic', 'dark'], weak: ['fire', 'fighting', 'poison', 'flying', 'ghost', 'steel', 'fairy'] },
        'rock': { strong: ['fire', 'ice', 'flying', 'bug'], weak: ['fighting', 'ground', 'steel'] },
        'ghost': { strong: ['psychic', 'ghost'], weak: ['dark'], immune: ['normal'] },
        'dragon': { strong: ['dragon'], weak: ['steel'], immune: ['fairy'] },
        'dark': { strong: ['psychic', 'ghost'], weak: ['fighting', 'dark', 'fairy'] },
        'steel': { strong: ['ice', 'rock', 'fairy'], weak: ['fire', 'water', 'electric', 'steel'] },
        'fairy': { strong: ['fighting', 'dragon', 'dark'], weak: ['fire', 'poison', 'steel'] }
    };
    
    const superEffective = [];
    
    // Check each of this Pokemon's types
    for (let i = 0; i < pokemonTypes.length; i++) {
        const attackType = pokemonTypes[i];
        const chart = effectivenessChart[attackType];
        
        if (chart && chart.strong) {
            // Add all types this is strong against
            for (let j = 0; j < chart.strong.length; j++) {
                if (superEffective.indexOf(chart.strong[j]) === -1) {
                    superEffective.push(chart.strong[j]);
                }
            }
        }
    }
    
    return superEffective;
}

// Create HTML to display type effectiveness
function displayTypeEffectiveness(pokemonTypes) {
    const defensive = getDefensiveTypeEffectiveness(pokemonTypes);
    const offensive = getOffensiveTypeEffectiveness(pokemonTypes);
    
    let html = '<div class="type-effectiveness-section">';
    html += '<div class="type-effectiveness-header">Type Effectiveness</div>';
    
    // Show what this Pokemon is strong against
    if (offensive.length > 0) {
        html += '<div class="effectiveness-subsection">';
        html += '<div class="effectiveness-subheader">Strong Against:</div>';
        html += '<div class="type-effectiveness-grid">';
        
        for (let i = 0; i < offensive.length; i++) {
            const type = offensive[i];
            html += '<span class="effectiveness-badge effectiveness-strong type-' + type + '">' +
                type + '<span class="effectiveness-multiplier">2×</span></span>';
        }
        
        html += '</div></div>';
    }
    
    // Separate weaknesses and resistances
    const strong = {};
    const weak = {};
    
    for (const multiplier in defensive) {
        const mult = parseFloat(multiplier);
        if (mult >= 2) {
            strong[multiplier] = defensive[multiplier];
        } else {
            weak[multiplier] = defensive[multiplier];
        }
    }
    
    // Show what this Pokemon is weak to
    const strongKeys = Object.keys(strong);
    if (strongKeys.length > 0) {
        html += '<div class="effectiveness-subsection">';
        html += '<div class="effectiveness-subheader">Weak To:</div>';
        html += '<div class="type-effectiveness-grid">';
        
        // Sort by multiplier (highest first)
        strongKeys.sort(function(a, b) { return b - a; });
        
        for (let i = 0; i < strongKeys.length; i++) {
            const multiplier = strongKeys[i];
            const types = strong[multiplier];
            const mult = parseFloat(multiplier);
            const className = mult === 4 ? 'effectiveness-4x' : 'effectiveness-2x';
            const displayMult = mult === 4 ? '4×' : '2×';
            
            for (let j = 0; j < types.length; j++) {
                html += '<span class="effectiveness-badge ' + className + ' type-' + types[j] + '">' +
                    types[j] + '<span class="effectiveness-multiplier">' + displayMult + '</span></span>';
            }
        }
        
        html += '</div></div>';
    }
    
    // Show what this Pokemon resists
    const weakKeys = Object.keys(weak);
    if (weakKeys.length > 0) {
        html += '<div class="effectiveness-subsection">';
        html += '<div class="effectiveness-subheader">Resistant To:</div>';
        html += '<div class="type-effectiveness-grid">';
        
        // Sort by multiplier (highest first)
        weakKeys.sort(function(a, b) { return b - a; });
        
        for (let i = 0; i < weakKeys.length; i++) {
            const multiplier = weakKeys[i];
            const types = weak[multiplier];
            const mult = parseFloat(multiplier);
            let className = '';
            let displayMult = '';
            
            if (mult === 0.5) {
                className = 'effectiveness-0-5x';
                displayMult = '½×';
            } else if (mult === 0.25) {
                className = 'effectiveness-0-25x';
                displayMult = '¼×';
            } else if (mult === 0) {
                className = 'effectiveness-0x';
                displayMult = '0×';
            }
            
            for (let j = 0; j < types.length; j++) {
                html += '<span class="effectiveness-badge ' + className + ' type-' + types[j] + '">' +
                    types[j] + '<span class="effectiveness-multiplier">' + displayMult + '</span></span>';
            }
        }
        
        html += '</div></div>';
    }
    
    html += '</div>';
    return html;
}

// Update the search input with current Pokemon name
function updateInputWithCurrentPokemon(pokemonData) {
    const pokemonName = pokemonData.name.charAt(0).toUpperCase() + pokemonData.name.slice(1);
    myInput.value = pokemonName;
}

// Load a Pokemon by its ID number
function loadPokemonById(id) {
    // Show loading spinner
    cardContainer.innerHTML = '<div class="spinner"></div>';
    
    // Make sure ID is at least 1
    if (id < 1) {
        id = 1;
        currentPokemonId = 1;
    }
    
    // Get and display the Pokemon
    getPokemon(id)
        .then(function(pokemonData) {
            displayPokemon(pokemonData);
            updateInputWithCurrentPokemon(pokemonData);
        })
        .catch(function(error) {
            cardContainer.innerHTML = '<p class="error">Error loading Pokémon. Please try again.</p>';
        });
}

// When form is submitted
myForm.addEventListener("submit", function(event) {
    event.preventDefault();
    
    const searchTerm = myInput.value.trim().toLowerCase();
    
    // Make sure they typed something
    if (!searchTerm) {
        alert("Please enter a Pokémon name or ID");
        return;
    }
    
    // Show loading spinner
    cardContainer.innerHTML = '<div class="spinner"></div>';
    
    // Try to get the Pokemon
    getPokemon(searchTerm)
        .then(function(pokemonData) {
            displayPokemon(pokemonData);
            updateInputWithCurrentPokemon(pokemonData);
        })
        .catch(function(error) {
            cardContainer.innerHTML = '<p class="error">Pokémon "' + searchTerm + '" not found. Please try again.</p>';
        });
});

// Previous button - go to previous Pokemon
prevBtn.addEventListener("click", function() {
    loadPokemonById(currentPokemonId - 1);
});

// Next button - go to next Pokemon
nextBtn.addEventListener("click", function() {
    loadPokemonById(currentPokemonId + 1);
});

// Initialize battle selection when page loads
document.addEventListener('DOMContentLoaded', function() {
    if (document.querySelector('.battle-section')) {
        window.battleSelection = new BattleSelection();
    }
});
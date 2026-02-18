// Script Loader - loads JavaScript files in the right order
const ScriptLoader = {
    loadedScripts: [],
    
    // Function to load a single script file
    loadScript: function(src) {
        return new Promise(function(resolve, reject) {
            // Check if we already loaded this script
            if (ScriptLoader.loadedScripts.indexOf(src) !== -1) {
                resolve();
                return;
            }
            
            // Create a new script tag
            const script = document.createElement('script');
            script.src = src;
            
            // When script loads successfully
            script.onload = function() {
                ScriptLoader.loadedScripts.push(src);
                console.log('Loaded: ' + src);
                resolve();
            };
            
            // If script fails to load
            script.onerror = function() {
                console.error('Failed to load: ' + src);
                reject(new Error('Failed to load script: ' + src));
            };
            
            // Add script to page
            document.head.appendChild(script);
        });
    },
    
    // Load all the scripts needed for battles
    loadBattleScripts: function() {
        const scripts = [
            'scripts/battle/movesData.js',
            'scripts/battle/pokemonMoves.js',
            'scripts/battle/moveSystem.js',
            'scripts/battle/battleEngine.js',
            'scripts/battle/battleMoveUI.js',
            'scripts/battle/battleSelection.js',
            'scripts/battle/battleActions.js',
            'scripts/battle/damage.js',
            'scripts/battle/turnOrder.js',
            'scripts/battle/xpSystem.js',
            'scripts/moveTrainingUI.js'
        ];
        
        // Load each script one at a time
        let promise = Promise.resolve();
        for (let i = 0; i < scripts.length; i++) {
            (function(script) {
                promise = promise.then(function() {
                    return ScriptLoader.loadScript(script).catch(function(error) {
                        console.warn('Could not load ' + script + ':', error.message);
                    });
                });
            })(scripts[i]);
        }
        
        return promise;
    },
    
    // Load all the scripts needed for team building
    loadTeamScripts: function() {
        const scripts = [
            'scripts/battle/movesData.js',
            'scripts/battle/pokemonMoves.js',
            'scripts/moveTrainingUI.js',
            'scripts/teamBuilder.js'
        ];
        
        // Load each script one at a time
        let promise = Promise.resolve();
        for (let i = 0; i < scripts.length; i++) {
            (function(script) {
                promise = promise.then(function() {
                    return ScriptLoader.loadScript(script).catch(function(error) {
                        console.warn('Could not load ' + script + ':', error.message);
                    });
                });
            })(scripts[i]);
        }
        
        return promise;
    }
};

// Make ScriptLoader available to other files
window.ScriptLoader = ScriptLoader;
// Firebase configuration
const firebaseConfig = {
    apiKey: "AIzaSyBu2UQobRlFLmLv3U1M6Mr3VAQ5jOdQ_Yo",
    authDomain: "fanbase-pokemon-game.firebaseapp.com",
    projectId: "fanbase-pokemon-game",
    storageBucket: "fanbase-pokemon-game.firebasestorage.app",
    messagingSenderId: "415395183226",
    appId: "1:415395183226:web:3878af2bd6cd76a166d9c3",
    measurementId: "G-K7R4GEMSR9"
};

// Initialize Firebase only if firebase is loaded
if (typeof firebase !== 'undefined') {
    // Initialize Firebase
    if (!firebase.apps.length) {
        firebase.initializeApp(firebaseConfig);
        console.log('Firebase initialized');
    }

    // Create global auth and db variables
    window.auth = firebase.auth();
    window.db = firebase.firestore();
    window.firebaseApp = firebase;
    
    console.log('Firebase auth and db set globally');
} else {
    console.error('Firebase SDK not loaded');
}
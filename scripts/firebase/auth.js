// SIMPLIFIED Auth Manager
window.authManager = {
    currentUser: null,
    
    init() {
        console.log('Auth manager init started');
        
        // Wait for Firebase to be available
        if (!window.auth) {
            console.log('Waiting for Firebase auth...');
            setTimeout(() => this.init(), 100);
            return;
        }
        
        console.log('Firebase auth available, setting up listener');
        
        // Listen for auth state changes
        window.auth.onAuthStateChanged((user) => {
            this.currentUser = user;
            console.log('Auth state:', user ? `Logged in as ${user.email}` : 'Logged out');
            this.updateUI();
        });
    },
    
    async register(email, password, username) {
        console.log('Register attempt:', email);
        
        try {
            const userCredential = await window.auth.createUserWithEmailAndPassword(email, password);
            
            // Store in Firestore if available
            if (window.db) {
                await window.db.collection('users').doc(userCredential.user.uid).set({
                    username: username,
                    email: email,
                    createdAt: new Date()
                });
            }
            
            // Store username locally
            localStorage.setItem('username', username);
            
            return { success: true, user: userCredential.user };
        } catch (error) {
            console.error('Register error:', error);
            return { success: false, error: error.message };
        }
    },
    
    async login(email, password) {
        console.log('Login attempt:', email);
        
        try {
            const userCredential = await window.auth.signInWithEmailAndPassword(email, password);
            localStorage.setItem('username', email.split('@')[0]);
            return { success: true, user: userCredential.user };
        } catch (error) {
            console.error('Login error:', error);
            return { success: false, error: error.message };
        }
    },
    
    async logout() {
        try {
            await window.auth.signOut();
            localStorage.removeItem('username');
            this.currentUser = null;
            this.updateUI();
        } catch (error) {
            console.error('Logout error:', error);
        }
    },
    
updateUI() {
    console.log('Updating UI, user:', this.currentUser ? 'logged in' : 'logged out');
    
    const loggedOutElements = document.querySelectorAll('[data-auth="logged-out"]');
    const loggedInElements = document.querySelectorAll('[data-auth="logged-in"]');
    const userDisplay = document.getElementById('userDisplay');
    const userName = document.getElementById('userName'); // Added for battle.html
    
    if (this.currentUser) {
        // Logged in
        loggedOutElements.forEach(el => {
            if (el) el.style.display = 'none';
        });
        loggedInElements.forEach(el => {
            if (el) el.style.display = 'flex';
        });
        
        const username = localStorage.getItem('username') || this.currentUser.email.split('@')[0];
        
        // Update both userDisplay and userName
        if (userDisplay) {
            userDisplay.textContent = username;
        }
        if (userName) {
            userName.textContent = username;
        }
    } else {
        // Logged out
        loggedOutElements.forEach(el => {
            if (el) el.style.display = 'block';
        });
        loggedInElements.forEach(el => {
            if (el) el.style.display = 'none';
        });
        
        if (userDisplay) {
            userDisplay.textContent = 'Guest';
        }
        if (userName) {
            userName.textContent = 'Guest';
        }
    }
},
    
    isLoggedIn() {
        return !!this.currentUser;
    }
};

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    console.log('DOM loaded, initializing auth manager');
    window.authManager.init();
});
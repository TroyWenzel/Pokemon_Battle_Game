// Authentication UI - handles login and registration forms
document.addEventListener('DOMContentLoaded', function() {
    
    // If user is already logged in, send them to the main page
    setTimeout(function() {
        if (window.authManager && window.authManager.isLoggedIn()) {
            window.location.href = 'index.html';
        }
    }, 1000);
    
    // Get all the tab buttons
    const tabButtons = document.querySelectorAll('.tab-btn');
    
    // Add click event to each tab button
    for (let i = 0; i < tabButtons.length; i++) {
        tabButtons[i].addEventListener('click', function() {
            const tab = this.dataset.tab;
            
            // Remove active class from all buttons
            const allButtons = document.querySelectorAll('.tab-btn');
            for (let j = 0; j < allButtons.length; j++) {
                allButtons[j].classList.remove('active');
            }
            
            // Add active class to clicked button
            this.classList.add('active');
            
            // Hide all forms
            const allForms = document.querySelectorAll('.auth-form');
            for (let k = 0; k < allForms.length; k++) {
                allForms[k].classList.remove('active');
            }
            
            // Show the selected form
            const selectedForm = document.getElementById(tab + 'Form');
            if (selectedForm) {
                selectedForm.classList.add('active');
            }
        });
    }
    
    // Handle login form submission
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            // Get the input values
            const email = document.getElementById('loginEmail').value;
            const password = document.getElementById('loginPassword').value;
            const messageEl = document.getElementById('loginMessage');
            
            // Show loading message
            messageEl.textContent = 'Logging in...';
            messageEl.style.color = 'blue';
            
            // Try to login
            window.authManager.login(email, password).then(function(result) {
                if (result.success) {
                    messageEl.textContent = 'Login successful! Redirecting...';
                    messageEl.style.color = 'green';
                    setTimeout(function() {
                        window.location.href = 'index.html';
                    }, 1000);
                } else {
                    messageEl.textContent = 'Error: ' + result.error;
                    messageEl.style.color = 'red';
                }
            });
        });
    }
    
    // Handle register form submission
    const registerForm = document.getElementById('registerForm');
    if (registerForm) {
        registerForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            // Get the input values
            const username = document.getElementById('registerUsername').value;
            const email = document.getElementById('registerEmail').value;
            const password = document.getElementById('registerPassword').value;
            const messageEl = document.getElementById('registerMessage');
            
            // Show loading message
            messageEl.textContent = 'Creating account...';
            messageEl.style.color = 'blue';
            
            // Try to register
            window.authManager.register(email, password, username).then(function(result) {
                if (result.success) {
                    messageEl.textContent = 'Registration successful! Redirecting...';
                    messageEl.style.color = 'green';
                    setTimeout(function() {
                        window.location.href = 'index.html';
                    }, 1000);
                } else {
                    messageEl.textContent = 'Error: ' + result.error;
                    messageEl.style.color = 'red';
                }
            });
        });
    }
});
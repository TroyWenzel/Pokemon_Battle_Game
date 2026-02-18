// Logout button functionality
document.addEventListener('DOMContentLoaded', function() {
    const logoutBtn = document.getElementById('logoutBtn');
    
    if (logoutBtn) {
        logoutBtn.addEventListener('click', function(e) {
            e.preventDefault();
            
            // Ask user to confirm
            const confirmLogout = confirm('Are you sure you want to logout?');
            if (!confirmLogout) {
                return;
            }
            
            // Try to logout using auth manager
            if (window.authManager && window.authManager.logout) {
                window.authManager.logout().then(function() {
                    console.log('Logged out successfully');
                    window.location.href = 'index.html';
                }).catch(function(error) {
                    console.error('Logout error:', error);
                    // Still redirect even if there's an error
                    window.location.href = 'index.html';
                });
            } else {
                // If auth manager doesn't exist, just clear storage
                console.error('Auth manager not available');
                localStorage.clear();
                window.location.href = 'index.html';
            }
        });
    }
    
    // Also handle any logout links on the page
    const logoutLinks = document.querySelectorAll('.logout-link');
    for (let i = 0; i < logoutLinks.length; i++) {
        logoutLinks[i].addEventListener('click', function(e) {
            e.preventDefault();
            if (window.authManager && window.authManager.logout) {
                window.authManager.logout().then(function() {
                    window.location.href = 'index.html';
                });
            }
        });
    }
});
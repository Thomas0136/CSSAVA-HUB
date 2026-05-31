/**
 * Admin Authentication
 */

const API_BASE_URL = '../api';

/**
 * Handle login form submission
 */
async function handleLogin(event) {
    event.preventDefault();

    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    const loginBtn = document.getElementById('loginBtn');
    const btnText = document.getElementById('btnText');

    // Clear errors
    document.getElementById('usernameError').textContent = '';
    document.getElementById('passwordError').textContent = '';

    // Validate
    if (!username || !password) {
        if (!username) document.getElementById('usernameError').textContent = 'Username is required';
        if (!password) document.getElementById('passwordError').textContent = 'Password is required';
        return;
    }

    // Disable button
    loginBtn.disabled = true;
    btnText.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Logging in...';

    try {
        const response = await fetch(API_BASE_URL + '/auth.php?action=login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                username: username,
                password: password
            })
        });

        let data;
        try {
            data = await response.json();
        } catch (parseError) {
            console.error('JSON parse error:', parseError);
            showAlert('Server error: Invalid response format. Please check if the server is running.', 'danger');
            loginBtn.disabled = false;
            btnText.innerHTML = 'Login';
            return;
        }

        if (data.success) {
            // Store admin username
            localStorage.setItem('admin_username', data.admin);
            // Redirect to dashboard
            window.location.href = 'dashboard.html';
        } else {
            // Show error
            showAlert(data.error || 'Login failed', 'danger');
            loginBtn.disabled = false;
            btnText.innerHTML = 'Login';
        }
    } catch (error) {
        console.error('Error:', error);
        showAlert('Network error: ' + error.message + '. Please check if the server is running.', 'danger');
        loginBtn.disabled = false;
        btnText.innerHTML = 'Login';
    }
}

/**
 * Toggle password visibility
 */
function togglePasswordVisibility() {
    const passwordField = document.getElementById('password');
    const toggle = document.getElementById('passwordToggle');

    if (passwordField.type === 'password') {
        passwordField.type = 'text';
        toggle.classList.remove('fa-eye');
        toggle.classList.add('fa-eye-slash');
    } else {
        passwordField.type = 'password';
        toggle.classList.remove('fa-eye-slash');
        toggle.classList.add('fa-eye');
    }
}

/**
 * Show alert message
 */
function showAlert(message, type = 'info') {
    const alertContainer = document.getElementById('alertContainer');
    if (!alertContainer) return;

    const alertDiv = document.createElement('div');
    alertDiv.className = `alert alert-${type} alert-dismissible fade show`;
    alertDiv.role = 'alert';
    alertDiv.innerHTML = `
        ${message}
        <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    `;

    alertContainer.innerHTML = '';
    alertContainer.appendChild(alertDiv);

    // Auto dismiss after 5 seconds
    setTimeout(() => {
        alertDiv.remove();
    }, 5000);
}

// Check if user is already logged in
document.addEventListener('DOMContentLoaded', async function() {
    // Check authentication status
    try {
        const response = await fetch(API_BASE_URL + '/auth.php?action=check');
        const data = await response.json();
        
        if (data.loggedIn) {
            // User is already logged in, redirect to dashboard
            window.location.href = 'dashboard.html';
            return;
        }
    } catch (error) {
        console.error('Auth check error:', error);
    }
    
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        // User is on login page
        // Add enter key functionality
        loginForm.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                handleLogin(e);
            }
        });
    }
});

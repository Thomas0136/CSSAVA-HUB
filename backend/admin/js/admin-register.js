const registerForm = document.getElementById('registerForm');
const alertContainer = document.getElementById('alertContainer');
const registerBtn = document.getElementById('registerBtn');
const btnText = document.getElementById('btnText');

// Check if user is already logged in
document.addEventListener('DOMContentLoaded', async function() {
    try {
        const response = await fetch('../api/auth.php?action=check');
        const data = await response.json();
        
        if (data.success && data.loggedIn) {
            // User is already logged in, redirect to dashboard
            window.location.href = 'dashboard.html';
            return;
        }
    } catch (error) {
        console.error('Auth check error:', error);
        // Continue with registration page if check fails
    }
});

function togglePasswordVisibility() {
    const passwordInput = document.getElementById('password');
    const toggleIcon = document.getElementById('passwordToggle');
    const type = passwordInput.type === 'password' ? 'text' : 'password';
    passwordInput.type = type;
    toggleIcon.classList.toggle('fa-eye');
    toggleIcon.classList.toggle('fa-eye-slash');
}

function showAlert(message, type = 'danger') {
    alertContainer.innerHTML = `
        <div class="alert alert-${type}" role="alert">
            ${message}
        </div>
    `;
}

function clearErrors() {
    document.querySelectorAll('.error-message').forEach((element) => {
        element.textContent = '';
        element.classList.remove('show');
    });
}

async function handleRegister(event) {
    event.preventDefault();
    clearErrors();
    alertContainer.innerHTML = '';
    registerBtn.disabled = true;
    btnText.textContent = 'Registering...';

    const formData = new FormData(registerForm);
    const payload = {
        username: formData.get('username').trim(),
        password: formData.get('password'),
        confirm_password: formData.get('confirm_password'),
        email: formData.get('email').trim(),
        full_name: formData.get('full_name').trim(),
        phone: formData.get('phone').trim()
    };

    try {
        const response = await fetch('../api/auth.php?action=register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        const data = await response.json();

        if (!response.ok) {
            if (data.errors && Array.isArray(data.errors)) {
                data.errors.forEach((error) => {
                    showAlert(error, 'danger');
                });
            } else if (data.error) {
                showAlert(data.error, 'danger');
            } else {
                showAlert('Registration failed. Please try again.', 'danger');
            }
            return;
        }

        // Show success message with instructions
        const successMessage = `
            <div class="alert alert-success alert-dismissible fade show" role="alert">
                <h4 class="alert-heading"><i class="fas fa-check-circle"></i> Registration Successful!</h4>
                <p>${data.message}</p>
                <p><strong>${data.instructions}</strong></p>
                <hr>
                <p class="mb-0">You will be redirected to the login page in <span id="countdown">3</span> seconds...</p>
                <a href="login.html" class="btn btn-success btn-sm mt-2"><i class="fas fa-sign-in-alt"></i> Login Now</a>
            </div>
        `;
        alertContainer.innerHTML = successMessage;
        registerForm.reset();
        
        // Countdown timer
        let countdown = 3;
        const countdownInterval = setInterval(() => {
            countdown--;
            const countdownEl = document.getElementById('countdown');
            if (countdownEl) countdownEl.textContent = countdown;
            if (countdown <= 0) {
                clearInterval(countdownInterval);
                window.location.href = data.redirectUrl || 'login.html';
            }
        }, 1000);
    } catch (error) {
        showAlert('Unable to register at this time. Please try again later.', 'danger');
        console.error('Register error:', error);
    } finally {
        registerBtn.disabled = false;
        btnText.textContent = 'Register';
    }
}

registerForm.addEventListener('submit', handleRegister);

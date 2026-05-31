/**
 * Form Validation - Cassava Hub
 * Handles real-time form validation and error handling
 */

// Email regex pattern
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Phone number regex (basic, supports most formats)
const PHONE_REGEX = /^[\d\s\-\+\(\)]{9,}$/;

/**
 * Validate full name
 */
function validateName(name) {
    const errors = [];
    if (!name || name.trim().length === 0) {
        errors.push('Full name is required');
    } else if (name.trim().length < 2) {
        errors.push('Full name must be at least 2 characters');
    } else if (name.trim().length > 100) {
        errors.push('Full name must not exceed 100 characters');
    }
    return errors;
}

/**
 * Validate phone number
 */
function validatePhoneNumber(phone) {
    const errors = [];
    if (!phone || phone.trim().length === 0) {
        errors.push('Phone number is required');
    } else if (!PHONE_REGEX.test(phone)) {
        errors.push('Invalid phone number format');
    } else if (phone.replace(/\D/g, '').length < 9) {
        errors.push('Phone number must be at least 9 digits');
    }
    return errors;
}

/**
 * Validate email
 */
function validateEmail(email) {
    const errors = [];
    if (email && email.trim().length > 0) {
        if (!EMAIL_REGEX.test(email)) {
            errors.push('Invalid email format');
        } else if (email.trim().length > 100) {
            errors.push('Email must not exceed 100 characters');
        }
    }
    return errors;
}

/**
 * Validate delivery location
 */
function validateDeliveryLocation(location) {
    const errors = [];
    if (!location || location.trim().length === 0) {
        errors.push('Delivery location is required');
    } else if (location.trim().length < 3) {
        errors.push('Delivery location must be at least 3 characters');
    } else if (location.trim().length > 255) {
        errors.push('Delivery location must not exceed 255 characters');
    }
    return errors;
}

/**
 * Validate amount in TSH
 */
function validateAmount(amount) {
    const errors = [];
    const amountNum = parseFloat(amount);
    
    if (!amount || amount.trim().length === 0) {
        errors.push('Amount is required');
    } else if (isNaN(amountNum)) {
        errors.push('Amount must be a valid number');
    } else if (amountNum < 500) {
        errors.push('Minimum order amount is 500 TSH');
    } else if (amountNum > 1000000) {
        errors.push('Maximum order amount is 1,000,000 TSH');
    }
    return errors;
}

/**
 * Validate entire form
 */
function validateForm(formData) {
    const errors = {};

    const nameErrors = validateName(formData.customer_name);
    if (nameErrors.length > 0) errors.customer_name = nameErrors;

    const phoneErrors = validatePhoneNumber(formData.phone_number);
    if (phoneErrors.length > 0) errors.phone_number = phoneErrors;

    const emailErrors = validateEmail(formData.email);
    if (emailErrors.length > 0) errors.email = emailErrors;

    const locationErrors = validateDeliveryLocation(formData.delivery_location);
    if (locationErrors.length > 0) errors.delivery_location = locationErrors;

    const amountErrors = validateAmount(formData.amount_tsh);
    if (amountErrors.length > 0) errors.amount_tsh = amountErrors;

    return Object.keys(errors).length === 0 ? null : errors;
}

/**
 * Display field error
 */
function displayFieldError(fieldId, errorMessage) {
    const errorElement = document.getElementById(fieldId + 'Error');
    const inputElement = document.getElementById(fieldId);

    if (errorElement && inputElement) {
        if (errorMessage) {
            errorElement.textContent = errorMessage;
            errorElement.style.display = 'block';
            inputElement.classList.add('is-invalid');
        } else {
            errorElement.textContent = '';
            errorElement.style.display = 'none';
            inputElement.classList.remove('is-invalid');
        }
    }
}

/**
 * Clear all form errors
 */
function clearFormErrors() {
    const errorFields = ['name', 'phone', 'email', 'location', 'amount'];
    errorFields.forEach(field => {
        const errorElement = document.getElementById(field + 'Error');
        const inputElement = document.getElementById(
            field === 'name' ? 'customerName' :
            field === 'phone' ? 'phoneNumber' :
            field === 'location' ? 'deliveryLocation' :
            field === 'amount' ? 'amountTsh' : field
        );
        if (errorElement) {
            errorElement.textContent = '';
            errorElement.style.display = 'none';
        }
        if (inputElement) {
            inputElement.classList.remove('is-invalid');
        }
    });
}

/**
 * Real-time field validation
 */
function setupRealTimeValidation() {
    const nameField = document.getElementById('customerName');
    if (nameField) {
        nameField.addEventListener('blur', function() {
            const errors = validateName(this.value);
            displayFieldError('name', errors.length > 0 ? errors[0] : '');
        });
    }

    const phoneField = document.getElementById('phoneNumber');
    if (phoneField) {
        phoneField.addEventListener('blur', function() {
            const errors = validatePhoneNumber(this.value);
            displayFieldError('phone', errors.length > 0 ? errors[0] : '');
        });
    }

    const emailField = document.getElementById('email');
    if (emailField) {
        emailField.addEventListener('blur', function() {
            const errors = validateEmail(this.value);
            displayFieldError('email', errors.length > 0 ? errors[0] : '');
        });
    }

    const locationField = document.getElementById('deliveryLocation');
    if (locationField) {
        locationField.addEventListener('blur', function() {
            const errors = validateDeliveryLocation(this.value);
            displayFieldError('location', errors.length > 0 ? errors[0] : '');
        });
    }

    const amountField = document.getElementById('amountTsh');
    if (amountField) {
        amountField.addEventListener('blur', function() {
            const errors = validateAmount(this.value);
            displayFieldError('amount', errors.length > 0 ? errors[0] : '');
        });

        // Real-time quantity calculation
        amountField.addEventListener('input', function() {
            const amount = parseFloat(this.value) || 0;
            const quantityDisplay = document.getElementById('quantityDisplay');
            if (quantityDisplay) {
                quantityDisplay.textContent = '';
            }
        });
    }
}

// Initialize validation on page load
document.addEventListener('DOMContentLoaded', setupRealTimeValidation);

// Export functions for global use
window.validateForm = validateForm;
window.displayFieldError = displayFieldError;
window.clearFormErrors = clearFormErrors;
window.validateName = validateName;
window.validatePhoneNumber = validatePhoneNumber;
window.validateEmail = validateEmail;
window.validateDeliveryLocation = validateDeliveryLocation;
window.validateAmount = validateAmount;

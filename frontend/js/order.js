/**
 * Order Page Script
 * Handles order form submission and confirmation
 */

const API_BASE_URL = '../backend/api';

document.addEventListener('DOMContentLoaded', function() {
    const orderForm = document.getElementById('orderForm');

    if (orderForm) {
        orderForm.addEventListener('submit', handleOrderSubmit);
    }

    const confirmBtn = document.getElementById('confirmBtn');
    if (confirmBtn) {
        confirmBtn.addEventListener('click', submitOrder);
    }

    prefillAmountFromQuery();
});

/**
 * Prefill amount from query parameter if provided
 */
function prefillAmountFromQuery() {
    const params = new URLSearchParams(window.location.search);
    const amount = params.get('amount');
    const amountField = document.getElementById('amountTsh');

    if (amount && amountField && !isNaN(amount) && Number(amount) >= 500) {
        amountField.value = parseInt(amount, 10);
    }
}

/**
 * Handle order form submission
 */
function handleOrderSubmit(e) {
    e.preventDefault();

    // Clear previous errors
    clearFormErrors();

    // Collect form data
    const formData = {
        customer_name: document.getElementById('customerName').value,
        phone_number: document.getElementById('phoneNumber').value,
        email: document.getElementById('email').value || '',
        delivery_location: document.getElementById('deliveryLocation').value,
        amount_tsh: document.getElementById('amountTsh').value,
        order_note: document.getElementById('orderNote').value
    };

    // Validate form
    const errors = validateForm(formData);
    if (errors) {
        Object.keys(errors).forEach(fieldName => {
            const fieldId = fieldName.charAt(0).toUpperCase() + fieldName.slice(1);
            displayFieldError(fieldId, errors[fieldName][0]);
        });
        showToast('Please fix all errors before proceeding', 'error');
        return;
    }

    // Store form data for confirmation
    window.pendingOrderData = formData;

    // Show confirmation modal
    showConfirmationModal(formData);
}

/**
 * Show confirmation modal
 */
function showConfirmationModal(formData) {
    const amount = parseFloat(formData.amount_tsh);

    document.getElementById('summaryName').textContent = formData.customer_name;
    document.getElementById('summaryPhone').textContent = formData.phone_number;
    document.getElementById('summaryEmail').textContent = formData.email || 'Not provided';
    document.getElementById('summaryLocation').textContent = formData.delivery_location;
    document.getElementById('summaryAmount').textContent = amount.toFixed(2);
    document.getElementById('summaryNote').textContent = formData.order_note || 'None';

    const confirmationModal = new bootstrap.Modal(document.getElementById('confirmationModal'));
    confirmationModal.show();
}

/**
 * Submit order to backend
 */
async function submitOrder() {
    const confirmationModal = bootstrap.Modal.getInstance(document.getElementById('confirmationModal'));
    confirmationModal.hide();

    // Show loading state
    const confirmBtn = document.getElementById('confirmBtn');
    const originalBtnText = confirmBtn.innerHTML;
    confirmBtn.disabled = true;
    confirmBtn.innerHTML = '<i class="fas fa-spinner fa-spin me-2"></i> Submitting...';

    try {
        const response = await fetch(API_BASE_URL + '/submit_order.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(window.pendingOrderData)
        });

        const data = await response.json();

        if (data.success) {
            showSuccessModal(data.order_id);
            document.getElementById('orderForm').reset();
            document.getElementById('quantityDisplay').textContent = '-';
        } else {
            showToast('Error: ' + (data.error || 'Failed to submit order'), 'error');
            confirmBtn.disabled = false;
            confirmBtn.innerHTML = originalBtnText;
        }
    } catch (error) {
        console.error('Error:', error);
        showToast('Network error: ' + error.message, 'error');
        confirmBtn.disabled = false;
        confirmBtn.innerHTML = originalBtnText;
    }
}

/**
 * Show success modal
 */
function showSuccessModal(orderId) {
    document.getElementById('orderId').textContent = '#' + orderId;
    const successModal = new bootstrap.Modal(document.getElementById('successModal'));
    successModal.show();
}

/**
 * Show toast notification
 */
function showToast(message, type = 'info') {
    const toastContainer = document.getElementById('toastContainer');
    if (!toastContainer) return;

    const toast = document.createElement('div');
    toast.className = 'toast toast-animate';
    toast.setAttribute('role', 'alert');
    toast.setAttribute('aria-live', 'assertive');

    const bgClass = type === 'success' ? 'bg-success' : 
                    type === 'error' ? 'bg-danger' : 
                    type === 'warning' ? 'bg-warning' : 'bg-info';

    const textColor = type === 'warning' ? 'text-dark' : 'text-white';
    const icon = type === 'success' ? 'fa-check-circle' : 
                 type === 'error' ? 'fa-exclamation-circle' : 
                 type === 'warning' ? 'fa-exclamation-triangle' : 'fa-info-circle';

    toast.innerHTML = `
        <div class="toast-header ${bgClass} ${textColor}">
            <i class="fas ${icon} me-2"></i>
            <strong class="me-auto">${type.charAt(0).toUpperCase() + type.slice(1)}</strong>
            <button type="button" class="btn-close btn-close-white" data-bs-dismiss="toast"></button>
        </div>
        <div class="toast-body">
            ${message}
        </div>
    `;

    toastContainer.appendChild(toast);
    const bsToast = new bootstrap.Toast(toast);
    bsToast.show();

    setTimeout(() => {
        toast.remove();
    }, 5000);
}

// Auto-update quantity on page load
window.addEventListener('load', updateQuantityDisplay);

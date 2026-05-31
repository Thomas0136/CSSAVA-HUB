/**
 * Admin Dashboard JavaScript
 */

const API_BASE_URL = '../api';
let allOrders = [];

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
    checkAdminAuth();
    loadDashboard();
});

/**
 * Check if admin is authenticated
 */
async function checkAdminAuth() {
    try {
        const response = await fetch(API_BASE_URL + '/auth.php?action=check');
        
        if (!response.ok) {
            console.error('Auth check failed with status:', response.status);
            window.location.href = 'login.html';
            return;
        }
        
        const data = await response.json();

        if (!data.success || !data.loggedIn) {
            console.log('User not logged in, redirecting to login');
            window.location.href = 'login.html';
            return;
        }

        // Set admin username
        const usernameEl = document.getElementById('adminUsername');
        if (usernameEl) {
            usernameEl.textContent = data.username || 'Admin';
        }
    } catch (error) {
        console.error('Auth check error:', error);
        // Don't redirect on network error, just log it
        console.log('Continuing despite auth check error');
    }
}

/**
 * Load dashboard statistics
 */
async function loadDashboard() {
    try {
        const response = await fetch(API_BASE_URL + '/admin_api.php?action=get_stats');
        const data = await response.json();

        if (data.success) {
            const stats = data.stats;
            document.getElementById('totalOrders').textContent = stats.total_orders;
            document.getElementById('pendingOrders').textContent = stats.pending_orders;
            document.getElementById('confirmedOrders').textContent = stats.confirmed_orders;
            document.getElementById('deliveredOrders').textContent = stats.delivered_orders;
            document.getElementById('totalRevenue').textContent = formatCurrency(stats.total_revenue);
            updateAdminNotification(stats.pending_orders);
        }

        // Load orders
        loadOrders();
    } catch (error) {
        console.error('Error loading dashboard:', error);
        showToast('Error loading dashboard', 'error');
    }
}

/**
 * Load orders
 */
async function loadOrders() {
    try {
        const response = await fetch(API_BASE_URL + '/admin_api.php?action=get_orders');
        const data = await response.json();

        if (data.success) {
            allOrders = data.data;
            displayOrders(allOrders);
        }
    } catch (error) {
        console.error('Error loading orders:', error);
        showToast('Error loading orders', 'error');
    }
}

/**
 * Display orders in table
 */
function displayOrders(orders) {
    const container = document.getElementById('ordersTableContainer');

    if (orders.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-inbox"></i>
                <h5>No Orders Found</h5>
                <p>There are no orders yet. Check back later!</p>
            </div>
        `;
        return;
    }

    let html = `
        <table class="table table-hover">
            <thead>
                <tr>
                    <th>#ID</th>
                    <th>Customer</th>
                    <th>Phone</th>
                    <th>Student ID</th>
                    <th>Location</th>
                    <th>Amount (TSH)</th>
                    <th>Quantity (kg)</th>
                    <th>Status</th>
                    <th>Date</th>
                    <th>Actions</th>
                </tr>
            </thead>
            <tbody>
    `;

    orders.forEach(order => {
        const statusClass = `status-${order.order_status.toLowerCase()}`;
        const createdDate = new Date(order.created_at).toLocaleDateString();
        
        // Generate action buttons based on status
        let actionButtons = `
            <div class="action-buttons">
        `;
        
        // Add Confirm button for Pending orders
        if (order.order_status === 'Pending') {
            actionButtons += `
                <button class="btn btn-success btn-sm" onclick="confirmOrderDirectly(${order.id})" title="Confirm order and send invoice">
                    <i class="fas fa-check"></i> Confirm
                </button>
            `;
        }
        
        // Edit button
        actionButtons += `
            <button class="btn btn-info btn-sm" onclick="openEditModal(${order.id}, '${order.order_status}')" title="Edit order details">
                <i class="fas fa-edit"></i>
            </button>
        `;
        
        // Delete button
        actionButtons += `
            <button class="btn btn-danger btn-sm" onclick="deleteOrder(${order.id})" title="Delete order">
                <i class="fas fa-trash"></i>
            </button>
            </div>
        `;
        
        html += `
            <tr>
                <td><strong>#${order.id}</strong></td>
                <td>${escapeHtml(order.customer_name)}</td>
                <td>${escapeHtml(order.phone_number)}</td>
                <td>${escapeHtml(order.student_id)}</td>
                <td><small>${escapeHtml(order.delivery_location)}</small></td>
                <td>${formatCurrency(order.amount_tsh)}</td>
                <td>${order.cassava_quantity}</td>
                <td><span class="status-badge ${statusClass}">${order.order_status}</span></td>
                <td><small>${createdDate}</small></td>
                <td>${actionButtons}</td>
            </tr>
        `;
    });

    html += `
            </tbody>
        </table>
    `;

    container.innerHTML = html;
}

/**
 * Filter orders by search and status
 */
function filterOrders() {
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();
    const statusFilter = document.getElementById('statusFilter').value;

    const filtered = allOrders.filter(order => {
        const matchesSearch = !searchTerm || 
            order.customer_name.toLowerCase().includes(searchTerm) ||
            order.phone_number.includes(searchTerm);
        
        const matchesStatus = !statusFilter || order.order_status === statusFilter;

        return matchesSearch && matchesStatus;
    });

    displayOrders(filtered);
}

/**
 * Open edit order modal
 */
function openEditModal(orderId, currentStatus) {
    document.getElementById('editOrderId').value = orderId;
    document.getElementById('statusSelect').value = currentStatus;

    const modal = new bootstrap.Modal(document.getElementById('editOrderModal'));
    modal.show();
}

/**
 * Confirm order directly (without modal) and send invoice
 */
async function confirmOrderDirectly(orderId) {
    try {
        const response = await fetch(API_BASE_URL + '/admin_api.php?action=update_status', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                order_id: orderId,
                status: 'Confirmed'
            })
        });

        const data = await response.json();

        if (data.success) {
            let message = '✓ Order Confirmed!';
            
            // Add email notification to message
            if (data.email_sent === true) {
                message += ' | 📧 Invoice sent to customer email';
            } else if (data.email_sent === false) {
                message += ' | ⚠ Could not send invoice (no email address)';
            }
            
            showToast(message, 'success');
            loadDashboard();
        } else {
            showToast('Error confirming order', 'error');
        }
    } catch (error) {
        console.error('Error:', error);
        showToast('Network error', 'error');
    }
}

/**
 * Update order status
 */
async function updateOrderStatus() {
    const orderId = document.getElementById('editOrderId').value;
    const newStatus = document.getElementById('statusSelect').value;

    try {
        const response = await fetch(API_BASE_URL + '/admin_api.php?action=update_status', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                order_id: orderId,
                status: newStatus
            })
        });

        const data = await response.json();

        if (data.success) {
            let message = 'Order status updated successfully';
            
            // Add email notification to message
            if (data.email_sent === true) {
                message += ' | ✓ Invoice sent to customer email';
            } else if (data.email_sent === false && newStatus === 'Confirmed') {
                message += ' | ⚠ Warning: Could not send invoice email';
            }
            
            showToast(message, 'success');
            bootstrap.Modal.getInstance(document.getElementById('editOrderModal')).hide();
            loadDashboard();
        } else {
            showToast('Error updating order', 'error');
        }
    } catch (error) {
        console.error('Error:', error);
        showToast('Network error', 'error');
    }
}

/**
 * Delete order
 */
async function deleteOrder(orderId) {
    if (!confirm('Are you sure you want to delete this order?')) {
        return;
    }

    try {
        const response = await fetch(API_BASE_URL + '/admin_api.php?action=delete_order', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                order_id: orderId
            })
        });

        const data = await response.json();

        if (data.success) {
            showToast('Order deleted successfully', 'success');
            loadDashboard();
        } else {
            showToast('Error deleting order', 'error');
        }
    } catch (error) {
        console.error('Error:', error);
        showToast('Network error', 'error');
    }
}

/**
 * Export orders to CSV
 */
async function exportOrders() {
    try {
        const link = document.createElement('a');
        link.href = API_BASE_URL + '/admin_api.php?action=export_orders';
        link.download = 'orders_' + new Date().toISOString().split('T')[0] + '.csv';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        showToast('Orders exported successfully', 'success');
    } catch (error) {
        console.error('Error:', error);
        showToast('Error exporting orders', 'error');
    }
}

/**
 * Update admin notification alert
 */
function updateAdminNotification(pendingCount) {
    const notification = document.getElementById('adminNotification');
    if (!notification) return;

    if (pendingCount > 0) {
        notification.classList.remove('d-none', 'alert-success');
        notification.classList.add('alert-warning');
        notification.innerHTML = `
            <i class="fas fa-bell me-2"></i>
            You have <strong>${pendingCount}</strong> pending order${pendingCount === 1 ? '' : 's'} waiting for review.
        `;
    } else {
        notification.classList.add('d-none');
        notification.innerHTML = '';
    }
}

/**
 * Handle logout
 */
async function handleLogout() {
    try {
        await fetch(API_BASE_URL + '/auth.php?action=logout', {
            method: 'POST'
        });
        localStorage.removeItem('admin_username');
        window.location.href = 'login.html';
    } catch (error) {
        console.error('Error:', error);
    }
}

/**
 * Show toast notification
 */
function showToast(message, type = 'info') {
    const toastContainer = document.getElementById('toastContainer');
    if (!toastContainer) {
        const container = document.createElement('div');
        container.id = 'toastContainer';
        container.className = 'toast-container position-fixed bottom-0 end-0 p-3';
        document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.setAttribute('role', 'alert');

    const bgClass = type === 'success' ? 'bg-success' : 
                    type === 'error' ? 'bg-danger' : 
                    type === 'warning' ? 'bg-warning' : 'bg-info';

    const textColor = type === 'warning' ? 'text-dark' : 'text-white';

    toast.innerHTML = `
        <div class="toast-header ${bgClass} ${textColor}">
            <strong class="me-auto">${type.toUpperCase()}</strong>
            <button type="button" class="btn-close btn-close-white" data-bs-dismiss="toast"></button>
        </div>
        <div class="toast-body">
            ${message}
        </div>
    `;

    document.getElementById('toastContainer').appendChild(toast);
    const bsToast = new bootstrap.Toast(toast);
    bsToast.show();

    setTimeout(() => toast.remove(), 5000);
}

/**
 * Format currency
 */
function formatCurrency(value) {
    if (!value) return '0 TSH';
    return new Intl.NumberFormat('en-US', {
        style: 'decimal',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0
    }).format(value) + ' TSH';
}

/**
 * Escape HTML to prevent XSS
 */
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Sidebar toggle for mobile
function toggleSidebar() {
    const sidebar = document.querySelector('.sidebar');
    sidebar.classList.toggle('active');
}

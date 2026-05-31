<?php
/**
 * Session Management
 * Secure session handling for admin authentication
 */

// Configure session settings BEFORE starting
ini_set('session.use_strict_mode', 1);
ini_set('session.cookie_lifetime', 86400); // 24 hours
ini_set('session.gc_maxlifetime', 86400);

// Start session with secure settings
if (session_status() === PHP_SESSION_NONE) {
    session_start([
        'cookie_lifetime' => 86400,
        'cookie_path' => '/',
        'cookie_secure' => false, // Set to true in production with HTTPS
        'cookie_httponly' => true,
        'cookie_samesite' => 'Strict'
    ]);
}

// Regenerate session ID on first login (done in auth.php login action)
// Don't regenerate on every page load to avoid session loss

// Check session timeout (24 hours)
$timeout = 86400;
if (isset($_SESSION['last_activity']) && (time() - $_SESSION['last_activity']) > $timeout) {
    session_unset();
    session_destroy();
    session_start(); // Start new session
    $_SESSION['expired'] = true;
}

// Update last activity
if (isset($_SESSION['admin_id'])) {
    $_SESSION['last_activity'] = time();
}

// Check if user is logged in
function isAdminLoggedIn() {
    return isset($_SESSION['admin_id']) && isset($_SESSION['admin_username']);
}

// Require admin login
function requireAdminLogin() {
    if (!isAdminLoggedIn()) {
        header('Location: /backend/admin/login.php');
        exit();
    }
}

?>

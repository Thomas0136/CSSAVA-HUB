<?php
/**
 * Session Debug Endpoint
 * Use this to verify session state
 */

header('Content-Type: application/json');

session_start([
    'cookie_httponly' => true,
    'cookie_samesite' => 'Strict'
]);

// Return current session state
http_response_code(200);
echo json_encode([
    'success' => true,
    'session_id' => session_id(),
    'session_data' => [
        'admin_id' => $_SESSION['admin_id'] ?? null,
        'admin_username' => $_SESSION['admin_username'] ?? null,
        'login_time' => $_SESSION['login_time'] ?? null,
        'initiated' => $_SESSION['initiated'] ?? null
    ],
    'timestamp' => date('Y-m-d H:i:s'),
    'php_version' => phpversion()
]);

?>

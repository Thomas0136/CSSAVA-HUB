<?php
/**
 * Database Connection Configuration
 * Production-ready database connection with error handling
 */

// Ensure no output before JSON
ob_start();

// Database Configuration
define('DB_HOST', 'localhost');
define('DB_USER', 'root');
define('DB_PASS', '');
define('DB_NAME', 'cassava_db');

// Security
define('SALT', 'cassava_secure_salt_2024');

// Create connection
$conn = null;
$connectionError = null;

try {
    $conn = new mysqli(DB_HOST, DB_USER, DB_PASS, DB_NAME);
    
    // Check connection
    if ($conn->connect_error) {
        $connectionError = "Database connection failed: " . $conn->connect_error;
        throw new Exception($connectionError);
    }
    
    // Set charset
    $conn->set_charset("utf8mb4");
    
} catch(Exception $e) {
    $connectionError = $e->getMessage();
    // Don't die here - let the calling code handle it
}

// Sanitize input function
function sanitize($data) {
    global $conn;
    if (!$conn) return trim($data);
    return $conn->real_escape_string(trim($data));
}

// Validate email
function validateEmail($email) {
    return filter_var($email, FILTER_VALIDATE_EMAIL) !== false;
}

// Validate phone number
function validatePhone($phone) {
    $phone = preg_replace('/[^0-9]/', '', $phone);
    return strlen($phone) >= 9 && strlen($phone) <= 13;
}

// Check database connection status
function checkDatabaseConnection() {
    global $conn, $connectionError;
    if (!$conn && $connectionError) {
        http_response_code(500);
        header('Content-Type: application/json');
        die(json_encode(['success' => false, 'error' => $connectionError]));
    }
}

?>

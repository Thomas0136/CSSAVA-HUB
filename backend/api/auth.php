<?php
/**
 * Admin Authentication
 * Handles login, logout, and session management
 */

// Set JSON header FIRST before anything else
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

// Turn off error display and log instead
ini_set('display_errors', 0);
error_reporting(E_ALL);

// Start session AFTER headers
session_start([
    'cookie_httponly' => true,
    'cookie_samesite' => 'Strict'
]);

require_once '../config/db.php';

// Check database connection
checkDatabaseConnection();

// Error handler - catch all errors and return JSON
set_error_handler(function($errno, $errstr, $errfile, $errline) {
    http_response_code(500);
    echo json_encode(['success' => false, 'error' => 'Server error: ' . $errstr]);
    exit();
});

// Exception handler
set_exception_handler(function($exception) {
    http_response_code(500);
    echo json_encode(['success' => false, 'error' => 'Error: ' . $exception->getMessage()]);
    exit();
});

$action = $_GET['action'] ?? '';

if ($action === 'login' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    try {
        $input = file_get_contents("php://input");
        $data = json_decode($input, true);
        
        if (!$data) {
            http_response_code(400);
            echo json_encode(['success' => false, 'error' => 'Invalid JSON input']);
            exit();
        }
        
        $username = isset($data['username']) ? sanitize($data['username']) : '';
        $password = $data['password'] ?? '';
        
        if (empty($username) || empty($password)) {
            http_response_code(400);
            echo json_encode(['success' => false, 'error' => 'Username and password required']);
            exit();
        }
        
        // Query admin user
        $sql = "SELECT id, username, password FROM admin_users WHERE username = ?";
        $stmt = $conn->prepare($sql);
        
        if (!$stmt) {
            throw new Exception("Database error: " . $conn->error);
        }
        
        $stmt->bind_param('s', $username);
        
        if (!$stmt->execute()) {
            throw new Exception("Query error: " . $stmt->error);
        }
        
        $result = $stmt->get_result();
        
        if ($result->num_rows === 0) {
            http_response_code(401);
            echo json_encode(['success' => false, 'error' => 'Invalid username or password']);
            exit();
        }
        
        $admin = $result->fetch_assoc();
        
        // Verify password - handle both hashed and plain passwords for testing
        $passwordMatch = false;
        
        // Check if stored password is hashed (starts with $2y$)
        if (substr($admin['password'], 0, 4) === '$2y$') {
            $passwordMatch = password_verify($password, $admin['password']);
        } else {
            // Fallback for plain text passwords (for development only)
            $passwordMatch = ($password === $admin['password']);
        }
        
        if (!$passwordMatch) {
            http_response_code(401);
            echo json_encode(['success' => false, 'error' => 'Invalid username or password']);
            exit();
        }
        
        // Set session variables
        $_SESSION['admin_id'] = $admin['id'];
        $_SESSION['admin_username'] = $admin['username'];
        $_SESSION['login_time'] = time();
        $_SESSION['initiated'] = true;
        
        http_response_code(200);
        echo json_encode([
            'success' => true,
            'message' => 'Login successful',
            'admin' => $admin['username']
        ]);
        
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(['success' => false, 'error' => 'Login error: ' . $e->getMessage()]);
    }
    
} else if ($action === 'register' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    try {
        $input = file_get_contents("php://input");
        $data = json_decode($input, true);

        if (!$data) {
            http_response_code(400);
            echo json_encode(['success' => false, 'error' => 'Invalid JSON input']);
            exit();
        }

        $username = isset($data['username']) ? sanitize($data['username']) : '';
        $password = $data['password'] ?? '';
        $confirm_password = $data['confirm_password'] ?? '';
        $email = isset($data['email']) ? sanitize($data['email']) : '';
        $full_name = isset($data['full_name']) ? sanitize($data['full_name']) : '';
        $phone = isset($data['phone']) ? sanitize($data['phone']) : '';

        $errors = [];

        if (empty($username) || strlen($username) < 4) {
            $errors[] = 'Username must be at least 4 characters';
        }

        if (empty($password) || strlen($password) < 6) {
            $errors[] = 'Password must be at least 6 characters';
        }

        if ($password !== $confirm_password) {
            $errors[] = 'Passwords do not match';
        }

        if (!empty($email) && !validateEmail($email)) {
            $errors[] = 'Invalid email address';
        }

        if (!empty($phone) && !validatePhone($phone)) {
            $errors[] = 'Invalid phone number';
        }

        if (!empty($errors)) {
            http_response_code(400);
            echo json_encode(['success' => false, 'errors' => $errors]);
            exit();
        }

        $stmt = $conn->prepare("SELECT id FROM admin_users WHERE username = ? LIMIT 1");
        if (!$stmt) {
            throw new Exception("Database error: " . $conn->error);
        }
        $stmt->bind_param('s', $username);
        $stmt->execute();
        $stmt->store_result();
        if ($stmt->num_rows > 0) {
            http_response_code(409);
            echo json_encode(['success' => false, 'error' => 'Username already exists']);
            exit();
        }
        $stmt->close();

        $hashedPassword = password_hash($password, PASSWORD_BCRYPT);

        $sql = "INSERT INTO admin_users (username, full_name, password, email, phone, role) VALUES (?, ?, ?, ?, ?, 'Admin')";
        $stmt = $conn->prepare($sql);
        if (!$stmt) {
            throw new Exception("Prepare failed: " . $conn->error);
        }
        $stmt->bind_param('sssss', $username, $full_name, $hashedPassword, $email, $phone);

        if (!$stmt->execute()) {
            throw new Exception('Execute failed: ' . $stmt->error);
        }

        http_response_code(201);
        echo json_encode([
            'success' => true,
            'message' => 'Registration successful! Your account has been created.',
            'instructions' => 'You can now login with your username and password',
            'canLogin' => true,
            'redirectUrl' => 'login.html'
        ]);
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(['success' => false, 'error' => 'Registration error: ' . $e->getMessage()]);
    }

} else if ($action === 'logout') {
    session_unset();
    session_destroy();
    http_response_code(200);
    echo json_encode(['success' => true, 'message' => 'Logged out successfully']);
    
} else if ($action === 'check' && $_SERVER['REQUEST_METHOD'] === 'GET') {
    if (isset($_SESSION['admin_username']) && isset($_SESSION['admin_id'])) {
        http_response_code(200);
        echo json_encode([
            'success' => true,
            'loggedIn' => true,
            'username' => $_SESSION['admin_username'],
            'admin_id' => $_SESSION['admin_id']
        ]);
    } else {
        http_response_code(200);
        echo json_encode([
            'success' => true,
            'loggedIn' => false,
            'username' => null
        ]);
    }
} else {
    http_response_code(405);
    echo json_encode(['success' => false, 'error' => 'Method not allowed']);
}

?>

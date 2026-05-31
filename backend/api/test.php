<?php
/**
 * Test API Endpoint
 * Use this to verify the API is working correctly
 */

header('Content-Type: application/json');

require_once '../config/db.php';

checkDatabaseConnection();

// Test database query
try {
    $sql = "SELECT COUNT(*) as admin_count FROM admin_users";
    $result = $conn->query($sql);
    
    if (!$result) {
        throw new Exception("Query error: " . $conn->error);
    }
    
    $row = $result->fetch_assoc();
    
    http_response_code(200);
    echo json_encode([
        'success' => true,
        'message' => 'API is working correctly',
        'database_status' => 'Connected',
        'admin_users_count' => $row['admin_count'],
        'timestamp' => date('Y-m-d H:i:s')
    ]);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'error' => $e->getMessage()
    ]);
}

?>

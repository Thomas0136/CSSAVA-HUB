<?php
/**
 * Get Orders API
 * Fetch all orders for viewing
 */

header('Content-Type: application/json');

require_once '../config/db.php';

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    try {
        $sql = "SELECT id, customer_name, phone_number, delivery_location, 
                amount_tsh, cassava_quantity, order_note, order_status, created_at 
                FROM orders 
                ORDER BY created_at DESC 
                LIMIT 100";
        
        $result = $conn->query($sql);
        
        if (!$result) {
            throw new Exception('Query failed: ' . $conn->error);
        }
        
        $orders = [];
        while ($row = $result->fetch_assoc()) {
            $orders[] = $row;
        }
        
        echo json_encode([
            'success' => true,
            'count' => count($orders),
            'data' => $orders
        ]);
        
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode([
            'success' => false,
            'error' => $e->getMessage()
        ]);
    }
} else {
    http_response_code(405);
    echo json_encode(['success' => false, 'error' => 'Method not allowed']);
}

?>

<?php
/**
 * Order API - Handle customer orders
 * Endpoints: POST /api/submit_order.php
 */

header('Content-Type: application/json');

require_once '../config/db.php';

// Handle POST request
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    try {
        // Get JSON input
        $data = json_decode(file_get_contents("php://input"), true);
        
        // Validate required fields
        $errors = [];
        
        if (empty($data['customer_name']) || strlen($data['customer_name']) < 2) {
            $errors[] = 'Full name is required (minimum 2 characters)';
        }
        
        if (empty($data['phone_number']) || !validatePhone($data['phone_number'])) {
            $errors[] = 'Valid phone number is required';
        }
        
        if (!empty($data['email']) && !validateEmail($data['email'])) {
            $errors[] = 'Invalid email address';
        }
        
        if (empty($data['delivery_location']) || strlen($data['delivery_location']) < 3) {
            $errors[] = 'Delivery location is required';
        }
        
        $amount = floatval($data['amount_tsh'] ?? 0);
        if ($amount < 500) {
            $errors[] = 'Minimum order is 500 TSH';
        }
        
        if (!empty($errors)) {
            http_response_code(400);
            echo json_encode(['success' => false, 'errors' => $errors]);
            exit();
        }
        
        // Calculate cassava quantity (assuming 1 kg per 100 TSH)
        $cassava_quantity = round($amount / 100, 2);
        
        // Sanitize inputs
        $customer_name = sanitize($data['customer_name']);
        $phone_number = sanitize($data['phone_number']);
        $email = sanitize($data['email'] ?? '');
        $delivery_location = sanitize($data['delivery_location']);
        $order_note = sanitize($data['order_note'] ?? '');
        
        // Insert order into database
        $sql = "INSERT INTO orders (customer_name, phone_number, email, delivery_location, 
                amount_tsh, cassava_quantity, order_note, order_status) 
                VALUES (?, ?, ?, ?, ?, ?, ?, 'Pending')";
        
        $stmt = $conn->prepare($sql);
        
        if (!$stmt) {
            throw new Exception('Prepare failed: ' . $conn->error);
        }
        
        $stmt->bind_param(
            'ssssdds',
            $customer_name,
            $phone_number,
            $email,
            $delivery_location,
            $amount,
            $cassava_quantity,
            $order_note
        );
        
        if (!$stmt->execute()) {
            throw new Exception('Execute failed: ' . $stmt->error);
        }
        
        $order_id = $stmt->insert_id;
        $stmt->close();
        
        // Return success response
        http_response_code(201);
        echo json_encode([
            'success' => true,
            'message' => 'Order submitted successfully',
            'order_id' => $order_id,
            'data' => [
                'customer_name' => $customer_name,
                'phone_number' => $phone_number,
                'amount_tsh' => $amount,
                'cassava_quantity' => $cassava_quantity
            ]
        ]);
        
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode([
            'success' => false,
            'error' => 'An error occurred: ' . $e->getMessage()
        ]);
    }
} else {
    http_response_code(405);
    echo json_encode(['success' => false, 'error' => 'Method not allowed']);
}

?>

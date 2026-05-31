<?php
/**
 * Admin Dashboard API
 * Handles order management operations
 */

header('Content-Type: application/json');

require_once '../config/db.php';
require_once '../config/session.php';
require_once '../config/mailer.php';

// Check admin authentication
requireAdminLogin();

$action = $_GET['action'] ?? '';

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    
    if ($action === 'get_stats') {
        try {
            $total = $conn->query("SELECT COUNT(*) as count FROM orders")->fetch_assoc()['count'];
            $pending = $conn->query("SELECT COUNT(*) as count FROM orders WHERE order_status = 'Pending'")->fetch_assoc()['count'];
            $confirmed = $conn->query("SELECT COUNT(*) as count FROM orders WHERE order_status = 'Confirmed'")->fetch_assoc()['count'];
            $delivered = $conn->query("SELECT COUNT(*) as count FROM orders WHERE order_status = 'Delivered'")->fetch_assoc()['count'];
            
            $revenue = $conn->query("SELECT SUM(amount_tsh) as total FROM orders WHERE order_status = 'Delivered'")->fetch_assoc()['total'] ?? 0;
            
            echo json_encode([
                'success' => true,
                'stats' => [
                    'total_orders' => $total,
                    'pending_orders' => $pending,
                    'confirmed_orders' => $confirmed,
                    'delivered_orders' => $delivered,
                    'total_revenue' => $revenue
                ]
            ]);
        } catch (Exception $e) {
            http_response_code(500);
            echo json_encode(['success' => false, 'error' => $e->getMessage()]);
        }
    }
    
    else if ($action === 'get_orders') {
        try {
            $search = sanitize($_GET['search'] ?? '');
            $status = sanitize($_GET['status'] ?? '');
            
            $sql = "SELECT * FROM orders WHERE 1=1";
            
            if (!empty($search)) {
                $sql .= " AND (customer_name LIKE '%$search%' OR phone_number LIKE '%$search%' OR delivery_location LIKE '%$search%')";
            }
            
            if (!empty($status)) {
                $sql .= " AND order_status = '$status'";
            }
            
            $sql .= " ORDER BY created_at DESC";
            
            $result = $conn->query($sql);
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
            echo json_encode(['success' => false, 'error' => $e->getMessage()]);
        }
    }
    
} else if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    
    if ($action === 'update_status') {
        try {
            $data = json_decode(file_get_contents("php://input"), true);
            $order_id = intval($data['order_id']);
            $status = sanitize($data['status']);
            
            if (!in_array($status, ['Pending', 'Confirmed', 'Delivered'])) {
                http_response_code(400);
                echo json_encode(['success' => false, 'error' => 'Invalid status']);
                exit();
            }
            
            // Get current order before updating
            $orderQuery = "SELECT * FROM orders WHERE id = ?";
            $orderStmt = $conn->prepare($orderQuery);
            $orderStmt->bind_param('i', $order_id);
            $orderStmt->execute();
            $orderResult = $orderStmt->get_result();
            $order = $orderResult->fetch_assoc();
            $orderStmt->close();
            
            if (!$order) {
                http_response_code(404);
                echo json_encode(['success' => false, 'error' => 'Order not found']);
                exit();
            }
            
            // Update order status
            $sql = "UPDATE orders SET order_status = ? WHERE id = ?";
            $stmt = $conn->prepare($sql);
            $stmt->bind_param('si', $status, $order_id);
            
            if (!$stmt->execute()) {
                throw new Exception('Update failed: ' . $stmt->error);
            }
            $stmt->close();
            
            // Send invoice email if status changed to "Confirmed"
            $emailResult = null;
            if ($status === 'Confirmed' && !empty($order['email'])) {
                $emailResult = sendInvoiceEmail($order);
            }
            
            $response = [
                'success' => true,
                'message' => 'Order status updated'
            ];
            
            // Add email status to response if email was sent
            if ($emailResult) {
                $response['email_sent'] = $emailResult['success'];
                $response['email_message'] = $emailResult['message'];
            }
            
            echo json_encode($response);
        } catch (Exception $e) {
            http_response_code(500);
            echo json_encode(['success' => false, 'error' => $e->getMessage()]);
        }
    }
    
    else if ($action === 'delete_order') {
        try {
            $data = json_decode(file_get_contents("php://input"), true);
            $order_id = intval($data['order_id']);
            
            $sql = "DELETE FROM orders WHERE id = ?";
            $stmt = $conn->prepare($sql);
            $stmt->bind_param('i', $order_id);
            
            if ($stmt->execute()) {
                echo json_encode(['success' => true, 'message' => 'Order deleted']);
            } else {
                throw new Exception('Delete failed: ' . $stmt->error);
            }
        } catch (Exception $e) {
            http_response_code(500);
            echo json_encode(['success' => false, 'error' => $e->getMessage()]);
        }
    }
    
    else if ($action === 'export_orders') {
        try {
            $result = $conn->query("SELECT * FROM orders ORDER BY created_at DESC");
            $orders = [];
            while ($row = $result->fetch_assoc()) {
                $orders[] = $row;
            }
            
            header('Content-Type: text/csv');
            header('Content-Disposition: attachment; filename="orders_' . date('Y-m-d') . '.csv"');
            
            $file = fopen('php://output', 'w');
            fputcsv($file, ['ID', 'Customer Name', 'Phone', 'Student ID', 'Location', 'Amount (TSH)', 'Cassava (kg)', 'Status', 'Date']);
            
            foreach ($orders as $order) {
                fputcsv($file, [
                    $order['id'],
                    $order['customer_name'],
                    $order['phone_number'],
                    $order['student_id'],
                    $order['delivery_location'],
                    $order['amount_tsh'],
                    $order['cassava_quantity'],
                    $order['order_status'],
                    $order['created_at']
                ]);
            }
            fclose($file);
            exit();
        } catch (Exception $e) {
            http_response_code(500);
            echo json_encode(['success' => false, 'error' => $e->getMessage()]);
        }
    }
} else {
    http_response_code(405);
    echo json_encode(['success' => false, 'error' => 'Method not allowed']);
}

?>

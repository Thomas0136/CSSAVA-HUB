<?php
/**
 * Email Configuration & Utilities
 * Handles email sending for orders
 */

// Email Configuration
define('COMPANY_NAME', 'Cassava Hub');
define('COMPANY_EMAIL', 'kisanga203@gmail.com');
define('COMPANY_PHONE', '+255 784 755 007');

/**
 * Send invoice email to customer
 */
function sendInvoiceEmail($order) {
    // Check if email exists
    if (empty($order['email'])) {
        return ['success' => false, 'message' => 'No email address on file'];
    }

    $to = $order['email'];
    $subject = "Invoice - Order #" . $order['id'] . " from " . COMPANY_NAME;
    
    // Generate invoice HTML
    $invoiceHTML = generateInvoiceHTML($order);
    
    // Prepare headers for HTML email
    $headers = "MIME-Version: 1.0\r\n";
    $headers .= "Content-type: text/html; charset=UTF-8\r\n";
    $headers .= "From: " . COMPANY_NAME . " <" . COMPANY_EMAIL . ">\r\n";
    $headers .= "Reply-To: " . COMPANY_EMAIL . "\r\n";
    
    // Send email
    $mailSent = mail($to, $subject, $invoiceHTML, $headers);
    
    if ($mailSent) {
        return ['success' => true, 'message' => 'Invoice sent to customer email'];
    } else {
        return ['success' => false, 'message' => 'Failed to send invoice email'];
    }
}

/**
 * Generate invoice HTML
 */
function generateInvoiceHTML($order) {
    $invoiceDate = date('M d, Y', strtotime($order['created_at']));
    $expectedDelivery = date('M d, Y', strtotime($order['created_at'] . ' + 3 days'));
    
    $html = <<<HTML
    <!DOCTYPE html>
    <html>
    <head>
        <meta charset="UTF-8">
        <style>
            body {
                font-family: Arial, sans-serif;
                line-height: 1.6;
                color: #333;
            }
            .invoice-container {
                max-width: 600px;
                margin: 0 auto;
                padding: 20px;
                background: #f9f9f9;
            }
            .header {
                background: linear-gradient(135deg, #e74c3c 0%, #1a1a1a 100%);
                color: white;
                padding: 30px;
                text-align: center;
                border-radius: 8px 8px 0 0;
            }
            .header h1 {
                margin: 0;
                font-size: 28px;
            }
            .header p {
                margin: 5px 0;
                font-size: 14px;
                opacity: 0.9;
            }
            .invoice-body {
                background: white;
                padding: 30px;
                border: 1px solid #ddd;
            }
            .invoice-details {
                display: grid;
                grid-template-columns: 1fr 1fr;
                gap: 20px;
                margin-bottom: 30px;
            }
            .detail-box h3 {
                margin-top: 0;
                color: #e74c3c;
                font-size: 12px;
                text-transform: uppercase;
                letter-spacing: 1px;
            }
            .detail-box p {
                margin: 5px 0;
                font-size: 14px;
            }
            .detail-label {
                font-weight: bold;
                color: #555;
            }
            table {
                width: 100%;
                border-collapse: collapse;
                margin-bottom: 20px;
            }
            table th {
                background: #f5f5f5;
                padding: 12px;
                text-align: left;
                font-weight: bold;
                color: #333;
                border-bottom: 2px solid #e74c3c;
            }
            table td {
                padding: 12px;
                border-bottom: 1px solid #eee;
            }
            table tr:hover {
                background: #f9f9f9;
            }
            .total-section {
                text-align: right;
                margin: 20px 0;
                padding-top: 20px;
                border-top: 2px solid #e74c3c;
            }
            .total-row {
                font-size: 18px;
                font-weight: bold;
                color: #e74c3c;
                margin: 10px 0;
            }
            .status-badge {
                display: inline-block;
                background: #27ae60;
                color: white;
                padding: 8px 16px;
                border-radius: 4px;
                font-weight: bold;
                font-size: 12px;
                margin: 10px 0;
            }
            .notes-section {
                background: #f0f0f0;
                padding: 15px;
                border-left: 4px solid #e74c3c;
                margin: 20px 0;
                border-radius: 4px;
            }
            .footer {
                background: #f5f5f5;
                padding: 20px;
                text-align: center;
                font-size: 12px;
                color: #666;
                border-top: 1px solid #ddd;
                border-radius: 0 0 8px 8px;
            }
            .footer p {
                margin: 5px 0;
            }
        </style>
    </head>
    <body>
        <div class="invoice-container">
            <div class="header">
                <h1>INVOICE</h1>
                <p>Order Confirmation & Receipt</p>
                <p style="margin-top: 15px; font-size: 16px;">Order ID: <strong>#$order[id]</strong></p>
            </div>
            
            <div class="invoice-body">
                <div class="invoice-details">
                    <div class="detail-box">
                        <h3>📋 Bill To</h3>
                        <p><span class="detail-label">Name:</span> $order[customer_name]</p>
                        <p><span class="detail-label">Phone:</span> $order[phone_number]</p>
                        <p><span class="detail-label">Email:</span> $order[email]</p>
                    </div>
                    
                    <div class="detail-box">
                        <h3>🚚 Delivery Details</h3>
                        <p><span class="detail-label">Location:</span> $order[delivery_location]</p>
                        <p><span class="detail-label">Order Date:</span> $invoiceDate</p>
                        <p><span class="detail-label">Expected Delivery:</span> $expectedDelivery</p>
                    </div>
                </div>
                
                <div class="status-badge">✓ CONFIRMED</div>
                
                <table>
                    <thead>
                        <tr>
                            <th>Description</th>
                            <th>Amount (TSH)</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td>Fresh Cassava</td>
                            <td>$order[amount_tsh]</td>
                        </tr>
                    </tbody>
                </table>
                
                <div class="total-section">
                    <div class="total-row">Total Amount: TSH $order[amount_tsh]</div>
                    <p style="font-size: 14px; color: #666; margin-top: 10px;">Payment Method: <strong>CASH ON DELIVERY</strong></p>
                </div>
                
HTML;
    
    // Add notes if present
    if (!empty($order['order_note'])) {
        $notes = htmlspecialchars($order['order_note']);
        $html .= <<<HTML
        <div class="notes-section">
            <strong>📝 Special Instructions:</strong>
            <p>$notes</p>
        </div>
HTML;
    }
    
    $html .= <<<HTML
                <div class="notes-section">
                    <strong>📌 Important Information:</strong>
                    <p>• Your order has been confirmed and is being prepared.</p>
                    <p>• We will contact you shortly to confirm the exact delivery time.</p>
                    <p>• Payment is due upon delivery (Cash Only).</p>
                    <p>• Please ensure you are available at the specified location during delivery.</p>
                </div>
            </div>
            
            <div class="footer">
                <p><strong>CASSAVA HUB</strong></p>
                <p>Fresh Cassava Delivery Service</p>
                <p>📞 Phone: COMPANY_PHONE | 📧 Email: COMPANY_EMAIL</p>
                <p style="margin-top: 15px; font-style: italic;">Thank you for your order! We appreciate your business.</p>
            </div>
        </div>
    </body>
    </html>
HTML;

    // Replace constants in HTML
    $html = str_replace('COMPANY_PHONE', COMPANY_PHONE, $html);
    $html = str_replace('COMPANY_EMAIL', COMPANY_EMAIL, $html);
    
    return $html;
}

?>

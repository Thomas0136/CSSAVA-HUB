<?php
/**
 * Cassava DB Setup Verification & Testing
 * Use this file to verify database connection and test the authentication system
 */

session_start();
header('Content-Type: text/html; charset=utf-8');

$results = [];
$errors = [];

// 1. Check database connection
try {
    require_once 'backend/config/db.php';
    $results[] = [
        'test' => 'Database Connection',
        'status' => 'PASS',
        'message' => 'Successfully connected to ' . DB_NAME . ' database'
    ];
} catch (Exception $e) {
    $errors[] = [
        'test' => 'Database Connection',
        'status' => 'FAIL',
        'message' => $e->getMessage()
    ];
}

// 2. Check if admin_users table exists
if (!isset($errors[0])) {
    $result = $conn->query("SHOW TABLES LIKE 'admin_users'");
    if ($result && $result->num_rows > 0) {
        $results[] = [
            'test' => 'Admin Users Table',
            'status' => 'PASS',
            'message' => 'Table exists and is accessible'
        ];
    } else {
        $errors[] = [
            'test' => 'Admin Users Table',
            'status' => 'FAIL',
            'message' => 'Table does not exist. Run database/cassava.sql'
        ];
    }
}

// 3. Check if default admin user exists
if (!isset($errors[0])) {
    $result = $conn->query("SELECT id, username FROM admin_users WHERE username = 'admin' LIMIT 1");
    if ($result && $result->num_rows > 0) {
        $admin = $result->fetch_assoc();
        $results[] = [
            'test' => 'Default Admin User',
            'status' => 'PASS',
            'message' => 'Default admin account exists (ID: ' . $admin['id'] . ')'
        ];
    } else {
        $errors[] = [
            'test' => 'Default Admin User',
            'status' => 'FAIL',
            'message' => 'Default admin not found. Import database/cassava.sql'
        ];
    }
}

// 4. Check if orders table exists
if (!isset($errors[0])) {
    $result = $conn->query("SHOW TABLES LIKE 'orders'");
    if ($result && $result->num_rows > 0) {
        $results[] = [
            'test' => 'Orders Table',
            'status' => 'PASS',
            'message' => 'Table exists and is accessible'
        ];
    } else {
        $errors[] = [
            'test' => 'Orders Table',
            'status' => 'FAIL',
            'message' => 'Table does not exist. Run database/cassava.sql'
        ];
    }
}

// 5. Check admin files existence
$files_to_check = [
    'backend/admin/login.html',
    'backend/admin/register.html',
    'backend/admin/dashboard.html',
    'backend/api/auth.php',
    'backend/config/db.php',
    'backend/config/session.php'
];

foreach ($files_to_check as $file) {
    if (file_exists($file)) {
        $results[] = [
            'test' => 'File: ' . $file,
            'status' => 'PASS',
            'message' => 'File exists'
        ];
    } else {
        $errors[] = [
            'test' => 'File: ' . $file,
            'status' => 'FAIL',
            'message' => 'File not found'
        ];
    }
}

// 6. Count total admin users
if (!isset($errors[0])) {
    $result = $conn->query("SELECT COUNT(*) as count FROM admin_users");
    if ($result) {
        $row = $result->fetch_assoc();
        $results[] = [
            'test' => 'Total Admin Users',
            'status' => 'INFO',
            'message' => 'Database contains ' . $row['count'] . ' admin account(s)'
        ];
    }
}

?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Cassava DB Setup Verification</title>
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
    <style>
        body {
            background: linear-gradient(135deg, #e74c3c 0%, #f39c12 50%, #1a1a1a 100%);
            min-height: 100vh;
            padding: 2rem 0;
        }
        .container {
            background: white;
            border-radius: 15px;
            padding: 2.5rem;
            box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
            margin-bottom: 2rem;
        }
        h1 {
            color: #1a1a1a;
            margin-bottom: 2rem;
            border-bottom: 3px solid #e74c3c;
            padding-bottom: 1rem;
        }
        h2 {
            color: #e74c3c;
            margin-top: 2rem;
            margin-bottom: 1rem;
        }
        .test-row {
            padding: 1rem;
            border-bottom: 1px solid #f0f0f0;
            display: flex;
            justify-content: space-between;
            align-items: center;
        }
        .test-row:last-child {
            border-bottom: none;
        }
        .test-name {
            font-weight: 600;
            flex: 1;
        }
        .test-status {
            display: flex;
            align-items: center;
            gap: 0.5rem;
            min-width: 150px;
        }
        .status-pass {
            background: #d4edda;
            color: #155724;
            padding: 0.5rem 1rem;
            border-radius: 8px;
            display: flex;
            align-items: center;
            gap: 0.5rem;
            font-weight: 600;
        }
        .status-fail {
            background: #f8d7da;
            color: #721c24;
            padding: 0.5rem 1rem;
            border-radius: 8px;
            display: flex;
            align-items: center;
            gap: 0.5rem;
            font-weight: 600;
        }
        .status-info {
            background: #d1ecf1;
            color: #0c5460;
            padding: 0.5rem 1rem;
            border-radius: 8px;
            display: flex;
            align-items: center;
            gap: 0.5rem;
            font-weight: 600;
        }
        .test-message {
            color: #666;
            font-size: 0.9rem;
            margin-top: 0.5rem;
        }
        .next-steps {
            background: #e7f3ff;
            border-left: 4px solid #3498db;
            padding: 1rem;
            border-radius: 8px;
            margin-top: 2rem;
        }
        .quick-links {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
            gap: 1rem;
            margin-top: 1.5rem;
        }
        .quick-link {
            background: linear-gradient(135deg, #e74c3c, #f39c12);
            color: white;
            padding: 1.5rem;
            border-radius: 10px;
            text-align: center;
            text-decoration: none;
            transition: all 0.3s ease;
        }
        .quick-link:hover {
            transform: translateY(-3px);
            box-shadow: 0 10px 25px rgba(0, 0, 0, 0.2);
            color: white;
        }
        .quick-link i {
            font-size: 2rem;
            margin-bottom: 0.5rem;
        }
    </style>
</head>
<body>
    <div class="container" style="max-width: 900px;">
        <h1><i class="fas fa-leaf me-2"></i>Cassava Hub Setup Verification</h1>

        <?php if (!empty($errors)): ?>
        <div class="alert alert-danger">
            <h4><i class="fas fa-exclamation-circle me-2"></i>Setup Issues Found</h4>
            <p>The following issues need to be resolved before the system will work properly:</p>
        </div>
        <?php endif; ?>

        <h2>System Status</h2>

        <?php if (!empty($errors)): ?>
            <?php foreach ($errors as $error): ?>
            <div class="test-row">
                <div class="test-name"><?php echo htmlspecialchars($error['test']); ?></div>
                <div class="test-status">
                    <div class="status-fail">
                        <i class="fas fa-times-circle"></i> <?php echo htmlspecialchars($error['status']); ?>
                    </div>
                </div>
                <div style="flex: 1; text-align: right;">
                    <div class="test-message"><?php echo htmlspecialchars($error['message']); ?></div>
                </div>
            </div>
            <?php endforeach; ?>
        <?php endif; ?>

        <?php foreach ($results as $result): ?>
        <div class="test-row">
            <div class="test-name"><?php echo htmlspecialchars($result['test']); ?></div>
            <div class="test-status">
                <div class="status-<?php echo strtolower($result['status']); ?>">
                    <i class="fas fa-<?php echo ($result['status'] === 'PASS' ? 'check-circle' : 'info-circle'); ?>"></i>
                    <?php echo htmlspecialchars($result['status']); ?>
                </div>
            </div>
            <div style="flex: 1; text-align: right;">
                <div class="test-message"><?php echo htmlspecialchars($result['message']); ?></div>
            </div>
        </div>
        <?php endforeach; ?>

        <?php if (empty($errors)): ?>
        <div class="alert alert-success" style="margin-top: 2rem;">
            <h4><i class="fas fa-check-circle me-2"></i>✅ All Systems Ready!</h4>
            <p>Your Cassava Hub admin panel is properly configured and ready to use.</p>
        </div>

        <h2>Quick Links</h2>
        <div class="quick-links">
            <a href="backend/admin/login.html" class="quick-link">
                <i class="fas fa-sign-in-alt"></i>
                <div>Admin Login</div>
            </a>
            <a href="backend/admin/register.html" class="quick-link">
                <i class="fas fa-user-plus"></i>
                <div>Create Admin</div>
            </a>
            <a href="backend/admin/dashboard.html" class="quick-link">
                <i class="fas fa-chart-line"></i>
                <div>Dashboard</div>
            </a>
            <a href="frontend/index.html" class="quick-link">
                <i class="fas fa-home"></i>
                <div>Customer Front</div>
            </a>
        </div>

        <div class="next-steps">
            <h5><i class="fas fa-arrow-right me-2"></i>Next Steps</h5>
            <ol>
                <li><strong>Login with default credentials:</strong>
                    <ul>
                        <li>Username: <code>admin</code></li>
                        <li>Password: <code>admin123</code></li>
                    </ul>
                </li>
                <li><strong>Change default password</strong> (recommended)</li>
                <li><strong>Create additional admin accounts</strong> as needed</li>
                <li><strong>Start managing orders</strong> from the dashboard</li>
            </ol>
        </div>

        <?php else: ?>
        <div class="next-steps">
            <h5><i class="fas fa-tools me-2"></i>Fix Required</h5>
            <p>Please resolve the errors above before using the system:</p>
            <ol>
                <li>Ensure MySQL is running</li>
                <li>Import the database schema: <code>database/cassava.sql</code></li>
                <li>Verify file permissions</li>
                <li>Check that all required files are present</li>
            </ol>
            <p style="margin-top: 1rem;">After making corrections, refresh this page to verify.</p>
        </div>
        <?php endif; ?>

        <div style="margin-top: 2rem; padding-top: 1rem; border-top: 1px solid #f0f0f0; font-size: 0.9rem; color: #666; text-align: center;">
            <i class="fas fa-info-circle me-1"></i>
            This verification page was generated at <?php echo date('Y-m-d H:i:s'); ?>
        </div>
    </div>
</body>
</html>

-- Cassava Ordering System Database Schema
-- Production-ready database for retail cassava orders

CREATE DATABASE IF NOT EXISTS cassava_db;
USE cassava_db;

-- Admin Users Table
CREATE TABLE admin_users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    username VARCHAR(50) UNIQUE NOT NULL,
    full_name VARCHAR(100) DEFAULT NULL,
    password VARCHAR(255) NOT NULL,
    email VARCHAR(100) DEFAULT NULL,
    phone VARCHAR(20) DEFAULT NULL,
    role ENUM('Admin', 'Super Admin') DEFAULT 'Admin',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Orders Table
CREATE TABLE orders (
    id INT PRIMARY KEY AUTO_INCREMENT,
    customer_name VARCHAR(100) NOT NULL,
    phone_number VARCHAR(20) DEFAULT NULL,
    student_id VARCHAR(50) DEFAULT NULL,
    delivery_location VARCHAR(255) NOT NULL,
    amount_tsh DECIMAL(10, 2) DEFAULT NULL,
    cassava_quantity DECIMAL(10, 2) DEFAULT NULL,
    order_note TEXT DEFAULT NULL,
    order_status ENUM('Pending', 'Confirmed', 'Delivered') DEFAULT 'Pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_phone (phone_number),
    INDEX idx_status (order_status),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Create default admin user (username: admin, password: admin123)
-- Password hash: $2y$10$YourHashedPasswordHere (use bcrypt in production)
INSERT INTO admin_users (username, full_name, password, email, phone, role) VALUES 
('admin', 'System Administrator', '$2y$10$O2YtHPnfKGPUeYtBPNbWBOKV8WKn6n9ND4yNxlpH3yX8nxQm.yVeO', 'admin@cassava.local', NULL, 'Admin');

-- Indexes already created inline in table definition for better performance

-- ============================================
-- CASSAVA DB - DATABASE UPDATE SCRIPT
-- Run this to update your existing database
-- ============================================

-- Add all missing columns to admin_users table
ALTER TABLE admin_users 
ADD COLUMN IF NOT EXISTS full_name VARCHAR(100) DEFAULT NULL;

ALTER TABLE admin_users 
ADD COLUMN IF NOT EXISTS phone VARCHAR(20) DEFAULT NULL;

ALTER TABLE admin_users 
ADD COLUMN IF NOT EXISTS role ENUM('Admin', 'Super Admin') DEFAULT 'Admin';

-- Modify existing columns to be flexible
ALTER TABLE admin_users 
MODIFY COLUMN email VARCHAR(100) DEFAULT NULL;

-- Add email column to orders table if it doesn't exist
ALTER TABLE orders 
ADD COLUMN IF NOT EXISTS email VARCHAR(100) DEFAULT NULL;

-- Make orders table fields more flexible to accept all input
ALTER TABLE orders 
MODIFY COLUMN phone_number VARCHAR(20) DEFAULT NULL;

ALTER TABLE orders 
MODIFY COLUMN student_id VARCHAR(50) DEFAULT NULL;

ALTER TABLE orders 
MODIFY COLUMN amount_tsh DECIMAL(10, 2) DEFAULT NULL;

ALTER TABLE orders 
MODIFY COLUMN cassava_quantity DECIMAL(10, 2) DEFAULT NULL;

ALTER TABLE orders 
MODIFY COLUMN order_note TEXT DEFAULT NULL;

-- Verify the changes (optional - run after alterations)
-- DESCRIBE admin_users;
-- DESCRIBE orders;

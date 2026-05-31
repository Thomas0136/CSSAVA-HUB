# Order Management System - Complete Setup Guide

## 🎯 Order Flow Overview

```
User fills Order Form
    ↓
Submits Order (POST to submit_order.php)
    ↓
Database saves order (orders table)
    ↓
Admin Dashboard shows pending orders
    ↓
Admin confirms/delivers order
    ↓
Order status updates in database
```

---

## 📋 Order Form Fields

When users click "Order Now", they are presented with a form asking for:

1. **Full Name** ✓ (Required)
   - Minimum 2 characters
   - Used for delivery identification

2. **Phone Number** ✓ (Required)
   - Must be valid phone format (9-13 digits)
   - Used for delivery contact

3. **Email Address** (Optional)
   - Must be valid email if provided
   - Optional contact method

4. **Delivery Location** ✓ (Required)
   - Where customer will be found
   - Must be specific (building, room, landmark)

5. **Amount in TSH** ✓ (Required)
   - Minimum: 500 TSH
   - In increments of 100 TSH
   - 1 kg cassava per 100 TSH

6. **Additional Notes** (Optional)
   - Special instructions or preferences
   - Delivery notes

---

## 💾 Database Schema - Orders Table

```sql
CREATE TABLE orders (
    id INT PRIMARY KEY AUTO_INCREMENT,
    customer_name VARCHAR(100) NOT NULL,
    phone_number VARCHAR(20) DEFAULT NULL,
    email VARCHAR(100) DEFAULT NULL,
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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
```

---

## 🔧 Setup Instructions

### Step 1: Update Database

Run this SQL in phpMyAdmin:

```sql
-- Add email column to orders table
ALTER TABLE orders 
ADD COLUMN IF NOT EXISTS email VARCHAR(100) DEFAULT NULL;

-- Make fields flexible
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
```

Or use the migration file:
- File: `database/UPDATE_DATABASE.sql`
- Run in phpMyAdmin SQL tab

### Step 2: Verify Files Are Updated

Check these files are properly configured:
- ✓ `frontend/order.html` - Order form with all fields
- ✓ `frontend/js/order.js` - Form validation and submission
- ✓ `backend/api/submit_order.php` - Saves orders to database
- ✓ `backend/api/admin_api.php` - Retrieves orders for admin
- ✓ `backend/admin/js/admin-dashboard.js` - Displays orders in dashboard

### Step 3: Test the Order Flow

**Step 3a: Place an Order**
1. Open: http://localhost/cassava_db/frontend/
2. Click "Order Now" button (sticky in corner)
3. Fill in all required fields:
   - Name: "John Doe"
   - Phone: "+255654321098"
   - Email: "john@example.com"
   - Location: "Room 101, Building A"
   - Amount: "1000" TSH
4. Click "Place Order"
5. Review in confirmation modal
6. Click "Confirm Order"
7. Should see success message with Order ID

**Step 3b: View in Admin Dashboard**
1. Login: http://localhost/cassava_db/backend/admin/login.html
   - Username: admin
   - Password: admin123
2. Go to Dashboard
3. Check "Recent Orders" section
4. Your order should appear with:
   - Customer name
   - Phone number
   - Delivery location
   - Amount (1000 TSH)
   - Cassava quantity (10 kg)
   - Status: "Pending"

**Step 3c: Update Order Status**
1. In Admin Dashboard, find your order
2. Click on order or status button
3. Update status to "Confirmed" or "Delivered"
4. Order updates in real-time

---

## 🔗 API Endpoints

### Submit Order (Customer)
**Endpoint:** `POST /backend/api/submit_order.php`

**Request Body:**
```json
{
  "customer_name": "John Doe",
  "phone_number": "+255654321098",
  "email": "john@example.com",
  "delivery_location": "Room 101, Building A",
  "amount_tsh": "1000",
  "order_note": "Please deliver before 5 PM"
}
```

**Response (Success):**
```json
{
  "success": true,
  "message": "Order submitted successfully",
  "order_id": 1,
  "data": {
    "customer_name": "John Doe",
    "phone_number": "+255654321098",
    "amount_tsh": 1000,
    "cassava_quantity": 10
  }
}
```

### Get Orders (Admin)
**Endpoint:** `GET /backend/api/admin_api.php?action=get_orders`

**Query Parameters:**
- `search` - Search by name, phone, or location
- `status` - Filter by status (Pending, Confirmed, Delivered)

**Response:**
```json
{
  "success": true,
  "count": 5,
  "data": [
    {
      "id": 1,
      "customer_name": "John Doe",
      "phone_number": "+255654321098",
      "delivery_location": "Room 101, Building A",
      "amount_tsh": "1000.00",
      "cassava_quantity": "10.00",
      "order_status": "Pending",
      "created_at": "2026-05-20 10:30:00"
    }
  ]
}
```

### Get Dashboard Stats (Admin)
**Endpoint:** `GET /backend/api/admin_api.php?action=get_stats`

**Response:**
```json
{
  "success": true,
  "stats": {
    "total_orders": 10,
    "pending_orders": 3,
    "confirmed_orders": 2,
    "delivered_orders": 5,
    "total_revenue": 15000
  }
}
```

### Update Order Status (Admin)
**Endpoint:** `POST /backend/api/admin_api.php?action=update_status`

**Request Body:**
```json
{
  "order_id": 1,
  "status": "Confirmed"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Order status updated"
}
```

---

## 📊 Admin Dashboard Features

### Dashboard View
- **Statistics Cards**: Total, Pending, Confirmed, Delivered orders
- **Revenue Display**: Total revenue from delivered orders
- **Recent Orders Table**: Shows last orders with status
- **Status Filter**: Filter orders by status
- **Search**: Search orders by customer name, phone, location
- **Actions**: Update order status to Confirmed or Delivered

### Order Details Shown
- Order ID
- Customer Name
- Phone Number
- Email (if provided)
- Delivery Location
- Amount (TSH)
- Cassava Quantity (kg)
- Notes
- Order Status
- Created Date/Time

---

## ✅ What's Working

1. ✓ **Order Form Submission**
   - Validates all inputs
   - Shows confirmation modal
   - Submits to database

2. ✓ **Database Storage**
   - Saves all order information
   - Calculates cassava quantity
   - Sets status to "Pending"

3. ✓ **Admin View**
   - Login required
   - See all orders with details
   - Filter and search
   - View statistics

4. ✓ **Status Management**
   - Admin can update order status
   - Changes persist in database
   - Real-time updates

5. ✓ **User Feedback**
   - Success message after order
   - Order ID provided
   - Confirmation modal
   - Toast notifications

---

## 📱 Mobile Responsiveness

- ✓ Form is responsive
- ✓ Works on all screen sizes
- ✓ Touch-friendly buttons
- ✓ Proper spacing on mobile
- ✓ Sticky order button works everywhere

---

## 🔒 Security

- ✓ Input validation (server-side)
- ✓ SQL injection prevention (prepared statements)
- ✓ Input sanitization
- ✓ Phone/email validation
- ✓ Session-based admin authentication
- ✓ JSON responses only

---

## 📝 Files Modified/Created

1. ✓ `frontend/order.html` - Order form with email field
2. ✓ `frontend/js/order.js` - Form handling and validation
3. ✓ `backend/api/submit_order.php` - Save orders to database
4. ✓ `backend/api/admin_api.php` - Admin order management
5. ✓ `backend/api/get_orders.php` - Fetch orders
6. ✓ `database/UPDATE_DATABASE.sql` - Database migration

---

## 🚀 Testing Checklist

- [ ] Order form appears when clicking "Order Now"
- [ ] All form fields are visible and required
- [ ] Validation works (shows errors)
- [ ] Confirmation modal shows correct info
- [ ] Order submitted successfully (success message)
- [ ] Order appears in admin dashboard
- [ ] Admin can update order status
- [ ] Status changes persist
- [ ] Works on mobile devices
- [ ] Error handling works

---

## 💡 Notes

- **Cassava Quantity Calculation**: 100 TSH = 1 kg cassava
- **Minimum Order**: 500 TSH (5 kg)
- **Payment**: Cash upon delivery only
- **Order Status Flow**: Pending → Confirmed → Delivered
- **Admin Access**: Required to view/manage orders
- **Email is Optional**: Can leave blank if not needed

---

## 🆘 Troubleshooting

### Orders not showing in admin dashboard
1. Check if you're logged in
2. Verify database UPDATE_DATABASE.sql was run
3. Check browser console for errors
4. Verify API endpoint is correct

### Form validation failing
1. Ensure phone number is 9-13 digits
2. Check email format if provided
3. Name must be at least 2 characters
4. Location must be at least 3 characters

### Database errors
1. Run UPDATE_DATABASE.sql in phpMyAdmin
2. Check database connection in db.php
3. Verify orders table exists
4. Check column names are correct

---

## 📞 Support

For issues with the order system:
1. Check browser console (F12) for JavaScript errors
2. Check PHP error logs
3. Verify database is updated
4. Test API endpoints directly using Postman or browser

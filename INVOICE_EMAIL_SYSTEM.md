# Invoice Email System - Setup & Usage

## 🎉 What's New

When an admin **confirms an order** in the admin dashboard, an **invoice email is automatically sent** to the customer's email address with:

- ✅ Order details and confirmation
- ✅ Invoice with cassava quantity and total amount
- ✅ Delivery information
- ✅ Payment terms (Cash on Delivery)
- ✅ Special instructions (if provided)
- ✅ Professional HTML formatted invoice

---

## 📋 System Requirements

### Database
The `orders` table must have the `email` column:

```sql
-- Check if email column exists
DESCRIBE orders;
-- Should show: email VARCHAR(100) DEFAULT NULL

-- If missing, run this:
ALTER TABLE orders 
ADD COLUMN IF NOT EXISTS email VARCHAR(100) DEFAULT NULL;
```

### PHP Configuration
- PHP must have `mail()` function enabled
- Server must be able to send SMTP emails
- Or use a local SMTP service (e.g., SendGrid, Mailgun)

---

## 🔧 Files Created/Modified

### New Files:
1. **`backend/config/mailer.php`**
   - Email configuration
   - Invoice HTML generator
   - Email sender function

### Modified Files:
1. **`backend/api/admin_api.php`**
   - Added mailer.php include
   - Updated update_status action to send invoices
   - Returns email status in response

2. **`backend/admin/js/admin-dashboard.js`**
   - Shows email confirmation status in toast
   - Displays success/warning messages

---

## 🚀 How It Works

### Step 1: Customer Places Order
1. Customer fills order form including **email address** (optional but required for invoices)
2. Customer submits order
3. Order is saved to database with email field populated

### Step 2: Admin Views Order
1. Admin logs in to dashboard
2. Sees "Pending" orders
3. Clicks on order to edit

### Step 3: Admin Confirms Order
1. Admin clicks "Edit" on an order
2. Changes status dropdown to "Confirmed"
3. Clicks "Update Status"

### Step 4: Invoice Email Sent
**Automatically triggered:**
1. Backend checks if status changed to "Confirmed"
2. Fetches complete order details from database
3. Generates professional invoice HTML
4. Sends email to customer's registered email address
5. Shows confirmation in admin dashboard

### Step 5: Customer Receives Invoice
Customer receives email with:
- Order ID
- Customer name and delivery location
- Cassava quantity and total amount
- Expected delivery date (3 days from order)
- Special instructions
- Payment details

---

## 📧 Email Configuration

Edit file: **`backend/config/mailer.php`**

```php
define('COMPANY_NAME', 'Cassava Hub');
define('COMPANY_EMAIL', 'orders@cassavahub.local');
define('COMPANY_PHONE', '+255 654 321 098');
```

Change these values to match your company:

```php
define('COMPANY_NAME', 'Your Company Name');
define('COMPANY_EMAIL', 'your-email@domain.com');
define('COMPANY_PHONE', '+255 XXX XXX XXX');
```

---

## 🧪 Testing the Invoice Email

### Test Scenario:

1. **Place an Order:**
   - Go to: `http://localhost/cassava_db/frontend/order.html`
   - Fill form with:
     - Name: "Test Customer"
     - Phone: "+255654321098"
     - **Email: "test@gmail.com"** ← Important!
     - Location: "Room 101, Building A"
     - Amount: "1000"
   - Click "Place Order"
   - Confirm order

2. **Confirm Order in Admin Dashboard:**
   - Login: `http://localhost/cassava_db/backend/admin/login.html`
   - Username: `admin`
   - Password: `admin123`
   - Find your test order
   - Click "Edit"
   - Change status to "Confirmed"
   - Click "Update Status"
   - Should see: **"✓ Invoice sent to customer email"**

3. **Check Email:**
   - Check the email address you provided (e.g., test@gmail.com)
   - Should receive professional invoice email
   - Email contains all order details and payment information

---

## 📊 Invoice Email Contents

### Email Header
- Order Confirmation message
- Order ID

### Customer Information
- Customer Name
- Phone Number
- Email Address

### Delivery Details
- Delivery Location
- Order Date
- Expected Delivery Date (3 days from order)

### Order Items Table
- Product: Fresh Cassava
- Quantity: X kg
- Rate: 100 TSH/kg
- Amount: X TSH

### Total Section
- Total Amount in TSH
- Payment Method: CASH ON DELIVERY

### Special Instructions
- If customer provided notes, they appear here

### Important Information
- Order confirmation status
- Delivery contact notice
- Cash payment terms
- Reminder to be available at location

---

## ⚠️ Troubleshooting

### Email Not Being Sent?

**1. Check if mail() is enabled:**
```php
// Create file: backend/test_email.php
<?php
echo function_exists('mail') ? 'Mail enabled' : 'Mail disabled';
?>
```

**2. Check email field exists in database:**
```sql
SELECT email FROM orders LIMIT 1;
```

**3. Check if customer email is provided:**
- Verify order has email field populated
- If empty, no email will be sent

**4. Check PHP error logs:**
```
Windows: C:\xampp\apache\logs\error.log
Linux/Mac: /var/log/php.log
```

### Email Configuration:

**For Gmail:**
```php
ini_set("SMTP", "smtp.gmail.com");
ini_set("smtp_port", "587");
```

**For Localhost (Mailhog/MailCatcher):**
```php
ini_set("SMTP", "127.0.0.1");
ini_set("smtp_port", "1025");
```

---

## 📝 Email Response Messages

### Success
```
✓ Invoice sent to customer email
```
- Email was successfully sent
- Customer will receive invoice shortly

### Warning
```
⚠ Warning: Could not send invoice email
```
- Order was confirmed successfully
- But email delivery failed
- Check troubleshooting section above

### No Email (Status not Confirmed)
```
Order status updated successfully
```
- Email is only sent when changing to "Confirmed"
- Other status changes don't trigger emails

---

## 🔐 Email Privacy

- Customer emails are only used for order invoices
- Emails are sent immediately upon confirmation
- No spam or marketing emails
- Customer can update email in next order

---

## 📋 API Response Example

When admin confirms an order:

```json
{
  "success": true,
  "message": "Order status updated",
  "email_sent": true,
  "email_message": "Invoice sent to customer email"
}
```

**Fields:**
- `success`: Order update was successful
- `message`: Main status message
- `email_sent`: Whether email was sent (true/false)
- `email_message`: Details about email sending

---

## 🎯 Complete Order Workflow with Invoices

```
Customer Places Order
    ↓
Fills: Name, Phone, EMAIL, Location, Amount, Notes
    ↓
Order saved to database (email field populated)
    ↓
Admin sees "Pending" order in dashboard
    ↓
Admin clicks "Edit" and changes status to "Confirmed"
    ↓
Backend automatically:
  1. Gets order details from database
  2. Generates invoice HTML
  3. Sends email to customer's address
    ↓
Admin sees: "✓ Invoice sent to customer email"
    ↓
Customer receives:
  - Professional invoice email
  - All order details
  - Payment terms
  - Delivery information
    ↓
Customer knows order is confirmed!
```

---

## 📞 Customer Communication

Now customers get confirmation through email when you confirm their order. They have:
- ✅ Invoice for their records
- ✅ Delivery location confirmation
- ✅ Expected delivery date
- ✅ Payment terms (Cash on Delivery)
- ✅ Contact information

---

**Status**: ✅ READY TO USE  
**Last Updated**: May 30, 2026


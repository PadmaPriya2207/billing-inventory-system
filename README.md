# LedgerPro — Billing & Inventory Management System

Static frontend prototype developed using **HTML5, CSS3, Bootstrap 5, Bootstrap Icons, and Vanilla JavaScript**.

> **Important Note on `localStorage`**:
> This frontend prototype uses browser `localStorage` solely for temporary demonstration data (sample products, generated bills, stock deductions, and demo admin session). It is **not** a replacement for a real relational database. Data is stored per browser on the local device and should be migrated to PHP & MySQL (with XAMPP) during backend development.

---

## Folder Structure

```text
Billing_Inventory_System/
├── index.html          # Admin Login page (demo authentication)
├── dashboard.html      # KPI summary, CSS sales chart, low stock & recent activity
├── products.html       # Add/Edit/Delete products, image preview, search & filters
├── billing.html        # Live billing calculator, stock validation, invoice preview & print
├── bills.html          # Bill history, search, date/payment/status filters & print modal
├── README.md           # Documentation, MySQL schema plan & setup guide
├── css/
│   └── style.css       # Shared Navy Blue & White theme + responsive & print styles
├── js/
│   └── script.js       # Shared localStorage store, CRUD, billing math & UI logic
└── images/
    ├── logo.svg
    ├── login-workspace.jpg
    ├── admin-avatar.png.png
    ├── product-mouse.jpg
    ├── product-keyboard.jpg
    ├── product-printer.jpg
    └── product-hub.jpg
```

---

## Planned MySQL Database Schema (Future Backend Stage)

Below is the planned relational schema for **PHP + MySQL (XAMPP)** integration. *(Not executed in this static frontend stage.)*

```sql
CREATE DATABASE IF NOT EXISTS ledgerpro_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE ledgerpro_db;

-- TABLE 1: admins
CREATE TABLE admins (
  admin_id   INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name       VARCHAR(100) NOT NULL,
  email      VARCHAR(150) NOT NULL UNIQUE,
  password   VARCHAR(255) NOT NULL, -- Store bcrypt/argon2 hash via password_hash()
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- TABLE 2: products
CREATE TABLE products (
  product_id   INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  product_name VARCHAR(150) NOT NULL,
  category     VARCHAR(80)  NOT NULL,
  price        DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  quantity     INT UNSIGNED  NOT NULL DEFAULT 0,
  description  TEXT          NULL,
  image_path   VARCHAR(255)  NULL,
  created_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- TABLE 3: bills
CREATE TABLE bills (
  bill_id        INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  bill_number    VARCHAR(30)   NOT NULL UNIQUE,
  customer_name  VARCHAR(120)  NOT NULL,
  customer_phone VARCHAR(20)   NULL,
  bill_date      DATE          NOT NULL,
  total_amount   DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  tax_amount     DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  discount       DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  payment_method ENUM('Cash','UPI','Card') NOT NULL DEFAULT 'Cash',
  payment_status ENUM('Paid','Pending')    NOT NULL DEFAULT 'Paid',
  created_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- TABLE 4: bill_items
CREATE TABLE bill_items (
  item_id    INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  bill_id    INT UNSIGNED  NOT NULL,
  product_id INT UNSIGNED  NOT NULL,
  quantity   INT UNSIGNED  NOT NULL,
  price      DECIMAL(10,2) NOT NULL,
  subtotal   DECIMAL(12,2) NOT NULL,
  CONSTRAINT fk_bill_items_bill
    FOREIGN KEY (bill_id) REFERENCES bills(bill_id)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_bill_items_product
    FOREIGN KEY (product_id) REFERENCES products(product_id)
    ON DELETE RESTRICT ON UPDATE CASCADE
);
```

### Primary Key & Foreign Key Relationships
- **`admins.admin_id`** *(PK)* uniquely identifies each administrator account. `email` is `UNIQUE` to prevent duplicate logins.
- **`products.product_id`** *(PK)* uniquely identifies each inventory item.
- **`bills.bill_id`** *(PK)* uniquely identifies each customer invoice.
- **`bill_items.item_id`** *(PK)* uniquely identifies each line item inside an invoice.
- **`bill_items.bill_id`** *(FK → `bills.bill_id`)* establishes a **One-to-Many (1:N)** relationship: one bill can contain many line items. `ON DELETE CASCADE` removes child line items if a bill is deleted.
- **`bill_items.product_id`** *(FK → `products.product_id`)* establishes a **One-to-Many (1:N)** relationship: one product can appear across many historical bills. `ON DELETE RESTRICT` prevents accidentally deleting a product that is already referenced in past invoices.

---

## How to Run on Windows (VS Code & XAMPP)

### Option A: Open directly in VS Code (Recommended for Frontend Stage)
1. Extract `Billing_Inventory_System.zip` to a convenient folder (e.g., `C:\Projects\Billing_Inventory_System`).
2. Open **VS Code** → **File → Open Folder…** → select `Billing_Inventory_System`.
3. Install the **Live Server** extension (by Ritwick Dey) if not already installed.
4. Right-click `index.html` and choose **Open with Live Server**.
5. Use demo login (`admin@ledgerpro.in` / `Admin@2026`, or click **Use demo login**).

### Option B: Run inside XAMPP (Ready for Future PHP & MySQL Integration)
1. Install **XAMPP** and start the **Apache** module from the XAMPP Control Panel.
2. Copy the `Billing_Inventory_System` folder into `C:\xampp\htdocs\`.
3. Open your browser and visit: `http://localhost/Billing_Inventory_System/index.html`
4. When you are ready to add PHP & MySQL later, start **MySQL** in XAMPP, open `http://localhost/phpmyadmin`, and execute the SQL schema above to create `ledgerpro_db`.

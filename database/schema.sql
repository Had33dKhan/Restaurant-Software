-- ============================================================
--  RestoPOS — Complete Database Schema
--  Includes: All tables, migrations, seeds & default admin
--  Default Login: admin@restaurant.com / password
-- ============================================================

CREATE DATABASE IF NOT EXISTS restaurant_pos;
USE restaurant_pos;

-- ============================================================
-- 1. USERS
-- ============================================================
CREATE TABLE IF NOT EXISTS users (
  id         INT PRIMARY KEY AUTO_INCREMENT,
  name       VARCHAR(100) NOT NULL,
  email      VARCHAR(100) UNIQUE NOT NULL,
  password   VARCHAR(255) NOT NULL,
  role       ENUM('super_admin','manager','cashier','waiter') DEFAULT 'waiter',
  phone      VARCHAR(20),
  status     ENUM('active','inactive') DEFAULT 'active',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- ============================================================
-- 2. RESTAURANT TABLES
-- ============================================================
CREATE TABLE IF NOT EXISTS restaurant_tables (
  id           INT PRIMARY KEY AUTO_INCREMENT,
  table_number VARCHAR(20) NOT NULL,
  capacity     INT DEFAULT 4,
  section      ENUM('indoor','outdoor','vip','bar') DEFAULT 'indoor',
  status       ENUM('available','occupied','reserved','cleaning') DEFAULT 'available',
  created_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================
-- 3. MENU CATEGORIES
-- ============================================================
CREATE TABLE IF NOT EXISTS categories (
  id          INT PRIMARY KEY AUTO_INCREMENT,
  name        VARCHAR(100) NOT NULL,
  description TEXT,
  status      ENUM('active','inactive') DEFAULT 'active',
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================
-- 4. MENU ITEMS
-- ============================================================
CREATE TABLE IF NOT EXISTS menu_items (
  id          INT PRIMARY KEY AUTO_INCREMENT,
  category_id INT,
  name        VARCHAR(150) NOT NULL,
  description TEXT,
  price       DECIMAL(10,2) NOT NULL,
  image       VARCHAR(255),
  item_type   ENUM('veg','non-veg','vegan') DEFAULT 'veg',
  status      ENUM('available','unavailable') DEFAULT 'available',
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL
);

-- ============================================================
-- 5. CUSTOMERS
-- ============================================================
CREATE TABLE IF NOT EXISTS customers (
  id             INT PRIMARY KEY AUTO_INCREMENT,
  name           VARCHAR(100) NOT NULL,
  phone          VARCHAR(20),
  email          VARCHAR(100),
  address        TEXT,
  loyalty_points INT DEFAULT 0,
  created_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================
-- 6. ORDERS  (includes delivery fields)
-- ============================================================
CREATE TABLE IF NOT EXISTS orders (
  id               INT PRIMARY KEY AUTO_INCREMENT,
  order_number     VARCHAR(50) UNIQUE NOT NULL,
  order_type       ENUM('dine_in','takeaway','delivery') DEFAULT 'dine_in',
  table_id         INT,
  customer_id      INT,
  waiter_id        INT,
  status           ENUM('pending','in_kitchen','ready','served','cancelled','completed') DEFAULT 'pending',
  subtotal         DECIMAL(10,2) DEFAULT 0,
  tax_amount       DECIMAL(10,2) DEFAULT 0,
  discount_amount  DECIMAL(10,2) DEFAULT 0,
  total_amount     DECIMAL(10,2) DEFAULT 0,
  notes            TEXT,
  -- Delivery fields
  delivery_address TEXT NULL,
  delivery_area    VARCHAR(100) NULL,
  delivery_fee     DECIMAL(10,2) DEFAULT 0,
  delivery_notes   TEXT NULL,
  created_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (table_id)    REFERENCES restaurant_tables(id) ON DELETE SET NULL,
  FOREIGN KEY (customer_id) REFERENCES customers(id)         ON DELETE SET NULL,
  FOREIGN KEY (waiter_id)   REFERENCES users(id)             ON DELETE SET NULL
);

-- ============================================================
-- 7. ORDER ITEMS  (includes deal tracking fields)
-- ============================================================
CREATE TABLE IF NOT EXISTS order_items (
  id           INT PRIMARY KEY AUTO_INCREMENT,
  order_id     INT NOT NULL,
  menu_item_id INT,
  deal_id      INT NULL,
  name         VARCHAR(150) NOT NULL,
  price        DECIMAL(10,2) NOT NULL,
  quantity     INT DEFAULT 1,
  notes        TEXT,
  is_deal_item TINYINT(1) DEFAULT 0,
  status       ENUM('pending','preparing','ready','served') DEFAULT 'pending',
  FOREIGN KEY (order_id)     REFERENCES orders(id)     ON DELETE CASCADE,
  FOREIGN KEY (menu_item_id) REFERENCES menu_items(id) ON DELETE SET NULL
);

-- ============================================================
-- 8. PAYMENTS
-- ============================================================
CREATE TABLE IF NOT EXISTS payments (
  id             INT PRIMARY KEY AUTO_INCREMENT,
  order_id       INT NOT NULL,
  amount         DECIMAL(10,2) NOT NULL,
  method         ENUM('cash','card','mobile') DEFAULT 'cash',
  status         ENUM('pending','completed','refunded') DEFAULT 'completed',
  transaction_id VARCHAR(100),
  created_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
);

-- ============================================================
-- 9. INVENTORY
-- ============================================================
CREATE TABLE IF NOT EXISTS inventory (
  id            INT PRIMARY KEY AUTO_INCREMENT,
  name          VARCHAR(150) NOT NULL,
  unit          VARCHAR(50),
  quantity      DECIMAL(10,2) DEFAULT 0,
  min_quantity  DECIMAL(10,2) DEFAULT 0,
  cost_per_unit DECIMAL(10,2) DEFAULT 0,
  supplier      VARCHAR(150),
  status        ENUM('in_stock','low_stock','out_of_stock') DEFAULT 'in_stock',
  created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- ============================================================
-- 10. DEALS & COMBOS
-- ============================================================
CREATE TABLE IF NOT EXISTS deals (
  id               INT PRIMARY KEY AUTO_INCREMENT,
  name             VARCHAR(150) NOT NULL,
  description      TEXT,
  deal_type        ENUM('combo','discount','bundle') DEFAULT 'combo',
  original_price   DECIMAL(10,2) DEFAULT 0,
  deal_price       DECIMAL(10,2) NOT NULL,
  discount_percent DECIMAL(5,2) DEFAULT 0,
  image            VARCHAR(255),
  status           ENUM('active','inactive') DEFAULT 'active',
  start_date       DATE NULL,
  end_date         DATE NULL,
  created_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS deal_items (
  id           INT PRIMARY KEY AUTO_INCREMENT,
  deal_id      INT NOT NULL,
  menu_item_id INT NOT NULL,
  quantity     INT DEFAULT 1,
  FOREIGN KEY (deal_id)      REFERENCES deals(id)      ON DELETE CASCADE,
  FOREIGN KEY (menu_item_id) REFERENCES menu_items(id) ON DELETE CASCADE
);

-- ============================================================
-- 11. EXPENSE CATEGORIES
-- ============================================================
CREATE TABLE IF NOT EXISTS expense_categories (
  id         INT PRIMARY KEY AUTO_INCREMENT,
  name       VARCHAR(100) NOT NULL,
  icon       VARCHAR(10) DEFAULT '💰',
  color      VARCHAR(50) DEFAULT 'bg-gray-100 text-gray-700',
  status     ENUM('active','inactive') DEFAULT 'active',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================
-- 12. EXPENSES
-- ============================================================
CREATE TABLE IF NOT EXISTS expenses (
  id             INT PRIMARY KEY AUTO_INCREMENT,
  category_id    INT,
  title          VARCHAR(200) NOT NULL,
  amount         DECIMAL(10,2) NOT NULL,
  payment_method ENUM('cash','card','bank_transfer','mobile') DEFAULT 'cash',
  paid_to        VARCHAR(150),
  reference_no   VARCHAR(100),
  expense_date   DATE NOT NULL,
  notes          TEXT,
  status         ENUM('paid','pending','cancelled') DEFAULT 'paid',
  created_by     INT,
  created_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (category_id) REFERENCES expense_categories(id) ON DELETE SET NULL,
  FOREIGN KEY (created_by)  REFERENCES users(id)               ON DELETE SET NULL
);

-- ============================================================
-- 13. SETTINGS
-- ============================================================
CREATE TABLE IF NOT EXISTS settings (
  id         INT PRIMARY KEY AUTO_INCREMENT,
  key_name   VARCHAR(100) UNIQUE NOT NULL,
  value      TEXT,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- ============================================================
-- SEED DATA
-- ============================================================

-- Default settings
INSERT INTO settings (key_name, value) VALUES
  ('restaurant_name',   'My Restaurant'),
  ('restaurant_tagline',''),
  ('tax_rate',          '10'),
  ('tax_name',          'GST'),
  ('tax_enabled',       'true'),
  ('currency',          'PKR'),
  ('address',           ''),
  ('phone',             ''),
  ('email',             ''),
  ('timezone',          'Asia/Karachi'),
  ('service_charge',    '0'),
  ('discount_max',      '100'),
  ('receipt_header',    ''),
  ('receipt_footer',    'Thank you for dining with us!'),
  ('receipt_thank_you', 'Please visit again!'),
  ('receipt_show_tax',  'true'),
  ('receipt_show_logo', 'false')
ON DUPLICATE KEY UPDATE value = value;

-- Default expense categories
INSERT INTO expense_categories (name, icon, color) VALUES
  ('Rent',          '🏠', 'bg-blue-100 text-blue-700'),
  ('Salaries',      '👥', 'bg-purple-100 text-purple-700'),
  ('Utilities',     '⚡', 'bg-yellow-100 text-yellow-700'),
  ('Inventory',     '📦', 'bg-orange-100 text-orange-700'),
  ('Maintenance',   '🔧', 'bg-red-100 text-red-700'),
  ('Marketing',     '📢', 'bg-pink-100 text-pink-700'),
  ('Transport',     '🚗', 'bg-teal-100 text-teal-700'),
  ('Miscellaneous', '💸', 'bg-gray-100 text-gray-700')
ON DUPLICATE KEY UPDATE name = name;

-- Default admin user  (password: password)
INSERT INTO users (name, email, password, role) VALUES
  ('Super Admin', 'admin@restaurant.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'super_admin')
ON DUPLICATE KEY UPDATE email = email;

-- ============================================================
-- DONE — Import complete!
-- Login: admin@restaurant.com  |  Password: password
-- ============================================================
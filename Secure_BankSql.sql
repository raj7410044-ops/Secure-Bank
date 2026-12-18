CREATE DATABASE IF NOT EXISTS secure_bank;
USE secure_bank;

CREATE TABLE customers (
    customer_id INT AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(100) NOT NULL,
    account_number VARCHAR(20) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    phone VARCHAR(15),
    password_hash VARCHAR(255) NOT NULL,
    balance DECIMAL(12,2) DEFAULT 0.00,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
SHOW TABLES;
ALTER TABLE customers
ADD COLUMN date_of_birth DATE,
ADD COLUMN gender VARCHAR(20),
ADD COLUMN full_address TEXT,
ADD COLUMN city VARCHAR(100),
ADD COLUMN state VARCHAR(100),
ADD COLUMN pin_code VARCHAR(10),
ADD COLUMN account_type VARCHAR(30),
ADD COLUMN initial_deposit DECIMAL(12,2) DEFAULT 0.00,
ADD COLUMN nominee_name VARCHAR(100);
DESCRIBE customers;
USE secure_bank;
SELECT * FROM customers
ORDER BY customer_id DESC
LIMIT 1;

USE secure_bank;

CREATE TABLE IF NOT EXISTS token_blacklist (
    id INT AUTO_INCREMENT PRIMARY KEY,
    token_hash CHAR(64) NOT NULL UNIQUE,
    expires_at DATETIME NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

USE secure_bank;

SELECT
    customer_id,
    full_name,
    account_number,
    email
FROM customers;

USE secure_bank;

SELECT
    customer_id,
    account_number,
    LENGTH(password_hash) AS hash_length,
    LEFT(password_hash, 4) AS hash_type
FROM customers
WHERE account_number = '98765432';

USE secure_bank;
SELECT * FROM token_blacklist;

USE secure_bank;
SHOW TABLES;
DESCRIBE customers;

USE secure_bank;

SELECT
    customer_id,
    full_name,
    account_number,
    account_type,
    balance
FROM customers;


USE secure_bank;

CREATE TABLE accounts (
    account_id INT AUTO_INCREMENT PRIMARY KEY,
    customer_id INT NOT NULL,
    account_number VARCHAR(20) NOT NULL UNIQUE,
    account_type VARCHAR(30),
    balance DECIMAL(12,2) DEFAULT 0.00,
    account_status VARCHAR(20) DEFAULT 'Active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (customer_id)
    REFERENCES customers(customer_id)
);


INSERT INTO accounts (
    customer_id,
    account_number,
    account_type,
    balance
)
SELECT
    customer_id,
    account_number,
    account_type,
    COALESCE(balance, 0.00)
FROM customers;
SELECT * FROM accounts;

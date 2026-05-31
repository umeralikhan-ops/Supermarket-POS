-- ============================================
-- Supermarket POS - Database Setup Script
-- Run this in SQL Server Management Studio
-- or Azure Data Studio
-- ============================================

USE master;
GO

IF EXISTS (SELECT name FROM sys.databases WHERE name = 'SupermarketPOS')
BEGIN
    ALTER DATABASE SupermarketPOS SET SINGLE_USER WITH ROLLBACK IMMEDIATE;
    DROP DATABASE SupermarketPOS;
END
GO

CREATE DATABASE SupermarketPOS;
GO

USE SupermarketPOS;
GO

-- ============================================
-- TABLES
-- ============================================

CREATE TABLE Users (
    Id       INT IDENTITY(1,1) PRIMARY KEY,
    Username NVARCHAR(100) NOT NULL UNIQUE,
    PasswordHash NVARCHAR(512) NOT NULL
);

CREATE TABLE Products (
    Id       INT IDENTITY(1,1) PRIMARY KEY,
    Name     NVARCHAR(200) NOT NULL,
    Price    DECIMAL(10,2) NOT NULL,
    Quantity INT NOT NULL DEFAULT 0
);

CREATE TABLE Sales (
    Id          INT IDENTITY(1,1) PRIMARY KEY,
    SaleDate    DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
    TotalAmount DECIMAL(10,2) NOT NULL
);

CREATE TABLE SaleItems (
    Id        INT IDENTITY(1,1) PRIMARY KEY,
    SaleId    INT NOT NULL REFERENCES Sales(Id) ON DELETE CASCADE,
    ProductId INT NOT NULL REFERENCES Products(Id),
    Quantity  INT NOT NULL,
    Price     DECIMAL(10,2) NOT NULL
);

-- ============================================
-- SEED DATA
-- ============================================

-- Default admin: admin / admin123
-- Password hash generated with BCrypt
INSERT INTO Users (Username, PasswordHash) VALUES
('admin', '$2a$11$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2uheWG/igi.');

INSERT INTO Products (Name, Price, Quantity) VALUES
('Whole Milk (1L)',       1.50,  120),
('White Bread (Loaf)',   2.00,   80),
('Eggs (12-pack)',       3.50,   60),
('Butter (250g)',        2.75,   45),
('Cheddar Cheese (200g)',3.99,   30),
('Chicken Breast (1kg)',7.50,    25),
('Basmati Rice (5kg)',  12.00,   20),
('Pasta (500g)',         1.25,  100),
('Tomato Sauce (jar)',   2.50,   70),
('Olive Oil (500ml)',    6.00,   35),
('Orange Juice (1L)',    2.99,   50),
('Mineral Water (1.5L)',0.99,  200),
('Cola Soda (2L)',       1.80,   75),
('Potato Chips (200g)', 2.25,   90),
('Dark Chocolate (100g)',1.99,   55),
('Yogurt (500g)',        1.75,   40),
('Bananas (1kg)',        1.20,   65),
('Apples (1kg)',         2.10,   50),
('Laundry Detergent',   8.99,   20),
('Dish Soap (500ml)',    2.50,   30);
GO

PRINT 'Database setup complete!';
PRINT 'Login: admin / admin123';

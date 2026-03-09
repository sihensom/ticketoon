-- ============================================
-- TICKETOON - Cinema Ticket Booking System
-- Database Migration File
-- ============================================
-- Database  : cinema
-- Charset   : utf8mb4
-- Collation : utf8mb4_unicode_ci
-- Engine    : InnoDB
-- ============================================
-- CARA PAKAI:
--   Via CLI     : mysql -u root -p < ticketoon_db.sql
--   Via phpMyAdmin : Import file ini di tab SQL
-- ============================================

-- Buat database jika belum ada
CREATE DATABASE IF NOT EXISTS `cinema`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `cinema`;

-- ============================================
-- DROP TABLES (urutan: child → parent)
-- ============================================
SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS `order_foods`;
DROP TABLE IF EXISTS `order_seats`;
DROP TABLE IF EXISTS `orders`;
DROP TABLE IF EXISTS `showtimes`;
DROP TABLE IF EXISTS `seats`;
DROP TABLE IF EXISTS `studios`;
DROP TABLE IF EXISTS `films`;
DROP TABLE IF EXISTS `foods`;
DROP TABLE IF EXISTS `users`;
DROP TABLE IF EXISTS `_prisma_migrations`;
SET FOREIGN_KEY_CHECKS = 1;

-- ============================================
-- TABLE: users
-- ============================================
-- Role enum added 'pelanggan' for customer account type
-- 'admin'   - Administrator with full access
-- 'kasir'   - Cashier with transaction access
-- 'pelanggan' - Customer/regular user for online bookings
-- ============================================
CREATE TABLE `users` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(100) NOT NULL,
    `email` VARCHAR(100) NOT NULL,
    `password` VARCHAR(255) NOT NULL,
    `role` ENUM('admin', 'kasir', 'pelanggan') NOT NULL DEFAULT 'pelanggan',
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    UNIQUE INDEX `users_email_key`(`email`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- ============================================
-- TABLE: studios
-- ============================================
CREATE TABLE `studios` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(50) NOT NULL,
    `total_rows` INTEGER NOT NULL DEFAULT 13,
    `seats_per_row` INTEGER NOT NULL DEFAULT 12,
    `total_seats` INTEGER NOT NULL DEFAULT 156,
    `is_active` BOOLEAN NOT NULL DEFAULT true,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- ============================================
-- TABLE: seats
-- ============================================
CREATE TABLE `seats` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `studio_id` INTEGER NOT NULL,
    `row_label` VARCHAR(2) NOT NULL,
    `seat_number` INTEGER NOT NULL,
    `is_active` BOOLEAN NOT NULL DEFAULT true,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `seats_studio_id_row_label_seat_number_key`(`studio_id`, `row_label`, `seat_number`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- ============================================
-- TABLE: films
-- ============================================
CREATE TABLE `films` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `title` VARCHAR(200) NOT NULL,
    `synopsis` TEXT NULL,
    `genre` VARCHAR(100) NULL,
    `poster_url` VARCHAR(500) NULL,
    `duration` INTEGER NOT NULL,
    `rating` ENUM('SU', '13+', '17+', '21+') NOT NULL DEFAULT 'SU',
    `is_active` BOOLEAN NOT NULL DEFAULT true,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- ============================================
-- TABLE: showtimes
-- ============================================
CREATE TABLE `showtimes` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `film_id` INTEGER NOT NULL,
    `studio_id` INTEGER NOT NULL,
    `show_date` DATE NOT NULL,
    `show_time` TIME(0) NOT NULL,
    `price` DECIMAL(10, 2) NOT NULL,
    `status` ENUM('scheduled', 'playing', 'finished', 'cancelled') NOT NULL DEFAULT 'scheduled',
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    UNIQUE INDEX `showtimes_studio_id_show_date_show_time_key`(`studio_id`, `show_date`, `show_time`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- ============================================
-- TABLE: foods
-- ============================================
CREATE TABLE `foods` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(100) NOT NULL,
    `price` DECIMAL(10, 2) NOT NULL,
    `stock` INTEGER NOT NULL DEFAULT 0,
    `type` ENUM('food', 'drink', 'combo') NOT NULL,
    `image_url` VARCHAR(500) NULL,
    `is_active` BOOLEAN NOT NULL DEFAULT true,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- ============================================
-- TABLE: orders
-- ============================================
-- New fields added for payment verification:
--   - customer_phone: Customer contact number for booking
--   - payment_proof: URL/path to uploaded payment proof image
--   - payment_status: Status of payment verification (pending/verified/rejected)
--   - verified_by: Foreign key to user who verified the payment
-- Status enum added 'pending_verification' for orders awaiting payment review
-- ============================================
CREATE TABLE `orders` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `order_code` VARCHAR(30) NOT NULL,
    `user_id` INTEGER NOT NULL,
    `showtime_id` INTEGER NOT NULL,
    `customer_name` VARCHAR(100) NULL,
    -- NEW: Customer phone number for booking confirmation
    `customer_phone` VARCHAR(20) NULL,
    `total_ticket_price` DECIMAL(10, 2) NOT NULL DEFAULT 0,
    `total_food_price` DECIMAL(10, 2) NOT NULL DEFAULT 0,
    `total_price` DECIMAL(10, 2) NOT NULL DEFAULT 0,
    -- Status enum updated: added 'pending_verification' for orders awaiting admin verification
    `status` ENUM('pending', 'pending_verification', 'paid', 'cancelled', 'expired') NOT NULL DEFAULT 'pending',
    `payment_method` ENUM('cash', 'qris', 'ewallet', 'bank_transfer') NULL,
    -- NEW: URL to payment proof image uploaded by customer
    `payment_proof` VARCHAR(500) NULL,
    -- NEW: Payment verification status (pending/verified/rejected)
    `payment_status` ENUM('pending', 'verified', 'rejected') NULL,
    -- NEW: Foreign key to user who verified the payment (typically admin)
    `verified_by` INTEGER NULL,
    `paid_at` DATETIME(3) NULL,
    `expired_at` DATETIME(3) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    UNIQUE INDEX `orders_order_code_key`(`order_code`),
    INDEX `orders_showtime_id_status_idx`(`showtime_id`, `status`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- ============================================
-- TABLE: order_seats
-- ============================================
CREATE TABLE `order_seats` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `order_id` INTEGER NOT NULL,
    `seat_id` INTEGER NOT NULL,
    `price` DECIMAL(10, 2) NOT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `order_seats_seat_id_idx`(`seat_id`),
    UNIQUE INDEX `order_seats_order_id_seat_id_key`(`order_id`, `seat_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- ============================================
-- TABLE: order_foods
-- ============================================
CREATE TABLE `order_foods` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `order_id` INTEGER NOT NULL,
    `food_id` INTEGER NOT NULL,
    `quantity` INTEGER NOT NULL DEFAULT 1,
    `price` DECIMAL(10, 2) NOT NULL,
    `subtotal` DECIMAL(10, 2) NOT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- ============================================
-- TABLE: settings
-- ============================================
-- Stores application settings and configuration
-- Used for dynamic settings like cinema name, operating hours, etc.
-- setting_key: Unique key identifier for the setting
-- setting_value: Value of the setting (TEXT for flexibility)
-- ============================================
CREATE TABLE `settings` (
    `id` INT NOT NULL AUTO_INCREMENT,
    `setting_key` VARCHAR(50) NOT NULL,
    `setting_value` TEXT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    PRIMARY KEY (`id`),
    UNIQUE KEY `settings_setting_key_unique` (`setting_key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- FOREIGN KEYS
-- ============================================
ALTER TABLE `seats` ADD CONSTRAINT `seats_studio_id_fkey`
    FOREIGN KEY (`studio_id`) REFERENCES `studios`(`id`)
    ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE `showtimes` ADD CONSTRAINT `showtimes_film_id_fkey`
    FOREIGN KEY (`film_id`) REFERENCES `films`(`id`)
    ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE `showtimes` ADD CONSTRAINT `showtimes_studio_id_fkey`
    FOREIGN KEY (`studio_id`) REFERENCES `studios`(`id`)
    ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE `orders` ADD CONSTRAINT `orders_user_id_fkey`
    FOREIGN KEY (`user_id`) REFERENCES `users`(`id`)
    ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE `orders` ADD CONSTRAINT `orders_showtime_id_fkey`
    FOREIGN KEY (`showtime_id`) REFERENCES `showtimes`(`id`)
    ON DELETE RESTRICT ON UPDATE CASCADE;

-- NEW: Foreign key for verified_by field (user who verified the payment)
ALTER TABLE `orders` ADD CONSTRAINT `orders_verified_by_fkey`
    FOREIGN KEY (`verified_by`) REFERENCES `users`(`id`)
    ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE `order_seats` ADD CONSTRAINT `order_seats_order_id_fkey`
    FOREIGN KEY (`order_id`) REFERENCES `orders`(`id`)
    ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE `order_seats` ADD CONSTRAINT `order_seats_seat_id_fkey`
    FOREIGN KEY (`seat_id`) REFERENCES `seats`(`id`)
    ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE `order_foods` ADD CONSTRAINT `order_foods_order_id_fkey`
    FOREIGN KEY (`order_id`) REFERENCES `orders`(`id`)
    ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE `order_foods` ADD CONSTRAINT `order_foods_food_id_fkey`
    FOREIGN KEY (`food_id`) REFERENCES `foods`(`id`)
    ON DELETE RESTRICT ON UPDATE CASCADE;

-- ============================================
-- PRISMA MIGRATIONS TABLE
-- (Agar Prisma tidak menjalankan ulang migrasi)
-- ============================================
CREATE TABLE `_prisma_migrations` (
    `id` VARCHAR(36) NOT NULL,
    `checksum` VARCHAR(64) NOT NULL,
    `finished_at` DATETIME(3) NULL,
    `migration_name` VARCHAR(255) NOT NULL,
    `logs` TEXT NULL,
    `rolled_back_at` DATETIME(3) NULL,
    `started_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `applied_steps_count` INTEGER UNSIGNED NOT NULL DEFAULT 0,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Tandai migrasi sebagai sudah diterapkan
INSERT INTO `_prisma_migrations` (`id`, `checksum`, `finished_at`, `migration_name`, `logs`, `rolled_back_at`, `started_at`, `applied_steps_count`)
VALUES (
    UUID(),
    'manual_import',
    NOW(3),
    '20260212120722_init',
    NULL,
    NULL,
    NOW(3),
    1
);

-- ============================================
-- SEED DATA: Users
-- ============================================
-- PENTING: Password di bawah sudah di-hash dengan bcrypt.
-- Setelah import SQL ini, WAJIB jalankan perintah berikut
-- agar password benar-benar bisa digunakan untuk login:
--
--   cd ticketoon-api
--   npx prisma db seed
--
-- Perintah seed akan menghapus data lama dan mengisi ulang
-- dengan password hash yang benar.
-- ============================================

-- Password: admin123 (bcrypt hash, rounds=10)
INSERT INTO `users` (`name`, `email`, `password`, `role`, `created_at`, `updated_at`) VALUES
('Admin Cinema', 'admin@cinema.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'admin', NOW(3), NOW(3));

-- Password: kasir123 (bcrypt hash, rounds=10)
INSERT INTO `users` (`name`, `email`, `password`, `role`, `created_at`, `updated_at`) VALUES
('Kasir 1', 'kasir1@cinema.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'kasir', NOW(3), NOW(3)),
('Kasir 2', 'kasir2@cinema.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'kasir', NOW(3), NOW(3));

-- Password: pelanggan123 (bcrypt hash, rounds=10) - Sample customer account
INSERT INTO `users` (`name`, `email`, `password`, `role`, `created_at`, `updated_at`) VALUES
('Pelanggan Demo', 'pelanggan@demo.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'pelanggan', NOW(3), NOW(3));

-- ============================================
-- SEED DATA: Studios
-- ============================================
INSERT INTO `studios` (`id`, `name`, `total_rows`, `seats_per_row`, `total_seats`, `is_active`, `created_at`, `updated_at`) VALUES
(1, 'Studio 1', 13, 12, 156, true, NOW(3), NOW(3)),
(2, 'Studio 2', 10, 10, 100, true, NOW(3), NOW(3));

-- ============================================
-- SEED DATA: Seats - Studio 1 (A-N skip I, 12 kursi/baris = 156 kursi)
-- ============================================
INSERT INTO `seats` (`studio_id`, `row_label`, `seat_number`, `is_active`, `created_at`)
SELECT 1, r.label, n.num, true, NOW(3)
FROM (
    SELECT 'A' AS label UNION SELECT 'B' UNION SELECT 'C' UNION SELECT 'D'
    UNION SELECT 'E' UNION SELECT 'F' UNION SELECT 'G' UNION SELECT 'H'
    UNION SELECT 'J' UNION SELECT 'K' UNION SELECT 'L' UNION SELECT 'M' UNION SELECT 'N'
) r
CROSS JOIN (
    SELECT 1 AS num UNION SELECT 2 UNION SELECT 3 UNION SELECT 4
    UNION SELECT 5 UNION SELECT 6 UNION SELECT 7 UNION SELECT 8
    UNION SELECT 9 UNION SELECT 10 UNION SELECT 11 UNION SELECT 12
) n;

-- ============================================
-- SEED DATA: Seats - Studio 2 (A-J, 10 kursi/baris = 100 kursi)
-- ============================================
INSERT INTO `seats` (`studio_id`, `row_label`, `seat_number`, `is_active`, `created_at`)
SELECT 2, r.label, n.num, true, NOW(3)
FROM (
    SELECT 'A' AS label UNION SELECT 'B' UNION SELECT 'C' UNION SELECT 'D'
    UNION SELECT 'E' UNION SELECT 'F' UNION SELECT 'G' UNION SELECT 'H'
    UNION SELECT 'I' UNION SELECT 'J'
) r
CROSS JOIN (
    SELECT 1 AS num UNION SELECT 2 UNION SELECT 3 UNION SELECT 4
    UNION SELECT 5 UNION SELECT 6 UNION SELECT 7 UNION SELECT 8
    UNION SELECT 9 UNION SELECT 10
) n;

-- ============================================
-- SEED DATA: Films
-- ============================================
INSERT INTO `films` (`id`, `title`, `synopsis`, `genre`, `poster_url`, `duration`, `rating`, `is_active`, `created_at`, `updated_at`) VALUES
(1, 'AVATAR: THE WAY OF WATER', 'Jake Sully lives with his newfound family formed on the extrasolar moon Pandora. Once a familiar threat returns to finish what was previously started, Jake must work with Neytiri and the army of the Na''vi race to protect their home.', 'Action, Adventure, Sci-Fi', 'https://image.tmdb.org/t/p/w500/t6HIqrHezINNdIEueyD9VFwkKZa.jpg', 192, 'SU', true, NOW(3), NOW(3)),
(2, 'SPIDER-MAN: ACROSS THE SPIDER-VERSE', 'Miles Morales catapults across the Multiverse, where he encounters a team of Spider-People charged with protecting its very existence.', 'Animation, Action, Adventure', 'https://image.tmdb.org/t/p/w500/8Vt6mWEReuy4Of61Lnj5Xj704m8.jpg', 140, 'SU', true, NOW(3), NOW(3)),
(3, 'DUNE: PART TWO', 'Paul Atreides unites with Chani and the Fremen while on a warpath of revenge against the conspirators who destroyed his family.', 'Action, Adventure, Drama', 'https://image.tmdb.org/t/p/w500/1pdfLvkbY9ohJlCjQH2JGjjcNsV.jpg', 166, '13+', true, NOW(3), NOW(3));

-- ============================================
-- SEED DATA: Showtimes (7 hari ke depan)
-- ============================================
-- Film 1 (Avatar) - Studio 1 - 19:00 & 21:30
INSERT INTO `showtimes` (`film_id`, `studio_id`, `show_date`, `show_time`, `price`, `status`, `created_at`, `updated_at`)
SELECT 1, 1, DATE_ADD(CURDATE(), INTERVAL d.day DAY), t.time, 75000, 'scheduled', NOW(3), NOW(3)
FROM (SELECT 0 AS day UNION SELECT 1 UNION SELECT 2 UNION SELECT 3 UNION SELECT 4 UNION SELECT 5 UNION SELECT 6) d
CROSS JOIN (SELECT '19:00:00' AS time UNION SELECT '21:30:00') t;

-- Film 2 (Spider-Man) - Studio 1 - 10:00 & 13:00
INSERT INTO `showtimes` (`film_id`, `studio_id`, `show_date`, `show_time`, `price`, `status`, `created_at`, `updated_at`)
SELECT 2, 1, DATE_ADD(CURDATE(), INTERVAL d.day DAY), t.time, 50000, 'scheduled', NOW(3), NOW(3)
FROM (SELECT 0 AS day UNION SELECT 1 UNION SELECT 2 UNION SELECT 3 UNION SELECT 4 UNION SELECT 5 UNION SELECT 6) d
CROSS JOIN (SELECT '10:00:00' AS time UNION SELECT '13:00:00') t;

-- Film 3 (Dune) - Studio 2 - 16:00 & 19:00
INSERT INTO `showtimes` (`film_id`, `studio_id`, `show_date`, `show_time`, `price`, `status`, `created_at`, `updated_at`)
SELECT 3, 2, DATE_ADD(CURDATE(), INTERVAL d.day DAY), t.time,
  CASE WHEN t.time = '16:00:00' THEN 60000 ELSE 65000 END,
  'scheduled', NOW(3), NOW(3)
FROM (SELECT 0 AS day UNION SELECT 1 UNION SELECT 2 UNION SELECT 3 UNION SELECT 4 UNION SELECT 5 UNION SELECT 6) d
CROSS JOIN (SELECT '16:00:00' AS time UNION SELECT '19:00:00') t;

-- ============================================
-- SEED DATA: Foods & Drinks
-- ============================================
INSERT INTO `foods` (`name`, `price`, `stock`, `type`, `image_url`, `is_active`, `created_at`, `updated_at`) VALUES
('Popcorn Small',    20000, 100, 'food', 'https://images.unsplash.com/photo-1585647347496-eacaba64a4b4?auto=format&fit=crop&q=80&w=400', true, NOW(3), NOW(3)),
('Popcorn Large',    35000,  80, 'food', 'https://images.unsplash.com/photo-1585647347384-2593bc35786b?auto=format&fit=crop&q=80&w=400', true, NOW(3), NOW(3)),
('Popcorn Caramel',  40000,  60, 'food', 'https://images.unsplash.com/photo-1585647347496-eacaba64a4b4?auto=format&fit=crop&q=80&w=400', true, NOW(3), NOW(3)),
('Nachos',           30000,  50, 'food', 'https://images.unsplash.com/photo-1513456852971-30c0b8199d4d?auto=format&fit=crop&q=80&w=400', true, NOW(3), NOW(3)),
('Hot Dog',          25000,  40, 'food', 'https://images.unsplash.com/photo-1619740455993-9e612b1af08a?auto=format&fit=crop&q=80&w=400', true, NOW(3), NOW(3)),
('Coca Cola',        15000, 150, 'drink', 'https://images.unsplash.com/photo-1622483767028-3f66f32aef97?auto=format&fit=crop&q=80&w=400', true, NOW(3), NOW(3)),
('Sprite',           15000, 120, 'drink', 'https://images.unsplash.com/photo-1625772299848-391b6a87d7b3?auto=format&fit=crop&q=80&w=400', true, NOW(3), NOW(3)),
('Fanta',            15000, 100, 'drink', 'https://images.unsplash.com/photo-1624517452488-04869289c4ca?auto=format&fit=crop&q=80&w=400', true, NOW(3), NOW(3)),
('Mineral Water',    10000, 200, 'drink', 'https://images.unsplash.com/photo-1548839140-29a749e1bc4e?auto=format&fit=crop&q=80&w=400', true, NOW(3), NOW(3)),
('Iced Tea',         12000, 100, 'drink', 'https://images.unsplash.com/photo-1499638673689-79a0b5115d87?auto=format&fit=crop&q=80&w=400', true, NOW(3), NOW(3)),
('Combo 1 (Popcorn S + Coca Cola)',     30000, 50, 'combo', 'https://images.unsplash.com/photo-1600880292203-757bb62b4baf?auto=format&fit=crop&q=80&w=400', true, NOW(3), NOW(3)),
('Combo 2 (Popcorn L + 2 Coca Cola)',   55000, 40, 'combo', 'https://images.unsplash.com/photo-1558089687-f282ffcbc126?auto=format&fit=crop&q=80&w=400', true, NOW(3), NOW(3));

-- ============================================
-- SEED DATA: Settings
-- ============================================
-- Default application settings for cinema management
-- ============================================
INSERT INTO `settings` (`setting_key`, `setting_value`, `created_at`, `updated_at`) VALUES
('cinema_name', 'TICKETOON Cinema', NOW(3), NOW(3)),
('cinema_address', 'Jl. Sudirman No. 123, Jakarta Pusat', NOW(3), NOW(3)),
('cinema_phone', '+62 21 1234 5678', NOW(3), NOW(3)),
('cinema_email', 'info@ticketoon.com', NOW(3), NOW(3)),
('operating_hours_open', '10:00:00', NOW(3), NOW(3)),
('operating_hours_close', '23:00:00', NOW(3), NOW(3)),
('order_expiry_minutes', '30', NOW(3), NOW(3)),
('enable_online_booking', 'true', NOW(3), NOW(3)),
('enable_payment_verification', 'true', NOW(3), NOW(3));

-- ============================================
-- SELESAI! Database siap digunakan.
-- ============================================
-- Akun Default:
--   Admin     : admin@cinema.com    / admin123
--   Kasir 1   : kasir1@cinema.com  / kasir123
--   Kasir 2   : kasir2@cinema.com  / kasir123
--   Pelanggan : pelanggan@demo.com / pelanggan123
-- ============================================

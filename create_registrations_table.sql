-- SQL script to create the `registrations` table used by server.js
-- Paste this into phpMyAdmin (SQL tab) to create the table in your database.

CREATE TABLE IF NOT EXISTS `registrations` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `nombre` VARCHAR(255) NULL,
  `telefono` VARCHAR(100) NULL,
  `correo` VARCHAR(255) NULL,
  `tipo_cliente` VARCHAR(100) NULL,
  `deseo` VARCHAR(50) NULL,
  `dia` VARCHAR(50) NULL,
  `hora` VARCHAR(50) NULL,
  `mensaje` TEXT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

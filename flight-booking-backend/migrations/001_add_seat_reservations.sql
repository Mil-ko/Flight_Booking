-- Create seat_reservations table for temporary seat locks
CREATE TABLE IF NOT EXISTS `seat_reservations` (
  `id` int NOT NULL AUTO_INCREMENT,
  `seat_id` int NOT NULL,
  `user_id` int NOT NULL,
  `flight_id` int NOT NULL,
  `status` enum('pending','confirmed') DEFAULT 'pending',
  `reserved_at` timestamp DEFAULT CURRENT_TIMESTAMP,
  `expires_at` timestamp NOT NULL,
  `created_at` timestamp DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `unique_seat_reservation` (`flight_id`, `seat_id`, `user_id`),
  KEY `flight_id` (`flight_id`),
  KEY `user_id` (`user_id`),
  KEY `seat_id` (`seat_id`),
  KEY `expires_at` (`expires_at`),
  CONSTRAINT `fk_seat_reservations_flight` FOREIGN KEY (`flight_id`) REFERENCES `flights` (`id`),
  CONSTRAINT `fk_seat_reservations_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`),
  CONSTRAINT `fk_seat_reservations_seat` FOREIGN KEY (`seat_id`) REFERENCES `seats` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- Add index for quick lookups by flight and status
ALTER TABLE `seat_reservations` ADD INDEX `idx_flight_status` (`flight_id`, `status`);

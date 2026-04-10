-- Red River Inventory — persistente Container (Spieler, Tasche, Kofferraum, Lager)
-- Ausführen in eurer MySQL-Datenbank (phpMyAdmin, HeidiSQL, CLI) oder die Tabelle
-- wird beim Resource-Start per oxmysql automatisch angelegt (siehe server/db.lua).

CREATE TABLE IF NOT EXISTS `rr_inv_containers` (
  `container_id` VARCHAR(128) NOT NULL,
  `max_weight` DOUBLE NOT NULL DEFAULT 24,
  `items_json` LONGTEXT NOT NULL,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`container_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `promo_items` (
  `id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
  `label` text NOT NULL,
  `active` integer DEFAULT true NOT NULL,
  `cycle_sent` integer DEFAULT false NOT NULL,
  `created_at` integer NOT NULL,
  `updated_at` integer NOT NULL,
  CONSTRAINT `promo_items_label_unique` UNIQUE(`label`)
);

CREATE TABLE `mention_aliases` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`kind` text NOT NULL,
	`alias` text NOT NULL,
	`normalized_alias` text NOT NULL,
	`target_id` text NOT NULL,
	`updated_by` text NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `mention_aliases_kind_normalized_unique` ON `mention_aliases` (`kind`,`normalized_alias`);
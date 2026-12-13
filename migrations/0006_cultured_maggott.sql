CREATE TABLE `content_items` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`key` text NOT NULL,
	`language` text NOT NULL,
	`text` text NOT NULL,
	`discord_text` text,
	`source_platform` text DEFAULT 'manual' NOT NULL,
	`source_guild_id` text,
	`source_channel_id` text,
	`source_message_id` text,
	`updated_by` text NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `content_items_key_language_unique` ON `content_items` (`key`,`language`);--> statement-breakpoint
CREATE TABLE `content_sources` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`key` text NOT NULL,
	`language` text NOT NULL,
	`platform` text DEFAULT 'discord' NOT NULL,
	`guild_id` text NOT NULL,
	`channel_id` text NOT NULL,
	`message_id` text NOT NULL,
	`enabled` integer DEFAULT true NOT NULL,
	`updated_by` text NOT NULL,
	`last_synced_at` integer,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `content_sources_key_language_unique` ON `content_sources` (`key`,`language`);--> statement-breakpoint
CREATE UNIQUE INDEX `content_sources_discord_message_unique` ON `content_sources` (`guild_id`,`channel_id`,`message_id`);
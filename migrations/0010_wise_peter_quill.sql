CREATE TABLE `profanity_settings` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`platform` text NOT NULL,
	`conversation_id` text NOT NULL,
	`enabled` integer DEFAULT false NOT NULL,
	`action` text DEFAULT 'delete_and_warn' NOT NULL,
	`max_strikes` integer DEFAULT 3 NOT NULL,
	`punishment` text DEFAULT 'kick' NOT NULL,
	`updated_by` text NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `profanity_settings_platform_conversation_unique` ON `profanity_settings` (`platform`,`conversation_id`);--> statement-breakpoint
CREATE TABLE `profanity_strikes` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`platform` text NOT NULL,
	`conversation_id` text NOT NULL,
	`user_id` text NOT NULL,
	`strikes_count` integer DEFAULT 1 NOT NULL,
	`last_strike_at` integer NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `profanity_strikes_user_unique` ON `profanity_strikes` (`platform`,`conversation_id`,`user_id`);--> statement-breakpoint
CREATE TABLE `profanity_words` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`word` text NOT NULL,
	`language` text DEFAULT 'all' NOT NULL,
	`severity` integer DEFAULT 1 NOT NULL,
	`created_by` text NOT NULL,
	`created_at` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `profanity_words_word_unique` ON `profanity_words` (`word`);
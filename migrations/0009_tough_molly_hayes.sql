CREATE TABLE `ghost_settings` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`group_jid` text NOT NULL,
	`enabled` integer DEFAULT false NOT NULL,
	`days` integer DEFAULT 7 NOT NULL,
	`activated_at` integer,
	`last_run_at` integer,
	`updated_by` text NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `ghost_settings_group_jid_unique` ON `ghost_settings` (`group_jid`);--> statement-breakpoint
CREATE TABLE `member_activity` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`group_jid` text NOT NULL,
	`participant_jid` text NOT NULL,
	`phone` text,
	`first_seen_at` integer NOT NULL,
	`last_message_at` integer,
	`messages_count` integer DEFAULT 0 NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `member_activity_group_participant_unique` ON `member_activity` (`group_jid`,`participant_jid`);
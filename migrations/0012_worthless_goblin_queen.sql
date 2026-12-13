CREATE TABLE `outreach_campaigns` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`ddd` text NOT NULL,
	`mode` text NOT NULL,
	`target_count` integer NOT NULL,
	`max_attempts` integer NOT NULL,
	`message_preview` text NOT NULL,
	`attempts_count` integer DEFAULT 0 NOT NULL,
	`valid_count` integer DEFAULT 0 NOT NULL,
	`invalid_count` integer DEFAULT 0 NOT NULL,
	`sent_count` integer DEFAULT 0 NOT NULL,
	`failed_count` integer DEFAULT 0 NOT NULL,
	`status` text NOT NULL,
	`stop_reason` text,
	`requested_by` text NOT NULL,
	`started_at` integer NOT NULL,
	`finished_at` integer
);
--> statement-breakpoint
CREATE TABLE `outreach_numbers` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`phone` text NOT NULL,
	`ddd` text NOT NULL,
	`jid` text,
	`status` text NOT NULL,
	`campaign_id` integer,
	`checked_at` integer NOT NULL,
	`sent_at` integer
);
--> statement-breakpoint
CREATE UNIQUE INDEX `outreach_numbers_phone_unique` ON `outreach_numbers` (`phone`);--> statement-breakpoint
CREATE UNIQUE INDEX `outreach_numbers_jid_unique` ON `outreach_numbers` (`jid`);--> statement-breakpoint
CREATE INDEX `outreach_numbers_ddd_idx` ON `outreach_numbers` (`ddd`);--> statement-breakpoint
CREATE INDEX `outreach_numbers_status_idx` ON `outreach_numbers` (`status`);
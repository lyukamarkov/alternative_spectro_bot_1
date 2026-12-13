CREATE TABLE `ai_chat_sessions` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`platform` text NOT NULL,
	`conversation_id` text NOT NULL,
	`chat_type` text DEFAULT 'group' NOT NULL,
	`account_name` text NOT NULL,
	`external_cid` text,
	`external_rid` text,
	`external_rcid` text,
	`messages_count` integer DEFAULT 0 NOT NULL,
	`blocked` integer DEFAULT false NOT NULL,
	`last_message_at` integer NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `ai_chat_sessions_platform_conv_account_unique` ON `ai_chat_sessions` (`platform`,`conversation_id`,`account_name`);
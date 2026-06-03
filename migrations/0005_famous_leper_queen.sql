CREATE TABLE `channels` (
  `id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
  `platform` text NOT NULL,
  `external_id` text NOT NULL,
  `guild_id` text,
  `name` text,
  `enabled` integer DEFAULT false NOT NULL,
  `language` text DEFAULT 'us' NOT NULL,
  `welcome_enabled` integer DEFAULT false NOT NULL,
  `updated_by` text NOT NULL,
  `created_at` integer NOT NULL,
  `updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `channels_platform_external_id_unique` ON `channels` (`platform`,`external_id`);
--> statement-breakpoint
INSERT INTO `channels` (
  `platform`,
  `external_id`,
  `guild_id`,
  `name`,
  `enabled`,
  `language`,
  `welcome_enabled`,
  `updated_by`,
  `created_at`,
  `updated_at`
)
SELECT
  'whatsapp',
  `jid`,
  NULL,
  `name`,
  `enabled`,
  `language`,
  `welcome_enabled`,
  `updated_by`,
  `created_at`,
  `updated_at`
FROM `groups`;

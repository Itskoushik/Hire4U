CREATE TABLE `extension_accounts` (
	`owner` text PRIMARY KEY NOT NULL,
	`revision` integer NOT NULL,
	`payload` blob NOT NULL
);

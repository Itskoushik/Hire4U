CREATE TABLE `versions` (
	`company` text NOT NULL,
	`revision` integer NOT NULL,
	`body` text NOT NULL,
	`stamp` text NOT NULL,
	PRIMARY KEY(`company`, `revision`)
);

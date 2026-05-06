CREATE TABLE `actions` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`matchId` text NOT NULL,
	`stateId` integer NOT NULL,
	`playerID` text NOT NULL,
	`moveType` text NOT NULL,
	`args` text,
	`turn` integer,
	`phase` text,
	`recorded_at` text DEFAULT (CURRENT_TIMESTAMP)
);
--> statement-breakpoint
CREATE UNIQUE INDEX `actions_matchId_stateId_unique` ON `actions` (`matchId`,`stateId`);--> statement-breakpoint
CREATE TABLE `bgio_state` (
	`matchId` text PRIMARY KEY NOT NULL,
	`state` text NOT NULL,
	`initialState` text,
	`metadata` text,
	`log` text,
	`updated_at` text DEFAULT (CURRENT_TIMESTAMP)
);

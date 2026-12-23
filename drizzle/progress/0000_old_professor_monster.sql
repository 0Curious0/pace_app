CREATE TABLE `categories` (
	`category_id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`description` text,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	CONSTRAINT "chk_categories_name" CHECK(length(trim("categories"."name")) > 0)
);
--> statement-breakpoint
CREATE TABLE `pomodoro_events` (
	`pomodoro_event_id` text PRIMARY KEY NOT NULL,
	`project_id` text,
	`start_at` integer NOT NULL,
	`end_at` integer NOT NULL,
	`outcome` text NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`project_id`) REFERENCES `projects`(`project_id`) ON UPDATE no action ON DELETE cascade,
	CONSTRAINT "chk_pomodoro_events_range" CHECK("pomodoro_events"."end_at" > "pomodoro_events"."start_at"),
	CONSTRAINT "chk_pomodoro_events_outcome" CHECK("pomodoro_events"."outcome" IN ('COMPLETED', 'INTERRUPTED'))
);
--> statement-breakpoint
CREATE INDEX `idx_pomodoro_events_start` ON `pomodoro_events` (`start_at`);--> statement-breakpoint
CREATE INDEX `idx_pomodoro_events_project` ON `pomodoro_events` (`project_id`);--> statement-breakpoint
CREATE TABLE `project_categories` (
	`project_id` text NOT NULL,
	`category_id` text NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	PRIMARY KEY(`project_id`, `category_id`),
	FOREIGN KEY (`project_id`) REFERENCES `projects`(`project_id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`category_id`) REFERENCES `categories`(`category_id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `idx_project_categories_category` ON `project_categories` (`category_id`);--> statement-breakpoint
CREATE TABLE `projects` (
	`project_id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`color` text NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	CONSTRAINT "chk_projects_name" CHECK(length(trim("projects"."name")) > 0),
	CONSTRAINT "chk_projects_color" CHECK("projects"."color" GLOB '#[0-9A-Fa-f][0-9A-Fa-f][0-9A-Fa-f][0-9A-Fa-f][0-9A-Fa-f][0-9A-Fa-f]')
);
--> statement-breakpoint
CREATE TABLE `time_sessions` (
	`time_session_id` text PRIMARY KEY NOT NULL,
	`project_id` text,
	`start_at` integer NOT NULL,
	`end_at` integer NOT NULL,
	`source_type` text NOT NULL,
	`pomodoro_event_id` text,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`project_id`) REFERENCES `projects`(`project_id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`pomodoro_event_id`) REFERENCES `pomodoro_events`(`pomodoro_event_id`) ON UPDATE no action ON DELETE cascade,
	CONSTRAINT "chk_time_sessions_range" CHECK("time_sessions"."end_at" > "time_sessions"."start_at"),
	CONSTRAINT "chk_time_sessions_source" CHECK("time_sessions"."source_type" IN ('MANUAL', 'REGULAR_TIMER', 'POMODORO')),
	CONSTRAINT "chk_time_sessions_pomodoro_link" CHECK(("time_sessions"."source_type" = 'POMODORO') = ("time_sessions"."pomodoro_event_id" IS NOT NULL))
);
--> statement-breakpoint
CREATE UNIQUE INDEX `uq_time_sessions_pomodoro_event` ON `time_sessions` (`pomodoro_event_id`);--> statement-breakpoint
CREATE INDEX `idx_time_sessions_start` ON `time_sessions` (`start_at`);--> statement-breakpoint
CREATE INDEX `idx_time_sessions_project_start` ON `time_sessions` (`project_id`,`start_at`);
CREATE TABLE `budgets` (
	`budget_id` text PRIMARY KEY NOT NULL,
	`category_id` text,
	`amount_minor` integer NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`category_id`) REFERENCES `categories`(`category_id`) ON UPDATE no action ON DELETE restrict,
	CONSTRAINT "chk_budgets_amount" CHECK("budgets"."amount_minor" > 0)
);
--> statement-breakpoint
CREATE UNIQUE INDEX `uq_budgets_overall` ON `budgets` ((1)) WHERE "budgets"."category_id" IS NULL;--> statement-breakpoint
CREATE UNIQUE INDEX `uq_budgets_category` ON `budgets` (`category_id`) WHERE "budgets"."category_id" IS NOT NULL;--> statement-breakpoint
CREATE TABLE `categories` (
	`category_id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`transaction_type` text NOT NULL,
	`is_system` integer DEFAULT false NOT NULL,
	`icon` text DEFAULT 'other' NOT NULL,
	`icon_color` text DEFAULT 'plum' NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	CONSTRAINT "chk_categories_type" CHECK("categories"."transaction_type" IN ('INCOME', 'EXPENSE')),
	CONSTRAINT "chk_categories_name" CHECK(length(trim("categories"."name")) > 0)
);
--> statement-breakpoint
CREATE UNIQUE INDEX `uq_categories_type_name` ON `categories` (`transaction_type`,`name`);--> statement-breakpoint
CREATE TABLE `due_transactions` (
	`due_transaction_id` text PRIMARY KEY NOT NULL,
	`from_person_id` text NOT NULL,
	`to_person_id` text NOT NULL,
	`amount_minor` integer NOT NULL,
	`description` text,
	`occurred_at` integer NOT NULL,
	`settled_at` integer,
	`shared_transaction_id` text,
	`settlement_transaction_id` text,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`from_person_id`) REFERENCES `people`(`person_id`) ON UPDATE no action ON DELETE restrict,
	FOREIGN KEY (`to_person_id`) REFERENCES `people`(`person_id`) ON UPDATE no action ON DELETE restrict,
	FOREIGN KEY (`shared_transaction_id`) REFERENCES `shared_transactions`(`shared_transaction_id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`settlement_transaction_id`) REFERENCES `transactions`(`transaction_id`) ON UPDATE no action ON DELETE set null,
	CONSTRAINT "chk_dues_amount" CHECK("due_transactions"."amount_minor" > 0),
	CONSTRAINT "chk_dues_distinct_people" CHECK("due_transactions"."from_person_id" <> "due_transactions"."to_person_id")
);
--> statement-breakpoint
CREATE INDEX `idx_dues_from_person` ON `due_transactions` (`from_person_id`);--> statement-breakpoint
CREATE INDEX `idx_dues_to_person` ON `due_transactions` (`to_person_id`);--> statement-breakpoint
CREATE INDEX `idx_dues_shared_transaction` ON `due_transactions` (`shared_transaction_id`);--> statement-breakpoint
CREATE INDEX `idx_dues_settlement_transaction` ON `due_transactions` (`settlement_transaction_id`);--> statement-breakpoint
CREATE TABLE `people` (
	`person_id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`is_current_user` integer DEFAULT false NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	CONSTRAINT "chk_people_name" CHECK(length(trim("people"."name")) > 0)
);
--> statement-breakpoint
CREATE UNIQUE INDEX `uq_people_current_user` ON `people` (`is_current_user`) WHERE "people"."is_current_user" = 1;--> statement-breakpoint
CREATE TABLE `recurring_transactions` (
	`recurring_transaction_id` text PRIMARY KEY NOT NULL,
	`amount_minor` integer NOT NULL,
	`transaction_type` text NOT NULL,
	`category_id` text NOT NULL,
	`description` text,
	`start_at` integer NOT NULL,
	`interval_value` integer NOT NULL,
	`interval_unit` text NOT NULL,
	`next_due_at` integer NOT NULL,
	`end_after_occurrences` integer,
	`end_date` integer,
	`occurrences_created` integer DEFAULT 0 NOT NULL,
	`is_active` integer DEFAULT true NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`category_id`) REFERENCES `categories`(`category_id`) ON UPDATE no action ON DELETE restrict,
	CONSTRAINT "chk_recurring_amount" CHECK("recurring_transactions"."amount_minor" > 0),
	CONSTRAINT "chk_recurring_type" CHECK("recurring_transactions"."transaction_type" IN ('INCOME', 'EXPENSE')),
	CONSTRAINT "chk_recurring_interval_value" CHECK("recurring_transactions"."interval_value" > 0),
	CONSTRAINT "chk_recurring_interval_unit" CHECK("recurring_transactions"."interval_unit" IN ('DAY', 'WEEK', 'MONTH')),
	CONSTRAINT "chk_recurring_end_after" CHECK("recurring_transactions"."end_after_occurrences" IS NULL OR "recurring_transactions"."end_after_occurrences" > 0),
	CONSTRAINT "chk_recurring_occurrences" CHECK("recurring_transactions"."occurrences_created" >= 0)
);
--> statement-breakpoint
CREATE INDEX `idx_recurring_next_due` ON `recurring_transactions` (`next_due_at`);--> statement-breakpoint
CREATE TABLE `shared_transaction_participants` (
	`shared_transaction_id` text NOT NULL,
	`person_id` text NOT NULL,
	`share_amount_minor` integer NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	PRIMARY KEY(`shared_transaction_id`, `person_id`),
	FOREIGN KEY (`shared_transaction_id`) REFERENCES `shared_transactions`(`shared_transaction_id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`person_id`) REFERENCES `people`(`person_id`) ON UPDATE no action ON DELETE restrict,
	CONSTRAINT "chk_shared_participants_share" CHECK("shared_transaction_participants"."share_amount_minor" > 0)
);
--> statement-breakpoint
CREATE INDEX `idx_shared_participants_person` ON `shared_transaction_participants` (`person_id`);--> statement-breakpoint
CREATE TABLE `shared_transactions` (
	`shared_transaction_id` text PRIMARY KEY NOT NULL,
	`total_amount_minor` integer NOT NULL,
	`occurred_at` integer NOT NULL,
	`description` text,
	`category_id` text NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`category_id`) REFERENCES `categories`(`category_id`) ON UPDATE no action ON DELETE restrict,
	CONSTRAINT "chk_shared_transactions_total" CHECK("shared_transactions"."total_amount_minor" > 0)
);
--> statement-breakpoint
CREATE TABLE `transactions` (
	`transaction_id` text PRIMARY KEY NOT NULL,
	`amount_minor` integer NOT NULL,
	`transaction_type` text NOT NULL,
	`occurred_at` integer NOT NULL,
	`category_id` text NOT NULL,
	`description` text,
	`recurring_transaction_id` text,
	`shared_transaction_id` text,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`category_id`) REFERENCES `categories`(`category_id`) ON UPDATE no action ON DELETE restrict,
	FOREIGN KEY (`recurring_transaction_id`) REFERENCES `recurring_transactions`(`recurring_transaction_id`) ON UPDATE no action ON DELETE set null,
	FOREIGN KEY (`shared_transaction_id`) REFERENCES `shared_transactions`(`shared_transaction_id`) ON UPDATE no action ON DELETE cascade,
	CONSTRAINT "chk_transactions_amount" CHECK("transactions"."amount_minor" > 0),
	CONSTRAINT "chk_transactions_type" CHECK("transactions"."transaction_type" IN ('INCOME', 'EXPENSE'))
);
--> statement-breakpoint
CREATE INDEX `idx_transactions_occurred_at` ON `transactions` (`occurred_at`);--> statement-breakpoint
CREATE INDEX `idx_transactions_category_date` ON `transactions` (`category_id`,`occurred_at`);--> statement-breakpoint
CREATE INDEX `idx_transactions_type_date` ON `transactions` (`transaction_type`,`occurred_at`);--> statement-breakpoint
CREATE INDEX `idx_transactions_shared` ON `transactions` (`shared_transaction_id`);--> statement-breakpoint
CREATE INDEX `idx_transactions_recurring` ON `transactions` (`recurring_transaction_id`);
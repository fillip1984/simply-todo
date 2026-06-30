CREATE TYPE "task_status" AS ENUM('backlog', 'in_progress', 'done');--> statement-breakpoint
CREATE TABLE "tasks" (
	"id" text PRIMARY KEY,
	"title" text NOT NULL,
	"description" text,
	"status" "task_status" DEFAULT 'backlog'::"task_status" NOT NULL,
	"position" integer NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX "tasks_status_idx" ON "tasks" ("status");--> statement-breakpoint
CREATE UNIQUE INDEX "tasks_status_position_unique" ON "tasks" ("status","position");
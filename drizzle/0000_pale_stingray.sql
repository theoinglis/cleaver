CREATE TABLE "meal_plan_entry_meta" (
	"mealie_entry_id" text PRIMARY KEY NOT NULL,
	"servings" real NOT NULL,
	"parent_entry_id" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX "meal_plan_entry_meta_parent_idx" ON "meal_plan_entry_meta" USING btree ("parent_entry_id");
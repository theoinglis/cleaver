CREATE TABLE "shopping_item_recipe_link" (
	"mealie_list_id" text NOT NULL,
	"food_name_lower" text NOT NULL,
	"mealie_recipe_id" text NOT NULL,
	"recipe_scale" real,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "shopping_item_recipe_link_mealie_list_id_food_name_lower_pk" PRIMARY KEY("mealie_list_id","food_name_lower")
);
--> statement-breakpoint
CREATE INDEX "shopping_item_recipe_link_list_idx" ON "shopping_item_recipe_link" USING btree ("mealie_list_id");
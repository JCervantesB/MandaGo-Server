ALTER TABLE "orders" ADD COLUMN "preferred_driver_id" text;--> statement-breakpoint
ALTER TABLE "orders" ADD COLUMN "offer_expires_at" timestamp;--> statement-breakpoint
ALTER TABLE "orders" ADD CONSTRAINT "orders_preferred_driver_id_user_id_fk" FOREIGN KEY ("preferred_driver_id") REFERENCES "public"."user"("id") ON DELETE no action ON UPDATE no action;
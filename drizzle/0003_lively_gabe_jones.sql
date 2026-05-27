CREATE TABLE "driver_locations" (
	"id" serial PRIMARY KEY NOT NULL,
	"driver_id" text NOT NULL,
	"order_id" integer NOT NULL,
	"lat" numeric NOT NULL,
	"lng" numeric NOT NULL,
	"accuracy" numeric,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "driver_locations" ADD CONSTRAINT "driver_locations_driver_id_user_id_fk" FOREIGN KEY ("driver_id") REFERENCES "public"."user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "driver_locations" ADD CONSTRAINT "driver_locations_order_id_orders_id_fk" FOREIGN KEY ("order_id") REFERENCES "public"."orders"("id") ON DELETE no action ON UPDATE no action;
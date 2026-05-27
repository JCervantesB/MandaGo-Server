ALTER TABLE "driver_locations" DROP CONSTRAINT "driver_locations_order_id_orders_id_fk";
--> statement-breakpoint
ALTER TABLE "driver_locations" ALTER COLUMN "order_id" DROP NOT NULL;
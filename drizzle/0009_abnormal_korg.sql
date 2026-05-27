ALTER TABLE "credit_topups" ADD COLUMN "provider" varchar(50) DEFAULT 'mock';--> statement-breakpoint
ALTER TABLE "credit_topups" ADD COLUMN "provider_transaction_id" varchar(255);--> statement-breakpoint
ALTER TABLE "driver_profiles" ADD COLUMN "street" varchar(255);--> statement-breakpoint
ALTER TABLE "driver_profiles" ADD COLUMN "street_number" varchar(20);--> statement-breakpoint
ALTER TABLE "driver_profiles" ADD COLUMN "postal_code" varchar(5);--> statement-breakpoint
ALTER TABLE "driver_profiles" ADD COLUMN "colony" varchar(255);--> statement-breakpoint
ALTER TABLE "driver_profiles" ADD COLUMN "city" varchar(255);--> statement-breakpoint
ALTER TABLE "driver_profiles" ADD COLUMN "state" varchar(255);--> statement-breakpoint
ALTER TABLE "driver_profiles" ADD COLUMN "vehicle_type" varchar(50);--> statement-breakpoint
ALTER TABLE "customer_profiles" ADD COLUMN "street" varchar(255);--> statement-breakpoint
ALTER TABLE "customer_profiles" ADD COLUMN "street_number" varchar(20);--> statement-breakpoint
ALTER TABLE "customer_profiles" ADD COLUMN "postal_code" varchar(5);--> statement-breakpoint
ALTER TABLE "customer_profiles" ADD COLUMN "colony" varchar(255);--> statement-breakpoint
ALTER TABLE "customer_profiles" ADD COLUMN "city" varchar(255);--> statement-breakpoint
ALTER TABLE "customer_profiles" ADD COLUMN "state" varchar(255);--> statement-breakpoint
ALTER TABLE "driver_profiles" DROP COLUMN "address";--> statement-breakpoint
ALTER TABLE "driver_profiles" DROP COLUMN "vehicle_insurance_url";--> statement-breakpoint
ALTER TABLE "customer_profiles" DROP COLUMN "address";
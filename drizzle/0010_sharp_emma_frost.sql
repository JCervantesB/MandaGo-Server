ALTER TABLE "orders" ADD COLUMN "public_id" varchar(8) NOT NULL;--> statement-breakpoint
ALTER TABLE "orders" ADD CONSTRAINT "orders_public_id_unique" UNIQUE("public_id");
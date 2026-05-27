CREATE TYPE "public"."incident_status" AS ENUM('abierta', 'en_proceso', 'resuelta');--> statement-breakpoint
CREATE TYPE "public"."receiver_relation" AS ENUM('cliente', 'familiar', 'vecino', 'otro');--> statement-breakpoint
CREATE TABLE "incidents" (
	"id" serial PRIMARY KEY NOT NULL,
	"order_id" integer NOT NULL,
	"code" varchar(20) NOT NULL,
	"title" varchar(100) NOT NULL,
	"description" varchar(1000) NOT NULL,
	"status" "incident_status" DEFAULT 'abierta' NOT NULL,
	"evidence_url" text,
	"created_by_user_id" text NOT NULL,
	"resolved_by_user_id" text,
	"resolution_note" varchar(1000),
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"resolved_at" timestamp
);
--> statement-breakpoint
ALTER TABLE "orders" ADD COLUMN "delivery_evidence_url" text;--> statement-breakpoint
ALTER TABLE "orders" ADD COLUMN "delivery_receiver_name" varchar(255);--> statement-breakpoint
ALTER TABLE "orders" ADD COLUMN "delivery_receiver_phone" varchar(20);--> statement-breakpoint
ALTER TABLE "orders" ADD COLUMN "delivery_receiver_relation" "receiver_relation";--> statement-breakpoint
ALTER TABLE "orders" ADD COLUMN "delivery_notes" varchar(1000);--> statement-breakpoint
ALTER TABLE "orders" ADD COLUMN "delivered_at" timestamp;--> statement-breakpoint
ALTER TABLE "incidents" ADD CONSTRAINT "incidents_order_id_orders_id_fk" FOREIGN KEY ("order_id") REFERENCES "public"."orders"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "incidents" ADD CONSTRAINT "incidents_created_by_user_id_user_id_fk" FOREIGN KEY ("created_by_user_id") REFERENCES "public"."user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "incidents" ADD CONSTRAINT "incidents_resolved_by_user_id_user_id_fk" FOREIGN KEY ("resolved_by_user_id") REFERENCES "public"."user"("id") ON DELETE no action ON UPDATE no action;
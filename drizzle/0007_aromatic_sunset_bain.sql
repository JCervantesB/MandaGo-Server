CREATE TYPE "public"."product_collection_status" AS ENUM('no_aplica', 'pendiente', 'cobrado', 'fallido');--> statement-breakpoint
CREATE TYPE "public"."product_payment_mode" AS ENUM('sin_cobro', 'prepago', 'digital_previo', 'cod');--> statement-breakpoint
CREATE TYPE "public"."settlement_status" AS ENUM('no_aplica', 'pendiente', 'conciliado');--> statement-breakpoint
CREATE TABLE "product_payments" (
	"id" serial PRIMARY KEY NOT NULL,
	"order_id" integer NOT NULL,
	"mode" "product_payment_mode" NOT NULL,
	"amount_mxn" integer,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "product_payments_order_id_unique" UNIQUE("order_id")
);
--> statement-breakpoint
CREATE TABLE "settlement_adjustments" (
	"id" serial PRIMARY KEY NOT NULL,
	"settlement_record_id" integer NOT NULL,
	"amount_mxn" integer NOT NULL,
	"reason" varchar(500) NOT NULL,
	"created_by_user_id" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "settlement_records" (
	"id" serial PRIMARY KEY NOT NULL,
	"order_id" integer NOT NULL,
	"status" "settlement_status" DEFAULT 'pendiente' NOT NULL,
	"expected_amount_mxn" integer,
	"collected_amount_mxn" integer,
	"collection_evidence_url" text,
	"collected_at" timestamp,
	"collected_by_user_id" text,
	"settled_at" timestamp,
	"settled_by_user_id" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "settlement_records_order_id_unique" UNIQUE("order_id")
);
--> statement-breakpoint
ALTER TABLE "orders" ADD COLUMN "product_amount_mxn" integer;--> statement-breakpoint
ALTER TABLE "orders" ADD COLUMN "product_payment_mode" "product_payment_mode" DEFAULT 'sin_cobro' NOT NULL;--> statement-breakpoint
ALTER TABLE "orders" ADD COLUMN "product_collection_status" "product_collection_status" DEFAULT 'no_aplica' NOT NULL;--> statement-breakpoint
ALTER TABLE "orders" ADD COLUMN "settlement_status" "settlement_status" DEFAULT 'no_aplica' NOT NULL;--> statement-breakpoint
ALTER TABLE "product_payments" ADD CONSTRAINT "product_payments_order_id_orders_id_fk" FOREIGN KEY ("order_id") REFERENCES "public"."orders"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "settlement_adjustments" ADD CONSTRAINT "settlement_adjustments_settlement_record_id_settlement_records_id_fk" FOREIGN KEY ("settlement_record_id") REFERENCES "public"."settlement_records"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "settlement_adjustments" ADD CONSTRAINT "settlement_adjustments_created_by_user_id_user_id_fk" FOREIGN KEY ("created_by_user_id") REFERENCES "public"."user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "settlement_records" ADD CONSTRAINT "settlement_records_order_id_orders_id_fk" FOREIGN KEY ("order_id") REFERENCES "public"."orders"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "settlement_records" ADD CONSTRAINT "settlement_records_collected_by_user_id_user_id_fk" FOREIGN KEY ("collected_by_user_id") REFERENCES "public"."user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "settlement_records" ADD CONSTRAINT "settlement_records_settled_by_user_id_user_id_fk" FOREIGN KEY ("settled_by_user_id") REFERENCES "public"."user"("id") ON DELETE no action ON UPDATE no action;
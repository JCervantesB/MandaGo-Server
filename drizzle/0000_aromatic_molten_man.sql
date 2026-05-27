CREATE TYPE "public"."order_status" AS ENUM('creado', 'asignado', 'aceptado', 'en_recorrido', 'recogido', 'en_entrega', 'entregado', 'incidencia', 'cancelado');--> statement-breakpoint
CREATE TYPE "public"."package_size" AS ENUM('chico', 'mediano', 'grande');--> statement-breakpoint
CREATE TYPE "public"."priority" AS ENUM('normal', 'express', 'urgente');--> statement-breakpoint
CREATE TYPE "public"."producto_estado" AS ENUM('sin_costo', 'pendiente_cobro', 'cobrado');--> statement-breakpoint
CREATE TYPE "public"."role" AS ENUM('admin', 'cliente', 'repartidor');--> statement-breakpoint
CREATE TYPE "public"."transaction_type" AS ENUM('topup', 'service_charge', 'acceptance_fee', 'delivery_earning', 'refund');--> statement-breakpoint
CREATE TYPE "public"."user_status" AS ENUM('pendiente_verificacion', 'activo', 'deshabilitado');--> statement-breakpoint
CREATE TABLE "account" (
	"id" text PRIMARY KEY NOT NULL,
	"account_id" text NOT NULL,
	"provider_id" text NOT NULL,
	"user_id" text NOT NULL,
	"access_token" text,
	"refresh_token" text,
	"id_token" text,
	"access_token_expires_at" timestamp,
	"refresh_token_expires_at" timestamp,
	"scope" text,
	"password" text,
	"created_at" timestamp NOT NULL,
	"updated_at" timestamp NOT NULL
);
--> statement-breakpoint
CREATE TABLE "order_events" (
	"id" serial PRIMARY KEY NOT NULL,
	"order_id" integer NOT NULL,
	"evento" varchar(255),
	"estado_anterior" varchar(50),
	"estado_nuevo" varchar(50),
	"user_id" text,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "orders" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"driver_id" text,
	"origin_address" varchar(500),
	"origin_lat" numeric,
	"origin_lng" numeric,
	"dest_address" varchar(500),
	"dest_lat" numeric,
	"dest_lng" numeric,
	"dest_name" varchar(255),
	"dest_phone" varchar(20),
	"package_description" varchar(500),
	"package_size" "package_size",
	"package_weight" varchar(100),
	"package_dimensions" varchar(100),
	"priority" "priority" DEFAULT 'normal',
	"producto_monto" numeric,
	"producto_estado" "producto_estado" DEFAULT 'sin_costo',
	"status" "order_status" DEFAULT 'creado' NOT NULL,
	"service_fee" integer DEFAULT 50,
	"driver_earning" integer DEFAULT 35,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "session" (
	"id" text PRIMARY KEY NOT NULL,
	"expires_at" timestamp NOT NULL,
	"token" text NOT NULL,
	"created_at" timestamp NOT NULL,
	"updated_at" timestamp NOT NULL,
	"ip_address" text,
	"user_agent" text,
	"user_id" text NOT NULL,
	CONSTRAINT "session_token_unique" UNIQUE("token")
);
--> statement-breakpoint
CREATE TABLE "user" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"email" text NOT NULL,
	"email_verified" boolean NOT NULL,
	"image" text,
	"created_at" timestamp NOT NULL,
	"updated_at" timestamp NOT NULL,
	"role" "role" DEFAULT 'cliente' NOT NULL,
	"phone" varchar(20),
	"status" "user_status" DEFAULT 'pendiente_verificacion' NOT NULL,
	CONSTRAINT "user_email_unique" UNIQUE("email")
);
--> statement-breakpoint
CREATE TABLE "verification" (
	"id" text PRIMARY KEY NOT NULL,
	"identifier" text NOT NULL,
	"value" text NOT NULL,
	"expires_at" timestamp NOT NULL,
	"created_at" timestamp,
	"updated_at" timestamp
);
--> statement-breakpoint
CREATE TABLE "wallet_transactions" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"tipo" "transaction_type" NOT NULL,
	"monto" integer NOT NULL,
	"order_id" integer,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "account" ADD CONSTRAINT "account_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "order_events" ADD CONSTRAINT "order_events_order_id_orders_id_fk" FOREIGN KEY ("order_id") REFERENCES "public"."orders"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "order_events" ADD CONSTRAINT "order_events_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "orders" ADD CONSTRAINT "orders_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "orders" ADD CONSTRAINT "orders_driver_id_user_id_fk" FOREIGN KEY ("driver_id") REFERENCES "public"."user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "session" ADD CONSTRAINT "session_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "wallet_transactions" ADD CONSTRAINT "wallet_transactions_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "wallet_transactions" ADD CONSTRAINT "wallet_transactions_order_id_orders_id_fk" FOREIGN KEY ("order_id") REFERENCES "public"."orders"("id") ON DELETE no action ON UPDATE no action;
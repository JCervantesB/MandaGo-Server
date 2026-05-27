CREATE TYPE "public"."user_document_type" AS ENUM('rfc', 'empresa_respaldo', 'ine', 'licencia', 'seguro', 'vehiculo_foto', 'antecedentes');--> statement-breakpoint
CREATE TABLE "user_documents" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"type" "user_document_type" NOT NULL,
	"url" text NOT NULL,
	"mime_type" varchar(100),
	"file_name" varchar(255),
	"size_bytes" integer,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "user_documents" ADD CONSTRAINT "user_documents_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "user_documents_unique" ON "user_documents" USING btree ("user_id","type");
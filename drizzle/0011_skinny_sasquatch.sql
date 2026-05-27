CREATE TABLE "service_fees" (
	"id" serial PRIMARY KEY NOT NULL,
	"priority" varchar(20) NOT NULL,
	"credits" integer NOT NULL,
	"label" varchar(50) NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"updated_by_user_id" text,
	CONSTRAINT "service_fees_priority_unique" UNIQUE("priority")
);
--> statement-breakpoint
ALTER TABLE "service_fees" ADD CONSTRAINT "service_fees_updated_by_user_id_user_id_fk" FOREIGN KEY ("updated_by_user_id") REFERENCES "public"."user"("id") ON DELETE no action ON UPDATE no action;
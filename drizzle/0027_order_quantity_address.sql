DROP INDEX "orders_listing_buyer_idx";--> statement-breakpoint
ALTER TABLE "orders" ADD COLUMN "seq" integer DEFAULT 1 NOT NULL;--> statement-breakpoint
ALTER TABLE "orders" ADD COLUMN "quantity" integer DEFAULT 1 NOT NULL;--> statement-breakpoint
ALTER TABLE "orders" ADD COLUMN "delivery_address" text DEFAULT '' NOT NULL;--> statement-breakpoint
CREATE UNIQUE INDEX "orders_listing_buyer_seq_idx" ON "orders" USING btree ("listing_id","buyer_id","seq");
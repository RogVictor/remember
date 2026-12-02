import { type MigrateUpArgs, type MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_product_categories_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__product_categories_v_version_status" AS ENUM('draft', 'published');
  CREATE TABLE "products_specifications" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"value" varchar
  );
  
  CREATE TABLE "products_option_groups_choices" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar
  );
  
  CREATE TABLE "products_option_groups" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"required" boolean,
  	"visible" boolean DEFAULT true
  );
  
  CREATE TABLE "_products_v_version_specifications" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"value" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_products_v_version_option_groups_choices" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_products_v_version_option_groups" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"required" boolean,
  	"visible" boolean DEFAULT true,
  	"_uuid" varchar
  );
  
  CREATE TABLE "product_categories_faq" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"question" varchar,
  	"answer" varchar
  );
  
  CREATE TABLE "product_categories" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"slug" varchar,
  	"seed_key" varchar,
  	"summary" varchar,
  	"intro" varchar,
  	"image_id" integer,
  	"sort_order" numeric DEFAULT 0,
  	"visible" boolean DEFAULT true,
  	"seo_text" varchar,
  	"seo_title" varchar,
  	"seo_description" varchar,
  	"og_image_id" integer,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_product_categories_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "product_categories_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"product_categories_id" integer
  );
  
  CREATE TABLE "_product_categories_v_version_faq" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"question" varchar,
  	"answer" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_product_categories_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_title" varchar,
  	"version_slug" varchar,
  	"version_seed_key" varchar,
  	"version_summary" varchar,
  	"version_intro" varchar,
  	"version_image_id" integer,
  	"version_sort_order" numeric DEFAULT 0,
  	"version_visible" boolean DEFAULT true,
  	"version_seo_text" varchar,
  	"version_seo_title" varchar,
  	"version_seo_description" varchar,
  	"version_og_image_id" integer,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__product_categories_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  CREATE TABLE "_product_categories_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"product_categories_id" integer
  );
  
  ALTER TYPE "enum_products_price_type" RENAME TO "enum_products_price_type_old";
  CREATE TYPE "enum_products_price_type" AS ENUM ('fixed','range','on-request','from','on_request');
  ALTER TABLE "products" ALTER COLUMN "price_type" DROP DEFAULT;
  ALTER TABLE "products" ALTER COLUMN "price_type" TYPE "enum_products_price_type" USING "price_type"::text::"enum_products_price_type";
  ALTER TABLE "products" ALTER COLUMN "price_type" SET DEFAULT 'on_request';
  DROP TYPE "enum_products_price_type_old";
  ALTER TYPE "enum__products_v_version_price_type" RENAME TO "enum__products_v_version_price_type_old";
  CREATE TYPE "enum__products_v_version_price_type" AS ENUM ('fixed','range','on-request','from','on_request');
  ALTER TABLE "_products_v" ALTER COLUMN "version_price_type" DROP DEFAULT;
  ALTER TABLE "_products_v" ALTER COLUMN "version_price_type" TYPE "enum__products_v_version_price_type" USING "version_price_type"::text::"enum__products_v_version_price_type";
  ALTER TABLE "_products_v" ALTER COLUMN "version_price_type" SET DEFAULT 'on_request';
  DROP TYPE "enum__products_v_version_price_type_old";
  ALTER TABLE "products" ADD COLUMN "product_category_id" integer;
  ALTER TABLE "products" ADD COLUMN "main_image_id" integer;
  ALTER TABLE "products" ADD COLUMN "needs_image" boolean;
  ALTER TABLE "products" ADD COLUMN "sku" varchar;
  ALTER TABLE "products" ADD COLUMN "recommended" boolean;
  ALTER TABLE "products" ADD COLUMN "seed_key" varchar;
  ALTER TABLE "products" ADD COLUMN "starting_price" numeric;
  ALTER TABLE "_products_v" ADD COLUMN "version_product_category_id" integer;
  ALTER TABLE "_products_v" ADD COLUMN "version_main_image_id" integer;
  ALTER TABLE "_products_v" ADD COLUMN "version_needs_image" boolean;
  ALTER TABLE "_products_v" ADD COLUMN "version_sku" varchar;
  ALTER TABLE "_products_v" ADD COLUMN "version_recommended" boolean;
  ALTER TABLE "_products_v" ADD COLUMN "version_seed_key" varchar;
  ALTER TABLE "_products_v" ADD COLUMN "version_starting_price" numeric;
  ALTER TABLE "leads" ADD COLUMN "product_snapshot" jsonb;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "product_categories_id" integer;
  ALTER TABLE "products_specifications" ADD CONSTRAINT "products_specifications_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."products"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "products_option_groups_choices" ADD CONSTRAINT "products_option_groups_choices_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."products_option_groups"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "products_option_groups" ADD CONSTRAINT "products_option_groups_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."products"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_products_v_version_specifications" ADD CONSTRAINT "_products_v_version_specifications_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_products_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_products_v_version_option_groups_choices" ADD CONSTRAINT "_products_v_version_option_groups_choices_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_products_v_version_option_groups"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_products_v_version_option_groups" ADD CONSTRAINT "_products_v_version_option_groups_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_products_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "product_categories_faq" ADD CONSTRAINT "product_categories_faq_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."product_categories"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "product_categories" ADD CONSTRAINT "product_categories_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "product_categories" ADD CONSTRAINT "product_categories_og_image_id_media_id_fk" FOREIGN KEY ("og_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "product_categories_rels" ADD CONSTRAINT "product_categories_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."product_categories"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "product_categories_rels" ADD CONSTRAINT "product_categories_rels_product_categories_fk" FOREIGN KEY ("product_categories_id") REFERENCES "public"."product_categories"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_product_categories_v_version_faq" ADD CONSTRAINT "_product_categories_v_version_faq_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_product_categories_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_product_categories_v" ADD CONSTRAINT "_product_categories_v_parent_id_product_categories_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."product_categories"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_product_categories_v" ADD CONSTRAINT "_product_categories_v_version_image_id_media_id_fk" FOREIGN KEY ("version_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_product_categories_v" ADD CONSTRAINT "_product_categories_v_version_og_image_id_media_id_fk" FOREIGN KEY ("version_og_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_product_categories_v_rels" ADD CONSTRAINT "_product_categories_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_product_categories_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_product_categories_v_rels" ADD CONSTRAINT "_product_categories_v_rels_product_categories_fk" FOREIGN KEY ("product_categories_id") REFERENCES "public"."product_categories"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "products_specifications_order_idx" ON "products_specifications" USING btree ("_order");
  CREATE INDEX "products_specifications_parent_id_idx" ON "products_specifications" USING btree ("_parent_id");
  CREATE INDEX "products_option_groups_choices_order_idx" ON "products_option_groups_choices" USING btree ("_order");
  CREATE INDEX "products_option_groups_choices_parent_id_idx" ON "products_option_groups_choices" USING btree ("_parent_id");
  CREATE INDEX "products_option_groups_order_idx" ON "products_option_groups" USING btree ("_order");
  CREATE INDEX "products_option_groups_parent_id_idx" ON "products_option_groups" USING btree ("_parent_id");
  CREATE INDEX "_products_v_version_specifications_order_idx" ON "_products_v_version_specifications" USING btree ("_order");
  CREATE INDEX "_products_v_version_specifications_parent_id_idx" ON "_products_v_version_specifications" USING btree ("_parent_id");
  CREATE INDEX "_products_v_version_option_groups_choices_order_idx" ON "_products_v_version_option_groups_choices" USING btree ("_order");
  CREATE INDEX "_products_v_version_option_groups_choices_parent_id_idx" ON "_products_v_version_option_groups_choices" USING btree ("_parent_id");
  CREATE INDEX "_products_v_version_option_groups_order_idx" ON "_products_v_version_option_groups" USING btree ("_order");
  CREATE INDEX "_products_v_version_option_groups_parent_id_idx" ON "_products_v_version_option_groups" USING btree ("_parent_id");
  CREATE INDEX "product_categories_faq_order_idx" ON "product_categories_faq" USING btree ("_order");
  CREATE INDEX "product_categories_faq_parent_id_idx" ON "product_categories_faq" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "product_categories_slug_idx" ON "product_categories" USING btree ("slug");
  CREATE UNIQUE INDEX "product_categories_seed_key_idx" ON "product_categories" USING btree ("seed_key");
  CREATE INDEX "product_categories_image_idx" ON "product_categories" USING btree ("image_id");
  CREATE INDEX "product_categories_og_image_idx" ON "product_categories" USING btree ("og_image_id");
  CREATE INDEX "product_categories_updated_at_idx" ON "product_categories" USING btree ("updated_at");
  CREATE INDEX "product_categories_created_at_idx" ON "product_categories" USING btree ("created_at");
  CREATE INDEX "product_categories__status_idx" ON "product_categories" USING btree ("_status");
  CREATE INDEX "product_categories_rels_order_idx" ON "product_categories_rels" USING btree ("order");
  CREATE INDEX "product_categories_rels_parent_idx" ON "product_categories_rels" USING btree ("parent_id");
  CREATE INDEX "product_categories_rels_path_idx" ON "product_categories_rels" USING btree ("path");
  CREATE INDEX "product_categories_rels_product_categories_id_idx" ON "product_categories_rels" USING btree ("product_categories_id");
  CREATE INDEX "_product_categories_v_version_faq_order_idx" ON "_product_categories_v_version_faq" USING btree ("_order");
  CREATE INDEX "_product_categories_v_version_faq_parent_id_idx" ON "_product_categories_v_version_faq" USING btree ("_parent_id");
  CREATE INDEX "_product_categories_v_parent_idx" ON "_product_categories_v" USING btree ("parent_id");
  CREATE INDEX "_product_categories_v_version_version_slug_idx" ON "_product_categories_v" USING btree ("version_slug");
  CREATE INDEX "_product_categories_v_version_version_seed_key_idx" ON "_product_categories_v" USING btree ("version_seed_key");
  CREATE INDEX "_product_categories_v_version_version_image_idx" ON "_product_categories_v" USING btree ("version_image_id");
  CREATE INDEX "_product_categories_v_version_version_og_image_idx" ON "_product_categories_v" USING btree ("version_og_image_id");
  CREATE INDEX "_product_categories_v_version_version_updated_at_idx" ON "_product_categories_v" USING btree ("version_updated_at");
  CREATE INDEX "_product_categories_v_version_version_created_at_idx" ON "_product_categories_v" USING btree ("version_created_at");
  CREATE INDEX "_product_categories_v_version_version__status_idx" ON "_product_categories_v" USING btree ("version__status");
  CREATE INDEX "_product_categories_v_created_at_idx" ON "_product_categories_v" USING btree ("created_at");
  CREATE INDEX "_product_categories_v_updated_at_idx" ON "_product_categories_v" USING btree ("updated_at");
  CREATE INDEX "_product_categories_v_latest_idx" ON "_product_categories_v" USING btree ("latest");
  CREATE INDEX "_product_categories_v_rels_order_idx" ON "_product_categories_v_rels" USING btree ("order");
  CREATE INDEX "_product_categories_v_rels_parent_idx" ON "_product_categories_v_rels" USING btree ("parent_id");
  CREATE INDEX "_product_categories_v_rels_path_idx" ON "_product_categories_v_rels" USING btree ("path");
  CREATE INDEX "_product_categories_v_rels_product_categories_id_idx" ON "_product_categories_v_rels" USING btree ("product_categories_id");
  ALTER TABLE "products" ADD CONSTRAINT "products_product_category_id_product_categories_id_fk" FOREIGN KEY ("product_category_id") REFERENCES "public"."product_categories"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "products" ADD CONSTRAINT "products_main_image_id_media_id_fk" FOREIGN KEY ("main_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_products_v" ADD CONSTRAINT "_products_v_version_product_category_id_product_categories_id_fk" FOREIGN KEY ("version_product_category_id") REFERENCES "public"."product_categories"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_products_v" ADD CONSTRAINT "_products_v_version_main_image_id_media_id_fk" FOREIGN KEY ("version_main_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_product_categories_fk" FOREIGN KEY ("product_categories_id") REFERENCES "public"."product_categories"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "products_product_category_idx" ON "products" USING btree ("product_category_id");
  CREATE INDEX "products_main_image_idx" ON "products" USING btree ("main_image_id");
  CREATE UNIQUE INDEX "products_seed_key_idx" ON "products" USING btree ("seed_key");
  CREATE INDEX "_products_v_version_version_product_category_idx" ON "_products_v" USING btree ("version_product_category_id");
  CREATE INDEX "_products_v_version_version_main_image_idx" ON "_products_v" USING btree ("version_main_image_id");
  CREATE INDEX "_products_v_version_version_seed_key_idx" ON "_products_v" USING btree ("version_seed_key");
  CREATE INDEX "payload_locked_documents_rels_product_categories_id_idx" ON "payload_locked_documents_rels" USING btree ("product_categories_id");`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
  DELETE FROM payload_kv WHERE key='ritualgroup24.products.seed.v1';
   ALTER TABLE "products_specifications" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "products_option_groups_choices" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "products_option_groups" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_products_v_version_specifications" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_products_v_version_option_groups_choices" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_products_v_version_option_groups" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "product_categories_faq" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "product_categories" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "product_categories_rels" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_product_categories_v_version_faq" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_product_categories_v" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_product_categories_v_rels" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "products_specifications" CASCADE;
  DROP TABLE "products_option_groups_choices" CASCADE;
  DROP TABLE "products_option_groups" CASCADE;
  DROP TABLE "_products_v_version_specifications" CASCADE;
  DROP TABLE "_products_v_version_option_groups_choices" CASCADE;
  DROP TABLE "_products_v_version_option_groups" CASCADE;
  DROP TABLE "product_categories_faq" CASCADE;
  DROP TABLE "product_categories" CASCADE;
  DROP TABLE "product_categories_rels" CASCADE;
  DROP TABLE "_product_categories_v_version_faq" CASCADE;
  DROP TABLE "_product_categories_v" CASCADE;
  DROP TABLE "_product_categories_v_rels" CASCADE;
  ALTER TABLE "products" DROP CONSTRAINT IF EXISTS "products_product_category_id_product_categories_id_fk";
  
  ALTER TABLE "products" DROP CONSTRAINT IF EXISTS "products_main_image_id_media_id_fk";
  
  ALTER TABLE "_products_v" DROP CONSTRAINT IF EXISTS "_products_v_version_product_category_id_product_categories_id_fk";
  
  ALTER TABLE "_products_v" DROP CONSTRAINT IF EXISTS "_products_v_version_main_image_id_media_id_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT IF EXISTS "payload_locked_documents_rels_product_categories_fk";
  
  ALTER TABLE "products" ALTER COLUMN "price_type" SET DATA TYPE text;
  UPDATE "products" SET "price_type"='on-request' WHERE "price_type" IN ('from','on_request');
  ALTER TABLE "products" ALTER COLUMN "price_type" SET DEFAULT 'on-request'::text;
  DROP TYPE "public"."enum_products_price_type";
  CREATE TYPE "public"."enum_products_price_type" AS ENUM('fixed', 'range', 'on-request');
  ALTER TABLE "products" ALTER COLUMN "price_type" SET DEFAULT 'on-request'::"public"."enum_products_price_type";
  ALTER TABLE "products" ALTER COLUMN "price_type" SET DATA TYPE "public"."enum_products_price_type" USING "price_type"::"public"."enum_products_price_type";
  ALTER TABLE "_products_v" ALTER COLUMN "version_price_type" SET DATA TYPE text;
  UPDATE "_products_v" SET "version_price_type"='on-request' WHERE "version_price_type" IN ('from','on_request');
  ALTER TABLE "_products_v" ALTER COLUMN "version_price_type" SET DEFAULT 'on-request'::text;
  DROP TYPE "public"."enum__products_v_version_price_type";
  CREATE TYPE "public"."enum__products_v_version_price_type" AS ENUM('fixed', 'range', 'on-request');
  ALTER TABLE "_products_v" ALTER COLUMN "version_price_type" SET DEFAULT 'on-request'::"public"."enum__products_v_version_price_type";
  ALTER TABLE "_products_v" ALTER COLUMN "version_price_type" SET DATA TYPE "public"."enum__products_v_version_price_type" USING "version_price_type"::"public"."enum__products_v_version_price_type";
  DROP INDEX "products_product_category_idx";
  DROP INDEX "products_main_image_idx";
  DROP INDEX "products_seed_key_idx";
  DROP INDEX "_products_v_version_version_product_category_idx";
  DROP INDEX "_products_v_version_version_main_image_idx";
  DROP INDEX "_products_v_version_version_seed_key_idx";
  DROP INDEX "payload_locked_documents_rels_product_categories_id_idx";
  ALTER TABLE "products" DROP COLUMN "product_category_id";
  ALTER TABLE "products" DROP COLUMN "main_image_id";
  ALTER TABLE "products" DROP COLUMN "needs_image";
  ALTER TABLE "products" DROP COLUMN "sku";
  ALTER TABLE "products" DROP COLUMN "recommended";
  ALTER TABLE "products" DROP COLUMN "seed_key";
  ALTER TABLE "products" DROP COLUMN "starting_price";
  ALTER TABLE "_products_v" DROP COLUMN "version_product_category_id";
  ALTER TABLE "_products_v" DROP COLUMN "version_main_image_id";
  ALTER TABLE "_products_v" DROP COLUMN "version_needs_image";
  ALTER TABLE "_products_v" DROP COLUMN "version_sku";
  ALTER TABLE "_products_v" DROP COLUMN "version_recommended";
  ALTER TABLE "_products_v" DROP COLUMN "version_seed_key";
  ALTER TABLE "_products_v" DROP COLUMN "version_starting_price";
  ALTER TABLE "leads" DROP COLUMN "product_snapshot";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "product_categories_id";
  DROP TYPE "public"."enum_product_categories_status";
  DROP TYPE "public"."enum__product_categories_v_version_status";`)
}

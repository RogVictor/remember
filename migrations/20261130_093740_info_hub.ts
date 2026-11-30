import { type MigrateUpArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_site_seo_blocks_info_guide_scenarios_icon" AS ENUM('House', 'Hospital', 'Plane', 'HeartHandshake', 'ReceiptText', 'Clock', 'ClipboardCheck', 'Wallet', 'MapPin', 'Flower2', 'Flame', 'FileText', 'Package', 'Truck', 'Church', 'Landmark', 'Utensils');
  CREATE TYPE "public"."enum_site_seo_blocks_info_guide_scenarios_situation" AS ENUM('home', 'hospital', 'outside', 'away');
  CREATE TYPE "public"."enum__site_seo_v_blocks_info_guide_scenarios_icon" AS ENUM('House', 'Hospital', 'Plane', 'HeartHandshake', 'ReceiptText', 'Clock', 'ClipboardCheck', 'Wallet', 'MapPin', 'Flower2', 'Flame', 'FileText', 'Package', 'Truck', 'Church', 'Landmark', 'Utensils');
  CREATE TYPE "public"."enum__site_seo_v_blocks_info_guide_scenarios_situation" AS ENUM('home', 'hospital', 'outside', 'away');
  CREATE TYPE "public"."enum_info_articles_target_type" AS ENUM('page', 'service', 'serviceCategory', 'product', 'route');
  CREATE TYPE "public"."enum_info_articles_route" AS ENUM('/chto-delat-esli-umer-chelovek', '/', '/services', '/funeral', '/products', '/prices', '/about', '/faq', '/contacts', '/legal');
  CREATE TYPE "public"."enum_info_articles_situation" AS ENUM('home', 'hospital', 'outside', 'away');
  CREATE TYPE "public"."enum_info_articles_format" AS ENUM('burial', 'cremation');
  CREATE TYPE "public"."enum_info_articles_icon" AS ENUM('House', 'Hospital', 'Plane', 'HeartHandshake', 'ReceiptText', 'Clock', 'ClipboardCheck', 'Wallet', 'MapPin', 'Flower2', 'Flame', 'FileText', 'Package', 'Truck', 'Church', 'Landmark', 'Utensils');
  CREATE TYPE "public"."enum__info_articles_v_version_target_type" AS ENUM('page', 'service', 'serviceCategory', 'product', 'route');
  CREATE TYPE "public"."enum__info_articles_v_version_route" AS ENUM('/chto-delat-esli-umer-chelovek', '/', '/services', '/funeral', '/products', '/prices', '/about', '/faq', '/contacts', '/legal');
  CREATE TYPE "public"."enum__info_articles_v_version_situation" AS ENUM('home', 'hospital', 'outside', 'away');
  CREATE TYPE "public"."enum__info_articles_v_version_format" AS ENUM('burial', 'cremation');
  CREATE TYPE "public"."enum__info_articles_v_version_icon" AS ENUM('House', 'Hospital', 'Plane', 'HeartHandshake', 'ReceiptText', 'Clock', 'ClipboardCheck', 'Wallet', 'MapPin', 'Flower2', 'Flame', 'FileText', 'Package', 'Truck', 'Church', 'Landmark', 'Utensils');
  CREATE TYPE "public"."enum_info_categories_icon" AS ENUM('House', 'Hospital', 'Plane', 'HeartHandshake', 'ReceiptText', 'Clock', 'ClipboardCheck', 'Wallet', 'MapPin', 'Flower2', 'Flame', 'FileText', 'Package', 'Truck', 'Church', 'Landmark', 'Utensils');
  CREATE TYPE "public"."enum_info_categories_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__info_categories_v_version_icon" AS ENUM('House', 'Hospital', 'Plane', 'HeartHandshake', 'ReceiptText', 'Clock', 'ClipboardCheck', 'Wallet', 'MapPin', 'Flower2', 'Flame', 'FileText', 'Package', 'Truck', 'Church', 'Landmark', 'Utensils');
  CREATE TYPE "public"."enum__info_categories_v_version_status" AS ENUM('draft', 'published');
  ALTER TYPE "public"."enum_site_seo_blocks_benefits_items_icon" ADD VALUE 'House' BEFORE 'HeartHandshake';
  ALTER TYPE "public"."enum_site_seo_blocks_benefits_items_icon" ADD VALUE 'Hospital' BEFORE 'HeartHandshake';
  ALTER TYPE "public"."enum_site_seo_blocks_benefits_items_icon" ADD VALUE 'Plane' BEFORE 'HeartHandshake';
  ALTER TYPE "public"."enum_site_seo_blocks_competencies_items_icon" ADD VALUE 'House' BEFORE 'HeartHandshake';
  ALTER TYPE "public"."enum_site_seo_blocks_competencies_items_icon" ADD VALUE 'Hospital' BEFORE 'HeartHandshake';
  ALTER TYPE "public"."enum_site_seo_blocks_competencies_items_icon" ADD VALUE 'Plane' BEFORE 'HeartHandshake';
  ALTER TYPE "public"."enum_site_seo_blocks_steps_items_icon" ADD VALUE 'House' BEFORE 'HeartHandshake';
  ALTER TYPE "public"."enum_site_seo_blocks_steps_items_icon" ADD VALUE 'Hospital' BEFORE 'HeartHandshake';
  ALTER TYPE "public"."enum_site_seo_blocks_steps_items_icon" ADD VALUE 'Plane' BEFORE 'HeartHandshake';
  ALTER TYPE "public"."enum__site_seo_v_blocks_benefits_items_icon" ADD VALUE 'House' BEFORE 'HeartHandshake';
  ALTER TYPE "public"."enum__site_seo_v_blocks_benefits_items_icon" ADD VALUE 'Hospital' BEFORE 'HeartHandshake';
  ALTER TYPE "public"."enum__site_seo_v_blocks_benefits_items_icon" ADD VALUE 'Plane' BEFORE 'HeartHandshake';
  ALTER TYPE "public"."enum__site_seo_v_blocks_competencies_items_icon" ADD VALUE 'House' BEFORE 'HeartHandshake';
  ALTER TYPE "public"."enum__site_seo_v_blocks_competencies_items_icon" ADD VALUE 'Hospital' BEFORE 'HeartHandshake';
  ALTER TYPE "public"."enum__site_seo_v_blocks_competencies_items_icon" ADD VALUE 'Plane' BEFORE 'HeartHandshake';
  ALTER TYPE "public"."enum__site_seo_v_blocks_steps_items_icon" ADD VALUE 'House' BEFORE 'HeartHandshake';
  ALTER TYPE "public"."enum__site_seo_v_blocks_steps_items_icon" ADD VALUE 'Hospital' BEFORE 'HeartHandshake';
  ALTER TYPE "public"."enum__site_seo_v_blocks_steps_items_icon" ADD VALUE 'Plane' BEFORE 'HeartHandshake';
  CREATE TABLE "site_seo_blocks_info_hero" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"visible" boolean DEFAULT true,
  	"title" varchar,
  	"description" varchar,
  	"subtitle" varchar,
  	"image_id" integer,
  	"alt" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "site_seo_blocks_info_search" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"visible" boolean DEFAULT true,
  	"title" varchar,
  	"description" varchar,
  	"placeholder" varchar,
  	"empty" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "site_seo_blocks_info_guide_scenarios" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"visible" boolean DEFAULT true,
  	"title" varchar,
  	"icon" "enum_site_seo_blocks_info_guide_scenarios_icon",
  	"situation" "enum_site_seo_blocks_info_guide_scenarios_situation",
  	"synonyms" varchar
  );
  
  CREATE TABLE "site_seo_blocks_info_guide" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"visible" boolean DEFAULT true,
  	"title" varchar,
  	"description" varchar,
  	"image_id" integer,
  	"alt" varchar,
  	"button" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "site_seo_blocks_info_topics" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"visible" boolean DEFAULT true,
  	"title" varchar,
  	"description" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "site_seo_blocks_info_articles" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"visible" boolean DEFAULT true,
  	"title" varchar,
  	"description" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "site_seo_blocks_info_faq_questions" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"faq_id" integer,
  	"material_id" integer,
  	"guide" boolean
  );
  
  CREATE TABLE "site_seo_blocks_info_faq" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"visible" boolean DEFAULT true,
  	"title" varchar,
  	"description" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "site_seo_blocks_info_cta" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"visible" boolean DEFAULT true,
  	"title" varchar,
  	"description" varchar,
  	"callback" varchar,
  	"call" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_site_seo_v_blocks_info_hero" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"visible" boolean DEFAULT true,
  	"title" varchar,
  	"description" varchar,
  	"subtitle" varchar,
  	"image_id" integer,
  	"alt" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_site_seo_v_blocks_info_search" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"visible" boolean DEFAULT true,
  	"title" varchar,
  	"description" varchar,
  	"placeholder" varchar,
  	"empty" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_site_seo_v_blocks_info_guide_scenarios" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"visible" boolean DEFAULT true,
  	"title" varchar,
  	"icon" "enum__site_seo_v_blocks_info_guide_scenarios_icon",
  	"situation" "enum__site_seo_v_blocks_info_guide_scenarios_situation",
  	"synonyms" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_site_seo_v_blocks_info_guide" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"visible" boolean DEFAULT true,
  	"title" varchar,
  	"description" varchar,
  	"image_id" integer,
  	"alt" varchar,
  	"button" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_site_seo_v_blocks_info_topics" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"visible" boolean DEFAULT true,
  	"title" varchar,
  	"description" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_site_seo_v_blocks_info_articles" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"visible" boolean DEFAULT true,
  	"title" varchar,
  	"description" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_site_seo_v_blocks_info_faq_questions" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"faq_id" integer,
  	"material_id" integer,
  	"guide" boolean,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_site_seo_v_blocks_info_faq" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"visible" boolean DEFAULT true,
  	"title" varchar,
  	"description" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_site_seo_v_blocks_info_cta" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"visible" boolean DEFAULT true,
  	"title" varchar,
  	"description" varchar,
  	"callback" varchar,
  	"call" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "info_categories" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"slug" varchar,
  	"description" varchar,
  	"icon" "enum_info_categories_icon",
  	"image_id" integer,
  	"alt" varchar,
  	"sort_order" numeric DEFAULT 0,
  	"visible" boolean DEFAULT true,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_info_categories_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "_info_categories_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_title" varchar,
  	"version_slug" varchar,
  	"version_description" varchar,
  	"version_icon" "enum__info_categories_v_version_icon",
  	"version_image_id" integer,
  	"version_alt" varchar,
  	"version_sort_order" numeric DEFAULT 0,
  	"version_visible" boolean DEFAULT true,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__info_categories_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  ALTER TABLE "pages" ADD COLUMN "editorial" boolean;
  ALTER TABLE "pages" ADD COLUMN "legacy_article_summary" varchar;
  ALTER TABLE "_pages_v" ADD COLUMN "version_editorial" boolean;
  ALTER TABLE "_pages_v" ADD COLUMN "version_legacy_article_summary" varchar;
  ALTER TABLE "site_seo" ADD COLUMN "info_initialized" boolean;
  ALTER TABLE "_site_seo_v" ADD COLUMN "version_info_initialized" boolean;
  ALTER TABLE "info_articles" ADD COLUMN "target_type" "enum_info_articles_target_type" DEFAULT 'page';
  ALTER TABLE "info_articles" ADD COLUMN "service_id" integer;
  ALTER TABLE "info_articles" ADD COLUMN "service_category_id" integer;
  ALTER TABLE "info_articles" ADD COLUMN "product_id" integer;
  ALTER TABLE "info_articles" ADD COLUMN "route" "enum_info_articles_route";
  ALTER TABLE "info_articles" ADD COLUMN "situation" "enum_info_articles_situation";
  ALTER TABLE "info_articles" ADD COLUMN "format" "enum_info_articles_format";
  ALTER TABLE "info_articles" ADD COLUMN "heading" varchar;
  ALTER TABLE "info_articles" ADD COLUMN "category_id" integer;
  ALTER TABLE "info_articles" ADD COLUMN "icon" "enum_info_articles_icon";
  ALTER TABLE "info_articles" ADD COLUMN "image_id" integer;
  ALTER TABLE "info_articles" ADD COLUMN "alt" varchar;
  ALTER TABLE "info_articles" ADD COLUMN "featured" boolean;
  ALTER TABLE "info_articles" ADD COLUMN "synonyms" varchar;
  ALTER TABLE "info_articles" ADD COLUMN "visible" boolean DEFAULT true;
  ALTER TABLE "_info_articles_v" ADD COLUMN "version_target_type" "enum__info_articles_v_version_target_type" DEFAULT 'page';
  ALTER TABLE "_info_articles_v" ADD COLUMN "version_service_id" integer;
  ALTER TABLE "_info_articles_v" ADD COLUMN "version_service_category_id" integer;
  ALTER TABLE "_info_articles_v" ADD COLUMN "version_product_id" integer;
  ALTER TABLE "_info_articles_v" ADD COLUMN "version_route" "enum__info_articles_v_version_route";
  ALTER TABLE "_info_articles_v" ADD COLUMN "version_situation" "enum__info_articles_v_version_situation";
  ALTER TABLE "_info_articles_v" ADD COLUMN "version_format" "enum__info_articles_v_version_format";
  ALTER TABLE "_info_articles_v" ADD COLUMN "version_heading" varchar;
  ALTER TABLE "_info_articles_v" ADD COLUMN "version_category_id" integer;
  ALTER TABLE "_info_articles_v" ADD COLUMN "version_icon" "enum__info_articles_v_version_icon";
  ALTER TABLE "_info_articles_v" ADD COLUMN "version_image_id" integer;
  ALTER TABLE "_info_articles_v" ADD COLUMN "version_alt" varchar;
  ALTER TABLE "_info_articles_v" ADD COLUMN "version_featured" boolean;
  ALTER TABLE "_info_articles_v" ADD COLUMN "version_synonyms" varchar;
  ALTER TABLE "_info_articles_v" ADD COLUMN "version_visible" boolean DEFAULT true;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "info_categories_id" integer;
  ALTER TABLE "site_seo_blocks_info_hero" ADD CONSTRAINT "site_seo_blocks_info_hero_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "site_seo_blocks_info_hero" ADD CONSTRAINT "site_seo_blocks_info_hero_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_seo"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_seo_blocks_info_search" ADD CONSTRAINT "site_seo_blocks_info_search_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_seo"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_seo_blocks_info_guide_scenarios" ADD CONSTRAINT "site_seo_blocks_info_guide_scenarios_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_seo_blocks_info_guide"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_seo_blocks_info_guide" ADD CONSTRAINT "site_seo_blocks_info_guide_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "site_seo_blocks_info_guide" ADD CONSTRAINT "site_seo_blocks_info_guide_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_seo"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_seo_blocks_info_topics" ADD CONSTRAINT "site_seo_blocks_info_topics_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_seo"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_seo_blocks_info_articles" ADD CONSTRAINT "site_seo_blocks_info_articles_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_seo"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_seo_blocks_info_faq_questions" ADD CONSTRAINT "site_seo_blocks_info_faq_questions_faq_id_faqs_id_fk" FOREIGN KEY ("faq_id") REFERENCES "public"."faqs"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "site_seo_blocks_info_faq_questions" ADD CONSTRAINT "site_seo_blocks_info_faq_questions_material_id_info_articles_id_fk" FOREIGN KEY ("material_id") REFERENCES "public"."info_articles"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "site_seo_blocks_info_faq_questions" ADD CONSTRAINT "site_seo_blocks_info_faq_questions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_seo_blocks_info_faq"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_seo_blocks_info_faq" ADD CONSTRAINT "site_seo_blocks_info_faq_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_seo"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_seo_blocks_info_cta" ADD CONSTRAINT "site_seo_blocks_info_cta_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_seo"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_seo_v_blocks_info_hero" ADD CONSTRAINT "_site_seo_v_blocks_info_hero_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_site_seo_v_blocks_info_hero" ADD CONSTRAINT "_site_seo_v_blocks_info_hero_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_seo_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_seo_v_blocks_info_search" ADD CONSTRAINT "_site_seo_v_blocks_info_search_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_seo_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_seo_v_blocks_info_guide_scenarios" ADD CONSTRAINT "_site_seo_v_blocks_info_guide_scenarios_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_seo_v_blocks_info_guide"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_seo_v_blocks_info_guide" ADD CONSTRAINT "_site_seo_v_blocks_info_guide_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_site_seo_v_blocks_info_guide" ADD CONSTRAINT "_site_seo_v_blocks_info_guide_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_seo_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_seo_v_blocks_info_topics" ADD CONSTRAINT "_site_seo_v_blocks_info_topics_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_seo_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_seo_v_blocks_info_articles" ADD CONSTRAINT "_site_seo_v_blocks_info_articles_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_seo_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_seo_v_blocks_info_faq_questions" ADD CONSTRAINT "_site_seo_v_blocks_info_faq_questions_faq_id_faqs_id_fk" FOREIGN KEY ("faq_id") REFERENCES "public"."faqs"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_site_seo_v_blocks_info_faq_questions" ADD CONSTRAINT "_site_seo_v_blocks_info_faq_questions_material_id_info_articles_id_fk" FOREIGN KEY ("material_id") REFERENCES "public"."info_articles"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_site_seo_v_blocks_info_faq_questions" ADD CONSTRAINT "_site_seo_v_blocks_info_faq_questions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_seo_v_blocks_info_faq"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_seo_v_blocks_info_faq" ADD CONSTRAINT "_site_seo_v_blocks_info_faq_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_seo_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_seo_v_blocks_info_cta" ADD CONSTRAINT "_site_seo_v_blocks_info_cta_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_seo_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "info_categories" ADD CONSTRAINT "info_categories_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_info_categories_v" ADD CONSTRAINT "_info_categories_v_parent_id_info_categories_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."info_categories"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_info_categories_v" ADD CONSTRAINT "_info_categories_v_version_image_id_media_id_fk" FOREIGN KEY ("version_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "site_seo_blocks_info_hero_order_idx" ON "site_seo_blocks_info_hero" USING btree ("_order");
  CREATE INDEX "site_seo_blocks_info_hero_parent_id_idx" ON "site_seo_blocks_info_hero" USING btree ("_parent_id");
  CREATE INDEX "site_seo_blocks_info_hero_path_idx" ON "site_seo_blocks_info_hero" USING btree ("_path");
  CREATE INDEX "site_seo_blocks_info_hero_image_idx" ON "site_seo_blocks_info_hero" USING btree ("image_id");
  CREATE INDEX "site_seo_blocks_info_search_order_idx" ON "site_seo_blocks_info_search" USING btree ("_order");
  CREATE INDEX "site_seo_blocks_info_search_parent_id_idx" ON "site_seo_blocks_info_search" USING btree ("_parent_id");
  CREATE INDEX "site_seo_blocks_info_search_path_idx" ON "site_seo_blocks_info_search" USING btree ("_path");
  CREATE INDEX "site_seo_blocks_info_guide_scenarios_order_idx" ON "site_seo_blocks_info_guide_scenarios" USING btree ("_order");
  CREATE INDEX "site_seo_blocks_info_guide_scenarios_parent_id_idx" ON "site_seo_blocks_info_guide_scenarios" USING btree ("_parent_id");
  CREATE INDEX "site_seo_blocks_info_guide_order_idx" ON "site_seo_blocks_info_guide" USING btree ("_order");
  CREATE INDEX "site_seo_blocks_info_guide_parent_id_idx" ON "site_seo_blocks_info_guide" USING btree ("_parent_id");
  CREATE INDEX "site_seo_blocks_info_guide_path_idx" ON "site_seo_blocks_info_guide" USING btree ("_path");
  CREATE INDEX "site_seo_blocks_info_guide_image_idx" ON "site_seo_blocks_info_guide" USING btree ("image_id");
  CREATE INDEX "site_seo_blocks_info_topics_order_idx" ON "site_seo_blocks_info_topics" USING btree ("_order");
  CREATE INDEX "site_seo_blocks_info_topics_parent_id_idx" ON "site_seo_blocks_info_topics" USING btree ("_parent_id");
  CREATE INDEX "site_seo_blocks_info_topics_path_idx" ON "site_seo_blocks_info_topics" USING btree ("_path");
  CREATE INDEX "site_seo_blocks_info_articles_order_idx" ON "site_seo_blocks_info_articles" USING btree ("_order");
  CREATE INDEX "site_seo_blocks_info_articles_parent_id_idx" ON "site_seo_blocks_info_articles" USING btree ("_parent_id");
  CREATE INDEX "site_seo_blocks_info_articles_path_idx" ON "site_seo_blocks_info_articles" USING btree ("_path");
  CREATE INDEX "site_seo_blocks_info_faq_questions_order_idx" ON "site_seo_blocks_info_faq_questions" USING btree ("_order");
  CREATE INDEX "site_seo_blocks_info_faq_questions_parent_id_idx" ON "site_seo_blocks_info_faq_questions" USING btree ("_parent_id");
  CREATE INDEX "site_seo_blocks_info_faq_questions_faq_idx" ON "site_seo_blocks_info_faq_questions" USING btree ("faq_id");
  CREATE INDEX "site_seo_blocks_info_faq_questions_material_idx" ON "site_seo_blocks_info_faq_questions" USING btree ("material_id");
  CREATE INDEX "site_seo_blocks_info_faq_order_idx" ON "site_seo_blocks_info_faq" USING btree ("_order");
  CREATE INDEX "site_seo_blocks_info_faq_parent_id_idx" ON "site_seo_blocks_info_faq" USING btree ("_parent_id");
  CREATE INDEX "site_seo_blocks_info_faq_path_idx" ON "site_seo_blocks_info_faq" USING btree ("_path");
  CREATE INDEX "site_seo_blocks_info_cta_order_idx" ON "site_seo_blocks_info_cta" USING btree ("_order");
  CREATE INDEX "site_seo_blocks_info_cta_parent_id_idx" ON "site_seo_blocks_info_cta" USING btree ("_parent_id");
  CREATE INDEX "site_seo_blocks_info_cta_path_idx" ON "site_seo_blocks_info_cta" USING btree ("_path");
  CREATE INDEX "_site_seo_v_blocks_info_hero_order_idx" ON "_site_seo_v_blocks_info_hero" USING btree ("_order");
  CREATE INDEX "_site_seo_v_blocks_info_hero_parent_id_idx" ON "_site_seo_v_blocks_info_hero" USING btree ("_parent_id");
  CREATE INDEX "_site_seo_v_blocks_info_hero_path_idx" ON "_site_seo_v_blocks_info_hero" USING btree ("_path");
  CREATE INDEX "_site_seo_v_blocks_info_hero_image_idx" ON "_site_seo_v_blocks_info_hero" USING btree ("image_id");
  CREATE INDEX "_site_seo_v_blocks_info_search_order_idx" ON "_site_seo_v_blocks_info_search" USING btree ("_order");
  CREATE INDEX "_site_seo_v_blocks_info_search_parent_id_idx" ON "_site_seo_v_blocks_info_search" USING btree ("_parent_id");
  CREATE INDEX "_site_seo_v_blocks_info_search_path_idx" ON "_site_seo_v_blocks_info_search" USING btree ("_path");
  CREATE INDEX "_site_seo_v_blocks_info_guide_scenarios_order_idx" ON "_site_seo_v_blocks_info_guide_scenarios" USING btree ("_order");
  CREATE INDEX "_site_seo_v_blocks_info_guide_scenarios_parent_id_idx" ON "_site_seo_v_blocks_info_guide_scenarios" USING btree ("_parent_id");
  CREATE INDEX "_site_seo_v_blocks_info_guide_order_idx" ON "_site_seo_v_blocks_info_guide" USING btree ("_order");
  CREATE INDEX "_site_seo_v_blocks_info_guide_parent_id_idx" ON "_site_seo_v_blocks_info_guide" USING btree ("_parent_id");
  CREATE INDEX "_site_seo_v_blocks_info_guide_path_idx" ON "_site_seo_v_blocks_info_guide" USING btree ("_path");
  CREATE INDEX "_site_seo_v_blocks_info_guide_image_idx" ON "_site_seo_v_blocks_info_guide" USING btree ("image_id");
  CREATE INDEX "_site_seo_v_blocks_info_topics_order_idx" ON "_site_seo_v_blocks_info_topics" USING btree ("_order");
  CREATE INDEX "_site_seo_v_blocks_info_topics_parent_id_idx" ON "_site_seo_v_blocks_info_topics" USING btree ("_parent_id");
  CREATE INDEX "_site_seo_v_blocks_info_topics_path_idx" ON "_site_seo_v_blocks_info_topics" USING btree ("_path");
  CREATE INDEX "_site_seo_v_blocks_info_articles_order_idx" ON "_site_seo_v_blocks_info_articles" USING btree ("_order");
  CREATE INDEX "_site_seo_v_blocks_info_articles_parent_id_idx" ON "_site_seo_v_blocks_info_articles" USING btree ("_parent_id");
  CREATE INDEX "_site_seo_v_blocks_info_articles_path_idx" ON "_site_seo_v_blocks_info_articles" USING btree ("_path");
  CREATE INDEX "_site_seo_v_blocks_info_faq_questions_order_idx" ON "_site_seo_v_blocks_info_faq_questions" USING btree ("_order");
  CREATE INDEX "_site_seo_v_blocks_info_faq_questions_parent_id_idx" ON "_site_seo_v_blocks_info_faq_questions" USING btree ("_parent_id");
  CREATE INDEX "_site_seo_v_blocks_info_faq_questions_faq_idx" ON "_site_seo_v_blocks_info_faq_questions" USING btree ("faq_id");
  CREATE INDEX "_site_seo_v_blocks_info_faq_questions_material_idx" ON "_site_seo_v_blocks_info_faq_questions" USING btree ("material_id");
  CREATE INDEX "_site_seo_v_blocks_info_faq_order_idx" ON "_site_seo_v_blocks_info_faq" USING btree ("_order");
  CREATE INDEX "_site_seo_v_blocks_info_faq_parent_id_idx" ON "_site_seo_v_blocks_info_faq" USING btree ("_parent_id");
  CREATE INDEX "_site_seo_v_blocks_info_faq_path_idx" ON "_site_seo_v_blocks_info_faq" USING btree ("_path");
  CREATE INDEX "_site_seo_v_blocks_info_cta_order_idx" ON "_site_seo_v_blocks_info_cta" USING btree ("_order");
  CREATE INDEX "_site_seo_v_blocks_info_cta_parent_id_idx" ON "_site_seo_v_blocks_info_cta" USING btree ("_parent_id");
  CREATE INDEX "_site_seo_v_blocks_info_cta_path_idx" ON "_site_seo_v_blocks_info_cta" USING btree ("_path");
  CREATE UNIQUE INDEX "info_categories_slug_idx" ON "info_categories" USING btree ("slug");
  CREATE INDEX "info_categories_image_idx" ON "info_categories" USING btree ("image_id");
  CREATE INDEX "info_categories_updated_at_idx" ON "info_categories" USING btree ("updated_at");
  CREATE INDEX "info_categories_created_at_idx" ON "info_categories" USING btree ("created_at");
  CREATE INDEX "info_categories__status_idx" ON "info_categories" USING btree ("_status");
  CREATE INDEX "_info_categories_v_parent_idx" ON "_info_categories_v" USING btree ("parent_id");
  CREATE INDEX "_info_categories_v_version_version_slug_idx" ON "_info_categories_v" USING btree ("version_slug");
  CREATE INDEX "_info_categories_v_version_version_image_idx" ON "_info_categories_v" USING btree ("version_image_id");
  CREATE INDEX "_info_categories_v_version_version_updated_at_idx" ON "_info_categories_v" USING btree ("version_updated_at");
  CREATE INDEX "_info_categories_v_version_version_created_at_idx" ON "_info_categories_v" USING btree ("version_created_at");
  CREATE INDEX "_info_categories_v_version_version__status_idx" ON "_info_categories_v" USING btree ("version__status");
  CREATE INDEX "_info_categories_v_created_at_idx" ON "_info_categories_v" USING btree ("created_at");
  CREATE INDEX "_info_categories_v_updated_at_idx" ON "_info_categories_v" USING btree ("updated_at");
  CREATE INDEX "_info_categories_v_latest_idx" ON "_info_categories_v" USING btree ("latest");
  ALTER TABLE "info_articles" ADD CONSTRAINT "info_articles_service_id_services_id_fk" FOREIGN KEY ("service_id") REFERENCES "public"."services"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "info_articles" ADD CONSTRAINT "info_articles_service_category_id_service_categories_id_fk" FOREIGN KEY ("service_category_id") REFERENCES "public"."service_categories"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "info_articles" ADD CONSTRAINT "info_articles_product_id_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "info_articles" ADD CONSTRAINT "info_articles_category_id_info_categories_id_fk" FOREIGN KEY ("category_id") REFERENCES "public"."info_categories"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "info_articles" ADD CONSTRAINT "info_articles_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_info_articles_v" ADD CONSTRAINT "_info_articles_v_version_service_id_services_id_fk" FOREIGN KEY ("version_service_id") REFERENCES "public"."services"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_info_articles_v" ADD CONSTRAINT "_info_articles_v_version_service_category_id_service_categories_id_fk" FOREIGN KEY ("version_service_category_id") REFERENCES "public"."service_categories"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_info_articles_v" ADD CONSTRAINT "_info_articles_v_version_product_id_products_id_fk" FOREIGN KEY ("version_product_id") REFERENCES "public"."products"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_info_articles_v" ADD CONSTRAINT "_info_articles_v_version_category_id_info_categories_id_fk" FOREIGN KEY ("version_category_id") REFERENCES "public"."info_categories"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_info_articles_v" ADD CONSTRAINT "_info_articles_v_version_image_id_media_id_fk" FOREIGN KEY ("version_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_info_categories_fk" FOREIGN KEY ("info_categories_id") REFERENCES "public"."info_categories"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "info_articles_service_idx" ON "info_articles" USING btree ("service_id");
  CREATE INDEX "info_articles_service_category_idx" ON "info_articles" USING btree ("service_category_id");
  CREATE INDEX "info_articles_product_idx" ON "info_articles" USING btree ("product_id");
  CREATE INDEX "info_articles_category_idx" ON "info_articles" USING btree ("category_id");
  CREATE INDEX "info_articles_image_idx" ON "info_articles" USING btree ("image_id");
  CREATE INDEX "_info_articles_v_version_version_service_idx" ON "_info_articles_v" USING btree ("version_service_id");
  CREATE INDEX "_info_articles_v_version_version_service_category_idx" ON "_info_articles_v" USING btree ("version_service_category_id");
  CREATE INDEX "_info_articles_v_version_version_product_idx" ON "_info_articles_v" USING btree ("version_product_id");
  CREATE INDEX "_info_articles_v_version_version_category_idx" ON "_info_articles_v" USING btree ("version_category_id");
  CREATE INDEX "_info_articles_v_version_version_image_idx" ON "_info_articles_v" USING btree ("version_image_id");
  CREATE INDEX "payload_locked_documents_rels_info_categories_id_idx" ON "payload_locked_documents_rels" USING btree ("info_categories_id");
  ALTER TABLE "pages" ADD COLUMN "editorial_published_on" timestamp(3) with time zone;
  ALTER TABLE "pages" ADD COLUMN "editorial_reviewed_on" timestamp(3) with time zone;
  ALTER TABLE "_pages_v" ADD COLUMN "version_editorial_published_on" timestamp(3) with time zone;
  ALTER TABLE "_pages_v" ADD COLUMN "version_editorial_reviewed_on" timestamp(3) with time zone;
  -- Preserve the original inferred Article role and metadata fallback on its owner.
  WITH legacy AS (
    SELECT DISTINCT ON (a.page_id) a.page_id, a.summary FROM info_articles a
    JOIN pages p ON p.id = a.page_id
    WHERE a._status = 'published'
      AND NOT EXISTS (SELECT 1 FROM services s WHERE s.page_id = p.id OR s.slug = p.slug OR s.link_slug = p.slug)
      AND NOT EXISTS (SELECT 1 FROM service_categories c WHERE c.page_id = p.id OR c.link_slug = p.slug)
    ORDER BY a.page_id, a.sort_order, a.id
  )
  UPDATE pages p SET editorial = true, legacy_article_summary = l.summary FROM legacy l WHERE p.id = l.page_id;
  UPDATE _pages_v v SET version_editorial = true, version_legacy_article_summary = p.legacy_article_summary
    FROM pages p WHERE v.parent_id = p.id AND p.editorial IS TRUE;
  `)
}

// New records and versions may already depend on this schema. Roll back the application
// with additive tables in place, or restore the verified pre-release backup.
export async function down(): Promise<void> {
  throw new Error('Для отката схемы восстановите проверенную резервную копию в отдельную базу.')
}

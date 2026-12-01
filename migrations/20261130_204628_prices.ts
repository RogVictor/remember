import { type MigrateUpArgs, type MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_site_seo_price_sections_cards_icon" AS ENUM('ListChecks', 'Calculator', 'Download', 'Users', 'ClipboardList', 'Flower', 'ListPlus', 'Info', 'MessageSquare', 'FileCheck', 'HandHeart', 'Headset', 'Gem', 'Layers', 'House', 'Hospital', 'Plane', 'HeartHandshake', 'ReceiptText', 'Clock', 'ClipboardCheck', 'Wallet', 'MapPin', 'Flower2', 'Flame', 'FileText', 'Package', 'Truck', 'Church', 'Landmark', 'Utensils');
  CREATE TYPE "public"."enum_site_seo_price_sections_cards_route" AS ENUM('/products', '/funeral', '/services', '/prices', '/info');
  CREATE TYPE "public"."enum_site_seo_price_sections_categories_icon" AS ENUM('ListChecks', 'Calculator', 'Download', 'Users', 'ClipboardList', 'Flower', 'ListPlus', 'Info', 'MessageSquare', 'FileCheck', 'HandHeart', 'Headset', 'Gem', 'Layers', 'House', 'Hospital', 'Plane', 'HeartHandshake', 'ReceiptText', 'Clock', 'ClipboardCheck', 'Wallet', 'MapPin', 'Flower2', 'Flame', 'FileText', 'Package', 'Truck', 'Church', 'Landmark', 'Utensils');
  CREATE TYPE "public"."enum_site_seo_price_sections_kind" AS ENUM('hero', 'benefits', 'formats', 'list', 'note', 'calculator', 'offers', 'factors', 'steps', 'support', 'documents', 'faq', 'contact');
  CREATE TYPE "public"."enum_site_seo_price_sections_icon" AS ENUM('ListChecks', 'Calculator', 'Download', 'Users', 'ClipboardList', 'Flower', 'ListPlus', 'Info', 'MessageSquare', 'FileCheck', 'HandHeart', 'Headset', 'Gem', 'Layers', 'House', 'Hospital', 'Plane', 'HeartHandshake', 'ReceiptText', 'Clock', 'ClipboardCheck', 'Wallet', 'MapPin', 'Flower2', 'Flame', 'FileText', 'Package', 'Truck', 'Church', 'Landmark', 'Utensils');
  CREATE TYPE "public"."enum_site_seo_price_sections_route" AS ENUM('/products', '/funeral', '/services', '/prices', '/info');
  CREATE TYPE "public"."enum_site_seo_price_pdf_documents_source" AS ENUM('auto', 'upload');
  CREATE TYPE "public"."enum__site_seo_v_version_price_sections_cards_icon" AS ENUM('ListChecks', 'Calculator', 'Download', 'Users', 'ClipboardList', 'Flower', 'ListPlus', 'Info', 'MessageSquare', 'FileCheck', 'HandHeart', 'Headset', 'Gem', 'Layers', 'House', 'Hospital', 'Plane', 'HeartHandshake', 'ReceiptText', 'Clock', 'ClipboardCheck', 'Wallet', 'MapPin', 'Flower2', 'Flame', 'FileText', 'Package', 'Truck', 'Church', 'Landmark', 'Utensils');
  CREATE TYPE "public"."enum__site_seo_v_version_price_sections_cards_route" AS ENUM('/products', '/funeral', '/services', '/prices', '/info');
  CREATE TYPE "public"."enum__site_seo_v_version_price_sections_categories_icon" AS ENUM('ListChecks', 'Calculator', 'Download', 'Users', 'ClipboardList', 'Flower', 'ListPlus', 'Info', 'MessageSquare', 'FileCheck', 'HandHeart', 'Headset', 'Gem', 'Layers', 'House', 'Hospital', 'Plane', 'HeartHandshake', 'ReceiptText', 'Clock', 'ClipboardCheck', 'Wallet', 'MapPin', 'Flower2', 'Flame', 'FileText', 'Package', 'Truck', 'Church', 'Landmark', 'Utensils');
  CREATE TYPE "public"."enum__site_seo_v_version_price_sections_kind" AS ENUM('hero', 'benefits', 'formats', 'list', 'note', 'calculator', 'offers', 'factors', 'steps', 'support', 'documents', 'faq', 'contact');
  CREATE TYPE "public"."enum__site_seo_v_version_price_sections_icon" AS ENUM('ListChecks', 'Calculator', 'Download', 'Users', 'ClipboardList', 'Flower', 'ListPlus', 'Info', 'MessageSquare', 'FileCheck', 'HandHeart', 'Headset', 'Gem', 'Layers', 'House', 'Hospital', 'Plane', 'HeartHandshake', 'ReceiptText', 'Clock', 'ClipboardCheck', 'Wallet', 'MapPin', 'Flower2', 'Flame', 'FileText', 'Package', 'Truck', 'Church', 'Landmark', 'Utensils');
  CREATE TYPE "public"."enum__site_seo_v_version_price_sections_route" AS ENUM('/products', '/funeral', '/services', '/prices', '/info');
  CREATE TYPE "public"."enum__site_seo_v_version_price_pdf_documents_source" AS ENUM('auto', 'upload');
  ALTER TYPE "public"."enum_site_seo_blocks_benefits_items_icon" ADD VALUE 'ListChecks' BEFORE 'House';
  ALTER TYPE "public"."enum_site_seo_blocks_benefits_items_icon" ADD VALUE 'Calculator' BEFORE 'House';
  ALTER TYPE "public"."enum_site_seo_blocks_benefits_items_icon" ADD VALUE 'Download' BEFORE 'House';
  ALTER TYPE "public"."enum_site_seo_blocks_benefits_items_icon" ADD VALUE 'Users' BEFORE 'House';
  ALTER TYPE "public"."enum_site_seo_blocks_benefits_items_icon" ADD VALUE 'ClipboardList' BEFORE 'House';
  ALTER TYPE "public"."enum_site_seo_blocks_benefits_items_icon" ADD VALUE 'Flower' BEFORE 'House';
  ALTER TYPE "public"."enum_site_seo_blocks_benefits_items_icon" ADD VALUE 'ListPlus' BEFORE 'House';
  ALTER TYPE "public"."enum_site_seo_blocks_benefits_items_icon" ADD VALUE 'Info' BEFORE 'House';
  ALTER TYPE "public"."enum_site_seo_blocks_benefits_items_icon" ADD VALUE 'MessageSquare' BEFORE 'House';
  ALTER TYPE "public"."enum_site_seo_blocks_benefits_items_icon" ADD VALUE 'FileCheck' BEFORE 'House';
  ALTER TYPE "public"."enum_site_seo_blocks_benefits_items_icon" ADD VALUE 'HandHeart' BEFORE 'House';
  ALTER TYPE "public"."enum_site_seo_blocks_benefits_items_icon" ADD VALUE 'Headset' BEFORE 'House';
  ALTER TYPE "public"."enum_site_seo_blocks_benefits_items_icon" ADD VALUE 'Gem' BEFORE 'House';
  ALTER TYPE "public"."enum_site_seo_blocks_benefits_items_icon" ADD VALUE 'Layers' BEFORE 'House';
  ALTER TYPE "public"."enum_site_seo_blocks_competencies_items_icon" ADD VALUE 'ListChecks' BEFORE 'House';
  ALTER TYPE "public"."enum_site_seo_blocks_competencies_items_icon" ADD VALUE 'Calculator' BEFORE 'House';
  ALTER TYPE "public"."enum_site_seo_blocks_competencies_items_icon" ADD VALUE 'Download' BEFORE 'House';
  ALTER TYPE "public"."enum_site_seo_blocks_competencies_items_icon" ADD VALUE 'Users' BEFORE 'House';
  ALTER TYPE "public"."enum_site_seo_blocks_competencies_items_icon" ADD VALUE 'ClipboardList' BEFORE 'House';
  ALTER TYPE "public"."enum_site_seo_blocks_competencies_items_icon" ADD VALUE 'Flower' BEFORE 'House';
  ALTER TYPE "public"."enum_site_seo_blocks_competencies_items_icon" ADD VALUE 'ListPlus' BEFORE 'House';
  ALTER TYPE "public"."enum_site_seo_blocks_competencies_items_icon" ADD VALUE 'Info' BEFORE 'House';
  ALTER TYPE "public"."enum_site_seo_blocks_competencies_items_icon" ADD VALUE 'MessageSquare' BEFORE 'House';
  ALTER TYPE "public"."enum_site_seo_blocks_competencies_items_icon" ADD VALUE 'FileCheck' BEFORE 'House';
  ALTER TYPE "public"."enum_site_seo_blocks_competencies_items_icon" ADD VALUE 'HandHeart' BEFORE 'House';
  ALTER TYPE "public"."enum_site_seo_blocks_competencies_items_icon" ADD VALUE 'Headset' BEFORE 'House';
  ALTER TYPE "public"."enum_site_seo_blocks_competencies_items_icon" ADD VALUE 'Gem' BEFORE 'House';
  ALTER TYPE "public"."enum_site_seo_blocks_competencies_items_icon" ADD VALUE 'Layers' BEFORE 'House';
  ALTER TYPE "public"."enum_site_seo_blocks_steps_items_icon" ADD VALUE 'ListChecks' BEFORE 'House';
  ALTER TYPE "public"."enum_site_seo_blocks_steps_items_icon" ADD VALUE 'Calculator' BEFORE 'House';
  ALTER TYPE "public"."enum_site_seo_blocks_steps_items_icon" ADD VALUE 'Download' BEFORE 'House';
  ALTER TYPE "public"."enum_site_seo_blocks_steps_items_icon" ADD VALUE 'Users' BEFORE 'House';
  ALTER TYPE "public"."enum_site_seo_blocks_steps_items_icon" ADD VALUE 'ClipboardList' BEFORE 'House';
  ALTER TYPE "public"."enum_site_seo_blocks_steps_items_icon" ADD VALUE 'Flower' BEFORE 'House';
  ALTER TYPE "public"."enum_site_seo_blocks_steps_items_icon" ADD VALUE 'ListPlus' BEFORE 'House';
  ALTER TYPE "public"."enum_site_seo_blocks_steps_items_icon" ADD VALUE 'Info' BEFORE 'House';
  ALTER TYPE "public"."enum_site_seo_blocks_steps_items_icon" ADD VALUE 'MessageSquare' BEFORE 'House';
  ALTER TYPE "public"."enum_site_seo_blocks_steps_items_icon" ADD VALUE 'FileCheck' BEFORE 'House';
  ALTER TYPE "public"."enum_site_seo_blocks_steps_items_icon" ADD VALUE 'HandHeart' BEFORE 'House';
  ALTER TYPE "public"."enum_site_seo_blocks_steps_items_icon" ADD VALUE 'Headset' BEFORE 'House';
  ALTER TYPE "public"."enum_site_seo_blocks_steps_items_icon" ADD VALUE 'Gem' BEFORE 'House';
  ALTER TYPE "public"."enum_site_seo_blocks_steps_items_icon" ADD VALUE 'Layers' BEFORE 'House';
  ALTER TYPE "public"."enum_site_seo_blocks_info_guide_scenarios_icon" ADD VALUE 'ListChecks' BEFORE 'House';
  ALTER TYPE "public"."enum_site_seo_blocks_info_guide_scenarios_icon" ADD VALUE 'Calculator' BEFORE 'House';
  ALTER TYPE "public"."enum_site_seo_blocks_info_guide_scenarios_icon" ADD VALUE 'Download' BEFORE 'House';
  ALTER TYPE "public"."enum_site_seo_blocks_info_guide_scenarios_icon" ADD VALUE 'Users' BEFORE 'House';
  ALTER TYPE "public"."enum_site_seo_blocks_info_guide_scenarios_icon" ADD VALUE 'ClipboardList' BEFORE 'House';
  ALTER TYPE "public"."enum_site_seo_blocks_info_guide_scenarios_icon" ADD VALUE 'Flower' BEFORE 'House';
  ALTER TYPE "public"."enum_site_seo_blocks_info_guide_scenarios_icon" ADD VALUE 'ListPlus' BEFORE 'House';
  ALTER TYPE "public"."enum_site_seo_blocks_info_guide_scenarios_icon" ADD VALUE 'Info' BEFORE 'House';
  ALTER TYPE "public"."enum_site_seo_blocks_info_guide_scenarios_icon" ADD VALUE 'MessageSquare' BEFORE 'House';
  ALTER TYPE "public"."enum_site_seo_blocks_info_guide_scenarios_icon" ADD VALUE 'FileCheck' BEFORE 'House';
  ALTER TYPE "public"."enum_site_seo_blocks_info_guide_scenarios_icon" ADD VALUE 'HandHeart' BEFORE 'House';
  ALTER TYPE "public"."enum_site_seo_blocks_info_guide_scenarios_icon" ADD VALUE 'Headset' BEFORE 'House';
  ALTER TYPE "public"."enum_site_seo_blocks_info_guide_scenarios_icon" ADD VALUE 'Gem' BEFORE 'House';
  ALTER TYPE "public"."enum_site_seo_blocks_info_guide_scenarios_icon" ADD VALUE 'Layers' BEFORE 'House';
  ALTER TYPE "public"."enum__site_seo_v_blocks_benefits_items_icon" ADD VALUE 'ListChecks' BEFORE 'House';
  ALTER TYPE "public"."enum__site_seo_v_blocks_benefits_items_icon" ADD VALUE 'Calculator' BEFORE 'House';
  ALTER TYPE "public"."enum__site_seo_v_blocks_benefits_items_icon" ADD VALUE 'Download' BEFORE 'House';
  ALTER TYPE "public"."enum__site_seo_v_blocks_benefits_items_icon" ADD VALUE 'Users' BEFORE 'House';
  ALTER TYPE "public"."enum__site_seo_v_blocks_benefits_items_icon" ADD VALUE 'ClipboardList' BEFORE 'House';
  ALTER TYPE "public"."enum__site_seo_v_blocks_benefits_items_icon" ADD VALUE 'Flower' BEFORE 'House';
  ALTER TYPE "public"."enum__site_seo_v_blocks_benefits_items_icon" ADD VALUE 'ListPlus' BEFORE 'House';
  ALTER TYPE "public"."enum__site_seo_v_blocks_benefits_items_icon" ADD VALUE 'Info' BEFORE 'House';
  ALTER TYPE "public"."enum__site_seo_v_blocks_benefits_items_icon" ADD VALUE 'MessageSquare' BEFORE 'House';
  ALTER TYPE "public"."enum__site_seo_v_blocks_benefits_items_icon" ADD VALUE 'FileCheck' BEFORE 'House';
  ALTER TYPE "public"."enum__site_seo_v_blocks_benefits_items_icon" ADD VALUE 'HandHeart' BEFORE 'House';
  ALTER TYPE "public"."enum__site_seo_v_blocks_benefits_items_icon" ADD VALUE 'Headset' BEFORE 'House';
  ALTER TYPE "public"."enum__site_seo_v_blocks_benefits_items_icon" ADD VALUE 'Gem' BEFORE 'House';
  ALTER TYPE "public"."enum__site_seo_v_blocks_benefits_items_icon" ADD VALUE 'Layers' BEFORE 'House';
  ALTER TYPE "public"."enum__site_seo_v_blocks_competencies_items_icon" ADD VALUE 'ListChecks' BEFORE 'House';
  ALTER TYPE "public"."enum__site_seo_v_blocks_competencies_items_icon" ADD VALUE 'Calculator' BEFORE 'House';
  ALTER TYPE "public"."enum__site_seo_v_blocks_competencies_items_icon" ADD VALUE 'Download' BEFORE 'House';
  ALTER TYPE "public"."enum__site_seo_v_blocks_competencies_items_icon" ADD VALUE 'Users' BEFORE 'House';
  ALTER TYPE "public"."enum__site_seo_v_blocks_competencies_items_icon" ADD VALUE 'ClipboardList' BEFORE 'House';
  ALTER TYPE "public"."enum__site_seo_v_blocks_competencies_items_icon" ADD VALUE 'Flower' BEFORE 'House';
  ALTER TYPE "public"."enum__site_seo_v_blocks_competencies_items_icon" ADD VALUE 'ListPlus' BEFORE 'House';
  ALTER TYPE "public"."enum__site_seo_v_blocks_competencies_items_icon" ADD VALUE 'Info' BEFORE 'House';
  ALTER TYPE "public"."enum__site_seo_v_blocks_competencies_items_icon" ADD VALUE 'MessageSquare' BEFORE 'House';
  ALTER TYPE "public"."enum__site_seo_v_blocks_competencies_items_icon" ADD VALUE 'FileCheck' BEFORE 'House';
  ALTER TYPE "public"."enum__site_seo_v_blocks_competencies_items_icon" ADD VALUE 'HandHeart' BEFORE 'House';
  ALTER TYPE "public"."enum__site_seo_v_blocks_competencies_items_icon" ADD VALUE 'Headset' BEFORE 'House';
  ALTER TYPE "public"."enum__site_seo_v_blocks_competencies_items_icon" ADD VALUE 'Gem' BEFORE 'House';
  ALTER TYPE "public"."enum__site_seo_v_blocks_competencies_items_icon" ADD VALUE 'Layers' BEFORE 'House';
  ALTER TYPE "public"."enum__site_seo_v_blocks_steps_items_icon" ADD VALUE 'ListChecks' BEFORE 'House';
  ALTER TYPE "public"."enum__site_seo_v_blocks_steps_items_icon" ADD VALUE 'Calculator' BEFORE 'House';
  ALTER TYPE "public"."enum__site_seo_v_blocks_steps_items_icon" ADD VALUE 'Download' BEFORE 'House';
  ALTER TYPE "public"."enum__site_seo_v_blocks_steps_items_icon" ADD VALUE 'Users' BEFORE 'House';
  ALTER TYPE "public"."enum__site_seo_v_blocks_steps_items_icon" ADD VALUE 'ClipboardList' BEFORE 'House';
  ALTER TYPE "public"."enum__site_seo_v_blocks_steps_items_icon" ADD VALUE 'Flower' BEFORE 'House';
  ALTER TYPE "public"."enum__site_seo_v_blocks_steps_items_icon" ADD VALUE 'ListPlus' BEFORE 'House';
  ALTER TYPE "public"."enum__site_seo_v_blocks_steps_items_icon" ADD VALUE 'Info' BEFORE 'House';
  ALTER TYPE "public"."enum__site_seo_v_blocks_steps_items_icon" ADD VALUE 'MessageSquare' BEFORE 'House';
  ALTER TYPE "public"."enum__site_seo_v_blocks_steps_items_icon" ADD VALUE 'FileCheck' BEFORE 'House';
  ALTER TYPE "public"."enum__site_seo_v_blocks_steps_items_icon" ADD VALUE 'HandHeart' BEFORE 'House';
  ALTER TYPE "public"."enum__site_seo_v_blocks_steps_items_icon" ADD VALUE 'Headset' BEFORE 'House';
  ALTER TYPE "public"."enum__site_seo_v_blocks_steps_items_icon" ADD VALUE 'Gem' BEFORE 'House';
  ALTER TYPE "public"."enum__site_seo_v_blocks_steps_items_icon" ADD VALUE 'Layers' BEFORE 'House';
  ALTER TYPE "public"."enum__site_seo_v_blocks_info_guide_scenarios_icon" ADD VALUE 'ListChecks' BEFORE 'House';
  ALTER TYPE "public"."enum__site_seo_v_blocks_info_guide_scenarios_icon" ADD VALUE 'Calculator' BEFORE 'House';
  ALTER TYPE "public"."enum__site_seo_v_blocks_info_guide_scenarios_icon" ADD VALUE 'Download' BEFORE 'House';
  ALTER TYPE "public"."enum__site_seo_v_blocks_info_guide_scenarios_icon" ADD VALUE 'Users' BEFORE 'House';
  ALTER TYPE "public"."enum__site_seo_v_blocks_info_guide_scenarios_icon" ADD VALUE 'ClipboardList' BEFORE 'House';
  ALTER TYPE "public"."enum__site_seo_v_blocks_info_guide_scenarios_icon" ADD VALUE 'Flower' BEFORE 'House';
  ALTER TYPE "public"."enum__site_seo_v_blocks_info_guide_scenarios_icon" ADD VALUE 'ListPlus' BEFORE 'House';
  ALTER TYPE "public"."enum__site_seo_v_blocks_info_guide_scenarios_icon" ADD VALUE 'Info' BEFORE 'House';
  ALTER TYPE "public"."enum__site_seo_v_blocks_info_guide_scenarios_icon" ADD VALUE 'MessageSquare' BEFORE 'House';
  ALTER TYPE "public"."enum__site_seo_v_blocks_info_guide_scenarios_icon" ADD VALUE 'FileCheck' BEFORE 'House';
  ALTER TYPE "public"."enum__site_seo_v_blocks_info_guide_scenarios_icon" ADD VALUE 'HandHeart' BEFORE 'House';
  ALTER TYPE "public"."enum__site_seo_v_blocks_info_guide_scenarios_icon" ADD VALUE 'Headset' BEFORE 'House';
  ALTER TYPE "public"."enum__site_seo_v_blocks_info_guide_scenarios_icon" ADD VALUE 'Gem' BEFORE 'House';
  ALTER TYPE "public"."enum__site_seo_v_blocks_info_guide_scenarios_icon" ADD VALUE 'Layers' BEFORE 'House';
  ALTER TYPE "public"."enum_info_articles_icon" ADD VALUE 'ListChecks' BEFORE 'House';
  ALTER TYPE "public"."enum_info_articles_icon" ADD VALUE 'Calculator' BEFORE 'House';
  ALTER TYPE "public"."enum_info_articles_icon" ADD VALUE 'Download' BEFORE 'House';
  ALTER TYPE "public"."enum_info_articles_icon" ADD VALUE 'Users' BEFORE 'House';
  ALTER TYPE "public"."enum_info_articles_icon" ADD VALUE 'ClipboardList' BEFORE 'House';
  ALTER TYPE "public"."enum_info_articles_icon" ADD VALUE 'Flower' BEFORE 'House';
  ALTER TYPE "public"."enum_info_articles_icon" ADD VALUE 'ListPlus' BEFORE 'House';
  ALTER TYPE "public"."enum_info_articles_icon" ADD VALUE 'Info' BEFORE 'House';
  ALTER TYPE "public"."enum_info_articles_icon" ADD VALUE 'MessageSquare' BEFORE 'House';
  ALTER TYPE "public"."enum_info_articles_icon" ADD VALUE 'FileCheck' BEFORE 'House';
  ALTER TYPE "public"."enum_info_articles_icon" ADD VALUE 'HandHeart' BEFORE 'House';
  ALTER TYPE "public"."enum_info_articles_icon" ADD VALUE 'Headset' BEFORE 'House';
  ALTER TYPE "public"."enum_info_articles_icon" ADD VALUE 'Gem' BEFORE 'House';
  ALTER TYPE "public"."enum_info_articles_icon" ADD VALUE 'Layers' BEFORE 'House';
  ALTER TYPE "public"."enum__info_articles_v_version_icon" ADD VALUE 'ListChecks' BEFORE 'House';
  ALTER TYPE "public"."enum__info_articles_v_version_icon" ADD VALUE 'Calculator' BEFORE 'House';
  ALTER TYPE "public"."enum__info_articles_v_version_icon" ADD VALUE 'Download' BEFORE 'House';
  ALTER TYPE "public"."enum__info_articles_v_version_icon" ADD VALUE 'Users' BEFORE 'House';
  ALTER TYPE "public"."enum__info_articles_v_version_icon" ADD VALUE 'ClipboardList' BEFORE 'House';
  ALTER TYPE "public"."enum__info_articles_v_version_icon" ADD VALUE 'Flower' BEFORE 'House';
  ALTER TYPE "public"."enum__info_articles_v_version_icon" ADD VALUE 'ListPlus' BEFORE 'House';
  ALTER TYPE "public"."enum__info_articles_v_version_icon" ADD VALUE 'Info' BEFORE 'House';
  ALTER TYPE "public"."enum__info_articles_v_version_icon" ADD VALUE 'MessageSquare' BEFORE 'House';
  ALTER TYPE "public"."enum__info_articles_v_version_icon" ADD VALUE 'FileCheck' BEFORE 'House';
  ALTER TYPE "public"."enum__info_articles_v_version_icon" ADD VALUE 'HandHeart' BEFORE 'House';
  ALTER TYPE "public"."enum__info_articles_v_version_icon" ADD VALUE 'Headset' BEFORE 'House';
  ALTER TYPE "public"."enum__info_articles_v_version_icon" ADD VALUE 'Gem' BEFORE 'House';
  ALTER TYPE "public"."enum__info_articles_v_version_icon" ADD VALUE 'Layers' BEFORE 'House';
  ALTER TYPE "public"."enum_info_categories_icon" ADD VALUE 'ListChecks' BEFORE 'House';
  ALTER TYPE "public"."enum_info_categories_icon" ADD VALUE 'Calculator' BEFORE 'House';
  ALTER TYPE "public"."enum_info_categories_icon" ADD VALUE 'Download' BEFORE 'House';
  ALTER TYPE "public"."enum_info_categories_icon" ADD VALUE 'Users' BEFORE 'House';
  ALTER TYPE "public"."enum_info_categories_icon" ADD VALUE 'ClipboardList' BEFORE 'House';
  ALTER TYPE "public"."enum_info_categories_icon" ADD VALUE 'Flower' BEFORE 'House';
  ALTER TYPE "public"."enum_info_categories_icon" ADD VALUE 'ListPlus' BEFORE 'House';
  ALTER TYPE "public"."enum_info_categories_icon" ADD VALUE 'Info' BEFORE 'House';
  ALTER TYPE "public"."enum_info_categories_icon" ADD VALUE 'MessageSquare' BEFORE 'House';
  ALTER TYPE "public"."enum_info_categories_icon" ADD VALUE 'FileCheck' BEFORE 'House';
  ALTER TYPE "public"."enum_info_categories_icon" ADD VALUE 'HandHeart' BEFORE 'House';
  ALTER TYPE "public"."enum_info_categories_icon" ADD VALUE 'Headset' BEFORE 'House';
  ALTER TYPE "public"."enum_info_categories_icon" ADD VALUE 'Gem' BEFORE 'House';
  ALTER TYPE "public"."enum_info_categories_icon" ADD VALUE 'Layers' BEFORE 'House';
  ALTER TYPE "public"."enum__info_categories_v_version_icon" ADD VALUE 'ListChecks' BEFORE 'House';
  ALTER TYPE "public"."enum__info_categories_v_version_icon" ADD VALUE 'Calculator' BEFORE 'House';
  ALTER TYPE "public"."enum__info_categories_v_version_icon" ADD VALUE 'Download' BEFORE 'House';
  ALTER TYPE "public"."enum__info_categories_v_version_icon" ADD VALUE 'Users' BEFORE 'House';
  ALTER TYPE "public"."enum__info_categories_v_version_icon" ADD VALUE 'ClipboardList' BEFORE 'House';
  ALTER TYPE "public"."enum__info_categories_v_version_icon" ADD VALUE 'Flower' BEFORE 'House';
  ALTER TYPE "public"."enum__info_categories_v_version_icon" ADD VALUE 'ListPlus' BEFORE 'House';
  ALTER TYPE "public"."enum__info_categories_v_version_icon" ADD VALUE 'Info' BEFORE 'House';
  ALTER TYPE "public"."enum__info_categories_v_version_icon" ADD VALUE 'MessageSquare' BEFORE 'House';
  ALTER TYPE "public"."enum__info_categories_v_version_icon" ADD VALUE 'FileCheck' BEFORE 'House';
  ALTER TYPE "public"."enum__info_categories_v_version_icon" ADD VALUE 'HandHeart' BEFORE 'House';
  ALTER TYPE "public"."enum__info_categories_v_version_icon" ADD VALUE 'Headset' BEFORE 'House';
  ALTER TYPE "public"."enum__info_categories_v_version_icon" ADD VALUE 'Gem' BEFORE 'House';
  ALTER TYPE "public"."enum__info_categories_v_version_icon" ADD VALUE 'Layers' BEFORE 'House';
  ALTER TYPE "public"."enum_price_items_price_type" ADD VALUE 'from';
  ALTER TYPE "public"."enum_price_items_price_type" ADD VALUE 'request';
  ALTER TYPE "public"."enum_price_items_price_type" ADD VALUE 'free';
  ALTER TYPE "public"."enum_price_items_price_type" ADD VALUE 'included';
  ALTER TYPE "public"."enum_price_items_price_type" ADD VALUE 'external';
  ALTER TYPE "public"."enum__price_items_v_version_price_type" ADD VALUE 'from';
  ALTER TYPE "public"."enum__price_items_v_version_price_type" ADD VALUE 'request';
  ALTER TYPE "public"."enum__price_items_v_version_price_type" ADD VALUE 'free';
  ALTER TYPE "public"."enum__price_items_v_version_price_type" ADD VALUE 'included';
  ALTER TYPE "public"."enum__price_items_v_version_price_type" ADD VALUE 'external';
  CREATE TABLE "site_seo_price_sections_cards" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"visible" boolean DEFAULT true,
  	"title" varchar,
  	"description" varchar,
  	"icon" "enum_site_seo_price_sections_cards_icon",
  	"image_id" integer,
  	"alt" varchar,
  	"button" varchar,
  	"page_id" integer,
  	"route" "enum_site_seo_price_sections_cards_route",
  	"tariff_id" integer
  );
  
  CREATE TABLE "site_seo_price_sections_categories" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"category_id" integer,
  	"icon" "enum_site_seo_price_sections_categories_icon"
  );
  
  CREATE TABLE "site_seo_price_sections" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"kind" "enum_site_seo_price_sections_kind",
  	"visible" boolean DEFAULT true,
  	"title" varchar,
  	"subtitle" varchar,
  	"description" varchar,
  	"icon" "enum_site_seo_price_sections_icon",
  	"image_id" integer,
  	"alt" varchar,
  	"button" varchar,
  	"secondary" varchar,
  	"page_id" integer,
  	"route" "enum_site_seo_price_sections_route"
  );
  
  CREATE TABLE "site_seo_price_pdf_documents" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"visible" boolean DEFAULT false,
  	"primary" boolean DEFAULT false,
  	"title" varchar,
  	"description" varchar,
  	"button" varchar,
  	"date" timestamp(3) with time zone,
  	"source" "enum_site_seo_price_pdf_documents_source",
  	"file_id" integer
  );
  
  CREATE TABLE "site_seo_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"funeral_offers_id" integer,
  	"faqs_id" integer
  );
  
  CREATE TABLE "_site_seo_v_version_price_sections_cards" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"visible" boolean DEFAULT true,
  	"title" varchar,
  	"description" varchar,
  	"icon" "enum__site_seo_v_version_price_sections_cards_icon",
  	"image_id" integer,
  	"alt" varchar,
  	"button" varchar,
  	"page_id" integer,
  	"route" "enum__site_seo_v_version_price_sections_cards_route",
  	"tariff_id" integer,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_site_seo_v_version_price_sections_categories" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"category_id" integer,
  	"icon" "enum__site_seo_v_version_price_sections_categories_icon",
  	"_uuid" varchar
  );
  
  CREATE TABLE "_site_seo_v_version_price_sections" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"kind" "enum__site_seo_v_version_price_sections_kind",
  	"visible" boolean DEFAULT true,
  	"title" varchar,
  	"subtitle" varchar,
  	"description" varchar,
  	"icon" "enum__site_seo_v_version_price_sections_icon",
  	"image_id" integer,
  	"alt" varchar,
  	"button" varchar,
  	"secondary" varchar,
  	"page_id" integer,
  	"route" "enum__site_seo_v_version_price_sections_route",
  	"_uuid" varchar
  );
  
  CREATE TABLE "_site_seo_v_version_price_pdf_documents" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"visible" boolean DEFAULT false,
  	"primary" boolean DEFAULT false,
  	"title" varchar,
  	"description" varchar,
  	"button" varchar,
  	"date" timestamp(3) with time zone,
  	"source" "enum__site_seo_v_version_price_pdf_documents_source",
  	"file_id" integer,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_site_seo_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"funeral_offers_id" integer,
  	"faqs_id" integer
  );
  
  CREATE TABLE "price_items_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"price_items_id" integer
  );
  
  CREATE TABLE "_price_items_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"price_items_id" integer
  );
  
  ALTER TABLE "site_seo" ADD COLUMN "prices_initialized" boolean;
  ALTER TABLE "site_seo" ADD COLUMN "service_pricing_visible" boolean DEFAULT true;
  ALTER TABLE "site_seo" ADD COLUMN "service_pricing_title" varchar;
  ALTER TABLE "site_seo" ADD COLUMN "service_pricing_description" varchar;
  ALTER TABLE "site_seo" ADD COLUMN "service_pricing_show_exact" boolean DEFAULT true;
  ALTER TABLE "site_seo" ADD COLUMN "service_pricing_show_add" boolean DEFAULT true;
  ALTER TABLE "site_seo" ADD COLUMN "service_pricing_show_list" boolean DEFAULT true;
  ALTER TABLE "site_seo" ADD COLUMN "service_pricing_exact" varchar;
  ALTER TABLE "site_seo" ADD COLUMN "service_pricing_add" varchar;
  ALTER TABLE "site_seo" ADD COLUMN "service_pricing_list" varchar;
  ALTER TABLE "site_seo" ADD COLUMN "price_pdf_enabled" boolean DEFAULT false;
  ALTER TABLE "site_seo" ADD COLUMN "price_pdf_hero" boolean DEFAULT false;
  ALTER TABLE "site_seo" ADD COLUMN "price_pdf_section" boolean DEFAULT false;
  ALTER TABLE "_site_seo_v" ADD COLUMN "version_prices_initialized" boolean;
  ALTER TABLE "_site_seo_v" ADD COLUMN "version_service_pricing_visible" boolean DEFAULT true;
  ALTER TABLE "_site_seo_v" ADD COLUMN "version_service_pricing_title" varchar;
  ALTER TABLE "_site_seo_v" ADD COLUMN "version_service_pricing_description" varchar;
  ALTER TABLE "_site_seo_v" ADD COLUMN "version_service_pricing_show_exact" boolean DEFAULT true;
  ALTER TABLE "_site_seo_v" ADD COLUMN "version_service_pricing_show_add" boolean DEFAULT true;
  ALTER TABLE "_site_seo_v" ADD COLUMN "version_service_pricing_show_list" boolean DEFAULT true;
  ALTER TABLE "_site_seo_v" ADD COLUMN "version_service_pricing_exact" varchar;
  ALTER TABLE "_site_seo_v" ADD COLUMN "version_service_pricing_add" varchar;
  ALTER TABLE "_site_seo_v" ADD COLUMN "version_service_pricing_list" varchar;
  ALTER TABLE "_site_seo_v" ADD COLUMN "version_price_pdf_enabled" boolean DEFAULT false;
  ALTER TABLE "_site_seo_v" ADD COLUMN "version_price_pdf_hero" boolean DEFAULT false;
  ALTER TABLE "_site_seo_v" ADD COLUMN "version_price_pdf_section" boolean DEFAULT false;
  ALTER TABLE "price_items" ADD COLUMN "service_id" integer;
  ALTER TABLE "price_items" ADD COLUMN "included_in_id" integer;
  ALTER TABLE "price_items" ADD COLUMN "terms" varchar;
  ALTER TABLE "price_items" ADD COLUMN "reviewed_on" timestamp(3) with time zone;
  ALTER TABLE "price_items" ADD COLUMN "approved" boolean DEFAULT false;
  ALTER TABLE "price_items" ADD COLUMN "internal_source" varchar;
  ALTER TABLE "price_items" ADD COLUMN "internal_note" varchar;
  ALTER TABLE "price_items" ADD COLUMN "visible" boolean DEFAULT true;
  ALTER TABLE "price_items" ADD COLUMN "show_on_service" boolean DEFAULT true;
  ALTER TABLE "price_items" ADD COLUMN "calculator" boolean DEFAULT true;
  ALTER TABLE "price_items" ADD COLUMN "quantity_limit" numeric DEFAULT 1;
  ALTER TABLE "price_items" ADD COLUMN "standalone" boolean;
  ALTER TABLE "_price_items_v" ADD COLUMN "version_service_id" integer;
  ALTER TABLE "_price_items_v" ADD COLUMN "version_included_in_id" integer;
  ALTER TABLE "_price_items_v" ADD COLUMN "version_terms" varchar;
  ALTER TABLE "_price_items_v" ADD COLUMN "version_reviewed_on" timestamp(3) with time zone;
  ALTER TABLE "_price_items_v" ADD COLUMN "version_approved" boolean DEFAULT false;
  ALTER TABLE "_price_items_v" ADD COLUMN "version_internal_source" varchar;
  ALTER TABLE "_price_items_v" ADD COLUMN "version_internal_note" varchar;
  ALTER TABLE "_price_items_v" ADD COLUMN "version_visible" boolean DEFAULT true;
  ALTER TABLE "_price_items_v" ADD COLUMN "version_show_on_service" boolean DEFAULT true;
  ALTER TABLE "_price_items_v" ADD COLUMN "version_calculator" boolean DEFAULT true;
  ALTER TABLE "_price_items_v" ADD COLUMN "version_quantity_limit" numeric DEFAULT 1;
  ALTER TABLE "_price_items_v" ADD COLUMN "version_standalone" boolean;
  ALTER TABLE "leads" ADD COLUMN "estimate_snapshot" jsonb;
  ALTER TABLE "site_seo_price_sections_cards" ADD CONSTRAINT "site_seo_price_sections_cards_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "site_seo_price_sections_cards" ADD CONSTRAINT "site_seo_price_sections_cards_page_id_pages_id_fk" FOREIGN KEY ("page_id") REFERENCES "public"."pages"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "site_seo_price_sections_cards" ADD CONSTRAINT "site_seo_price_sections_cards_tariff_id_price_items_id_fk" FOREIGN KEY ("tariff_id") REFERENCES "public"."price_items"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "site_seo_price_sections_cards" ADD CONSTRAINT "site_seo_price_sections_cards_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_seo_price_sections"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_seo_price_sections_categories" ADD CONSTRAINT "site_seo_price_sections_categories_category_id_service_categories_id_fk" FOREIGN KEY ("category_id") REFERENCES "public"."service_categories"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "site_seo_price_sections_categories" ADD CONSTRAINT "site_seo_price_sections_categories_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_seo_price_sections"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_seo_price_sections" ADD CONSTRAINT "site_seo_price_sections_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "site_seo_price_sections" ADD CONSTRAINT "site_seo_price_sections_page_id_pages_id_fk" FOREIGN KEY ("page_id") REFERENCES "public"."pages"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "site_seo_price_sections" ADD CONSTRAINT "site_seo_price_sections_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_seo"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_seo_price_pdf_documents" ADD CONSTRAINT "site_seo_price_pdf_documents_file_id_media_id_fk" FOREIGN KEY ("file_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "site_seo_price_pdf_documents" ADD CONSTRAINT "site_seo_price_pdf_documents_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_seo"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_seo_rels" ADD CONSTRAINT "site_seo_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."site_seo"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_seo_rels" ADD CONSTRAINT "site_seo_rels_funeral_offers_fk" FOREIGN KEY ("funeral_offers_id") REFERENCES "public"."funeral_offers"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_seo_rels" ADD CONSTRAINT "site_seo_rels_faqs_fk" FOREIGN KEY ("faqs_id") REFERENCES "public"."faqs"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_seo_v_version_price_sections_cards" ADD CONSTRAINT "_site_seo_v_version_price_sections_cards_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_site_seo_v_version_price_sections_cards" ADD CONSTRAINT "_site_seo_v_version_price_sections_cards_page_id_pages_id_fk" FOREIGN KEY ("page_id") REFERENCES "public"."pages"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_site_seo_v_version_price_sections_cards" ADD CONSTRAINT "_site_seo_v_version_price_sections_cards_tariff_id_price_items_id_fk" FOREIGN KEY ("tariff_id") REFERENCES "public"."price_items"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_site_seo_v_version_price_sections_cards" ADD CONSTRAINT "_site_seo_v_version_price_sections_cards_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_seo_v_version_price_sections"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_seo_v_version_price_sections_categories" ADD CONSTRAINT "_site_seo_v_version_price_sections_categories_category_id_service_categories_id_fk" FOREIGN KEY ("category_id") REFERENCES "public"."service_categories"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_site_seo_v_version_price_sections_categories" ADD CONSTRAINT "_site_seo_v_version_price_sections_categories_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_seo_v_version_price_sections"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_seo_v_version_price_sections" ADD CONSTRAINT "_site_seo_v_version_price_sections_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_site_seo_v_version_price_sections" ADD CONSTRAINT "_site_seo_v_version_price_sections_page_id_pages_id_fk" FOREIGN KEY ("page_id") REFERENCES "public"."pages"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_site_seo_v_version_price_sections" ADD CONSTRAINT "_site_seo_v_version_price_sections_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_seo_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_seo_v_version_price_pdf_documents" ADD CONSTRAINT "_site_seo_v_version_price_pdf_documents_file_id_media_id_fk" FOREIGN KEY ("file_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_site_seo_v_version_price_pdf_documents" ADD CONSTRAINT "_site_seo_v_version_price_pdf_documents_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_seo_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_seo_v_rels" ADD CONSTRAINT "_site_seo_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_site_seo_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_seo_v_rels" ADD CONSTRAINT "_site_seo_v_rels_funeral_offers_fk" FOREIGN KEY ("funeral_offers_id") REFERENCES "public"."funeral_offers"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_seo_v_rels" ADD CONSTRAINT "_site_seo_v_rels_faqs_fk" FOREIGN KEY ("faqs_id") REFERENCES "public"."faqs"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "price_items_rels" ADD CONSTRAINT "price_items_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."price_items"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "price_items_rels" ADD CONSTRAINT "price_items_rels_price_items_fk" FOREIGN KEY ("price_items_id") REFERENCES "public"."price_items"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_price_items_v_rels" ADD CONSTRAINT "_price_items_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_price_items_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_price_items_v_rels" ADD CONSTRAINT "_price_items_v_rels_price_items_fk" FOREIGN KEY ("price_items_id") REFERENCES "public"."price_items"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "site_seo_price_sections_cards_order_idx" ON "site_seo_price_sections_cards" USING btree ("_order");
  CREATE INDEX "site_seo_price_sections_cards_parent_id_idx" ON "site_seo_price_sections_cards" USING btree ("_parent_id");
  CREATE INDEX "site_seo_price_sections_cards_image_idx" ON "site_seo_price_sections_cards" USING btree ("image_id");
  CREATE INDEX "site_seo_price_sections_cards_page_idx" ON "site_seo_price_sections_cards" USING btree ("page_id");
  CREATE INDEX "site_seo_price_sections_cards_tariff_idx" ON "site_seo_price_sections_cards" USING btree ("tariff_id");
  CREATE INDEX "site_seo_price_sections_categories_order_idx" ON "site_seo_price_sections_categories" USING btree ("_order");
  CREATE INDEX "site_seo_price_sections_categories_parent_id_idx" ON "site_seo_price_sections_categories" USING btree ("_parent_id");
  CREATE INDEX "site_seo_price_sections_categories_category_idx" ON "site_seo_price_sections_categories" USING btree ("category_id");
  CREATE INDEX "site_seo_price_sections_order_idx" ON "site_seo_price_sections" USING btree ("_order");
  CREATE INDEX "site_seo_price_sections_parent_id_idx" ON "site_seo_price_sections" USING btree ("_parent_id");
  CREATE INDEX "site_seo_price_sections_image_idx" ON "site_seo_price_sections" USING btree ("image_id");
  CREATE INDEX "site_seo_price_sections_page_idx" ON "site_seo_price_sections" USING btree ("page_id");
  CREATE INDEX "site_seo_price_pdf_documents_order_idx" ON "site_seo_price_pdf_documents" USING btree ("_order");
  CREATE INDEX "site_seo_price_pdf_documents_parent_id_idx" ON "site_seo_price_pdf_documents" USING btree ("_parent_id");
  CREATE INDEX "site_seo_price_pdf_documents_file_idx" ON "site_seo_price_pdf_documents" USING btree ("file_id");
  CREATE INDEX "site_seo_rels_order_idx" ON "site_seo_rels" USING btree ("order");
  CREATE INDEX "site_seo_rels_parent_idx" ON "site_seo_rels" USING btree ("parent_id");
  CREATE INDEX "site_seo_rels_path_idx" ON "site_seo_rels" USING btree ("path");
  CREATE INDEX "site_seo_rels_funeral_offers_id_idx" ON "site_seo_rels" USING btree ("funeral_offers_id");
  CREATE INDEX "site_seo_rels_faqs_id_idx" ON "site_seo_rels" USING btree ("faqs_id");
  CREATE INDEX "_site_seo_v_version_price_sections_cards_order_idx" ON "_site_seo_v_version_price_sections_cards" USING btree ("_order");
  CREATE INDEX "_site_seo_v_version_price_sections_cards_parent_id_idx" ON "_site_seo_v_version_price_sections_cards" USING btree ("_parent_id");
  CREATE INDEX "_site_seo_v_version_price_sections_cards_image_idx" ON "_site_seo_v_version_price_sections_cards" USING btree ("image_id");
  CREATE INDEX "_site_seo_v_version_price_sections_cards_page_idx" ON "_site_seo_v_version_price_sections_cards" USING btree ("page_id");
  CREATE INDEX "_site_seo_v_version_price_sections_cards_tariff_idx" ON "_site_seo_v_version_price_sections_cards" USING btree ("tariff_id");
  CREATE INDEX "_site_seo_v_version_price_sections_categories_order_idx" ON "_site_seo_v_version_price_sections_categories" USING btree ("_order");
  CREATE INDEX "_site_seo_v_version_price_sections_categories_parent_id_idx" ON "_site_seo_v_version_price_sections_categories" USING btree ("_parent_id");
  CREATE INDEX "_site_seo_v_version_price_sections_categories_category_idx" ON "_site_seo_v_version_price_sections_categories" USING btree ("category_id");
  CREATE INDEX "_site_seo_v_version_price_sections_order_idx" ON "_site_seo_v_version_price_sections" USING btree ("_order");
  CREATE INDEX "_site_seo_v_version_price_sections_parent_id_idx" ON "_site_seo_v_version_price_sections" USING btree ("_parent_id");
  CREATE INDEX "_site_seo_v_version_price_sections_image_idx" ON "_site_seo_v_version_price_sections" USING btree ("image_id");
  CREATE INDEX "_site_seo_v_version_price_sections_page_idx" ON "_site_seo_v_version_price_sections" USING btree ("page_id");
  CREATE INDEX "_site_seo_v_version_price_pdf_documents_order_idx" ON "_site_seo_v_version_price_pdf_documents" USING btree ("_order");
  CREATE INDEX "_site_seo_v_version_price_pdf_documents_parent_id_idx" ON "_site_seo_v_version_price_pdf_documents" USING btree ("_parent_id");
  CREATE INDEX "_site_seo_v_version_price_pdf_documents_file_idx" ON "_site_seo_v_version_price_pdf_documents" USING btree ("file_id");
  CREATE INDEX "_site_seo_v_rels_order_idx" ON "_site_seo_v_rels" USING btree ("order");
  CREATE INDEX "_site_seo_v_rels_parent_idx" ON "_site_seo_v_rels" USING btree ("parent_id");
  CREATE INDEX "_site_seo_v_rels_path_idx" ON "_site_seo_v_rels" USING btree ("path");
  CREATE INDEX "_site_seo_v_rels_funeral_offers_id_idx" ON "_site_seo_v_rels" USING btree ("funeral_offers_id");
  CREATE INDEX "_site_seo_v_rels_faqs_id_idx" ON "_site_seo_v_rels" USING btree ("faqs_id");
  CREATE INDEX "price_items_rels_order_idx" ON "price_items_rels" USING btree ("order");
  CREATE INDEX "price_items_rels_parent_idx" ON "price_items_rels" USING btree ("parent_id");
  CREATE INDEX "price_items_rels_path_idx" ON "price_items_rels" USING btree ("path");
  CREATE INDEX "price_items_rels_price_items_id_idx" ON "price_items_rels" USING btree ("price_items_id");
  CREATE INDEX "_price_items_v_rels_order_idx" ON "_price_items_v_rels" USING btree ("order");
  CREATE INDEX "_price_items_v_rels_parent_idx" ON "_price_items_v_rels" USING btree ("parent_id");
  CREATE INDEX "_price_items_v_rels_path_idx" ON "_price_items_v_rels" USING btree ("path");
  CREATE INDEX "_price_items_v_rels_price_items_id_idx" ON "_price_items_v_rels" USING btree ("price_items_id");
  ALTER TABLE "price_items" ADD CONSTRAINT "price_items_service_id_services_id_fk" FOREIGN KEY ("service_id") REFERENCES "public"."services"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "price_items" ADD CONSTRAINT "price_items_included_in_id_funeral_offers_id_fk" FOREIGN KEY ("included_in_id") REFERENCES "public"."funeral_offers"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_price_items_v" ADD CONSTRAINT "_price_items_v_version_service_id_services_id_fk" FOREIGN KEY ("version_service_id") REFERENCES "public"."services"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_price_items_v" ADD CONSTRAINT "_price_items_v_version_included_in_id_funeral_offers_id_fk" FOREIGN KEY ("version_included_in_id") REFERENCES "public"."funeral_offers"("id") ON DELETE set null ON UPDATE no action;
  CREATE UNIQUE INDEX "price_items_service_idx" ON "price_items" USING btree ("service_id");
  CREATE INDEX "price_items_included_in_idx" ON "price_items" USING btree ("included_in_id");
  CREATE INDEX "_price_items_v_version_version_service_idx" ON "_price_items_v" USING btree ("version_service_id");
  CREATE INDEX "_price_items_v_version_version_included_in_idx" ON "_price_items_v" USING btree ("version_included_in_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "site_seo_price_sections_cards" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "site_seo_price_sections_categories" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "site_seo_price_sections" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "site_seo_price_pdf_documents" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "site_seo_rels" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_site_seo_v_version_price_sections_cards" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_site_seo_v_version_price_sections_categories" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_site_seo_v_version_price_sections" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_site_seo_v_version_price_pdf_documents" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_site_seo_v_rels" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "price_items_rels" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_price_items_v_rels" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "site_seo_price_sections_cards" CASCADE;
  DROP TABLE "site_seo_price_sections_categories" CASCADE;
  DROP TABLE "site_seo_price_sections" CASCADE;
  DROP TABLE "site_seo_price_pdf_documents" CASCADE;
  DROP TABLE "site_seo_rels" CASCADE;
  DROP TABLE "_site_seo_v_version_price_sections_cards" CASCADE;
  DROP TABLE "_site_seo_v_version_price_sections_categories" CASCADE;
  DROP TABLE "_site_seo_v_version_price_sections" CASCADE;
  DROP TABLE "_site_seo_v_version_price_pdf_documents" CASCADE;
  DROP TABLE "_site_seo_v_rels" CASCADE;
  DROP TABLE "price_items_rels" CASCADE;
  DROP TABLE "_price_items_v_rels" CASCADE;
  ALTER TABLE "price_items" DROP CONSTRAINT "price_items_service_id_services_id_fk";
  
  ALTER TABLE "price_items" DROP CONSTRAINT "price_items_included_in_id_funeral_offers_id_fk";
  
  ALTER TABLE "_price_items_v" DROP CONSTRAINT "_price_items_v_version_service_id_services_id_fk";
  
  ALTER TABLE "_price_items_v" DROP CONSTRAINT "_price_items_v_version_included_in_id_funeral_offers_id_fk";
  
  ALTER TABLE "site_seo_blocks_benefits_items" ALTER COLUMN "icon" SET DATA TYPE text;
  DROP TYPE "public"."enum_site_seo_blocks_benefits_items_icon";
  CREATE TYPE "public"."enum_site_seo_blocks_benefits_items_icon" AS ENUM('House', 'Hospital', 'Plane', 'HeartHandshake', 'ReceiptText', 'Clock', 'ClipboardCheck', 'Wallet', 'MapPin', 'Flower2', 'Flame', 'FileText', 'Package', 'Truck', 'Church', 'Landmark', 'Utensils');
  ALTER TABLE "site_seo_blocks_benefits_items" ALTER COLUMN "icon" SET DATA TYPE "public"."enum_site_seo_blocks_benefits_items_icon" USING "icon"::"public"."enum_site_seo_blocks_benefits_items_icon";
  ALTER TABLE "site_seo_blocks_competencies_items" ALTER COLUMN "icon" SET DATA TYPE text;
  DROP TYPE "public"."enum_site_seo_blocks_competencies_items_icon";
  CREATE TYPE "public"."enum_site_seo_blocks_competencies_items_icon" AS ENUM('House', 'Hospital', 'Plane', 'HeartHandshake', 'ReceiptText', 'Clock', 'ClipboardCheck', 'Wallet', 'MapPin', 'Flower2', 'Flame', 'FileText', 'Package', 'Truck', 'Church', 'Landmark', 'Utensils');
  ALTER TABLE "site_seo_blocks_competencies_items" ALTER COLUMN "icon" SET DATA TYPE "public"."enum_site_seo_blocks_competencies_items_icon" USING "icon"::"public"."enum_site_seo_blocks_competencies_items_icon";
  ALTER TABLE "site_seo_blocks_steps_items" ALTER COLUMN "icon" SET DATA TYPE text;
  DROP TYPE "public"."enum_site_seo_blocks_steps_items_icon";
  CREATE TYPE "public"."enum_site_seo_blocks_steps_items_icon" AS ENUM('House', 'Hospital', 'Plane', 'HeartHandshake', 'ReceiptText', 'Clock', 'ClipboardCheck', 'Wallet', 'MapPin', 'Flower2', 'Flame', 'FileText', 'Package', 'Truck', 'Church', 'Landmark', 'Utensils');
  ALTER TABLE "site_seo_blocks_steps_items" ALTER COLUMN "icon" SET DATA TYPE "public"."enum_site_seo_blocks_steps_items_icon" USING "icon"::"public"."enum_site_seo_blocks_steps_items_icon";
  ALTER TABLE "site_seo_blocks_info_guide_scenarios" ALTER COLUMN "icon" SET DATA TYPE text;
  DROP TYPE "public"."enum_site_seo_blocks_info_guide_scenarios_icon";
  CREATE TYPE "public"."enum_site_seo_blocks_info_guide_scenarios_icon" AS ENUM('House', 'Hospital', 'Plane', 'HeartHandshake', 'ReceiptText', 'Clock', 'ClipboardCheck', 'Wallet', 'MapPin', 'Flower2', 'Flame', 'FileText', 'Package', 'Truck', 'Church', 'Landmark', 'Utensils');
  ALTER TABLE "site_seo_blocks_info_guide_scenarios" ALTER COLUMN "icon" SET DATA TYPE "public"."enum_site_seo_blocks_info_guide_scenarios_icon" USING "icon"::"public"."enum_site_seo_blocks_info_guide_scenarios_icon";
  ALTER TABLE "_site_seo_v_blocks_benefits_items" ALTER COLUMN "icon" SET DATA TYPE text;
  DROP TYPE "public"."enum__site_seo_v_blocks_benefits_items_icon";
  CREATE TYPE "public"."enum__site_seo_v_blocks_benefits_items_icon" AS ENUM('House', 'Hospital', 'Plane', 'HeartHandshake', 'ReceiptText', 'Clock', 'ClipboardCheck', 'Wallet', 'MapPin', 'Flower2', 'Flame', 'FileText', 'Package', 'Truck', 'Church', 'Landmark', 'Utensils');
  ALTER TABLE "_site_seo_v_blocks_benefits_items" ALTER COLUMN "icon" SET DATA TYPE "public"."enum__site_seo_v_blocks_benefits_items_icon" USING "icon"::"public"."enum__site_seo_v_blocks_benefits_items_icon";
  ALTER TABLE "_site_seo_v_blocks_competencies_items" ALTER COLUMN "icon" SET DATA TYPE text;
  DROP TYPE "public"."enum__site_seo_v_blocks_competencies_items_icon";
  CREATE TYPE "public"."enum__site_seo_v_blocks_competencies_items_icon" AS ENUM('House', 'Hospital', 'Plane', 'HeartHandshake', 'ReceiptText', 'Clock', 'ClipboardCheck', 'Wallet', 'MapPin', 'Flower2', 'Flame', 'FileText', 'Package', 'Truck', 'Church', 'Landmark', 'Utensils');
  ALTER TABLE "_site_seo_v_blocks_competencies_items" ALTER COLUMN "icon" SET DATA TYPE "public"."enum__site_seo_v_blocks_competencies_items_icon" USING "icon"::"public"."enum__site_seo_v_blocks_competencies_items_icon";
  ALTER TABLE "_site_seo_v_blocks_steps_items" ALTER COLUMN "icon" SET DATA TYPE text;
  DROP TYPE "public"."enum__site_seo_v_blocks_steps_items_icon";
  CREATE TYPE "public"."enum__site_seo_v_blocks_steps_items_icon" AS ENUM('House', 'Hospital', 'Plane', 'HeartHandshake', 'ReceiptText', 'Clock', 'ClipboardCheck', 'Wallet', 'MapPin', 'Flower2', 'Flame', 'FileText', 'Package', 'Truck', 'Church', 'Landmark', 'Utensils');
  ALTER TABLE "_site_seo_v_blocks_steps_items" ALTER COLUMN "icon" SET DATA TYPE "public"."enum__site_seo_v_blocks_steps_items_icon" USING "icon"::"public"."enum__site_seo_v_blocks_steps_items_icon";
  ALTER TABLE "_site_seo_v_blocks_info_guide_scenarios" ALTER COLUMN "icon" SET DATA TYPE text;
  DROP TYPE "public"."enum__site_seo_v_blocks_info_guide_scenarios_icon";
  CREATE TYPE "public"."enum__site_seo_v_blocks_info_guide_scenarios_icon" AS ENUM('House', 'Hospital', 'Plane', 'HeartHandshake', 'ReceiptText', 'Clock', 'ClipboardCheck', 'Wallet', 'MapPin', 'Flower2', 'Flame', 'FileText', 'Package', 'Truck', 'Church', 'Landmark', 'Utensils');
  ALTER TABLE "_site_seo_v_blocks_info_guide_scenarios" ALTER COLUMN "icon" SET DATA TYPE "public"."enum__site_seo_v_blocks_info_guide_scenarios_icon" USING "icon"::"public"."enum__site_seo_v_blocks_info_guide_scenarios_icon";
  ALTER TABLE "info_articles" ALTER COLUMN "icon" SET DATA TYPE text;
  DROP TYPE "public"."enum_info_articles_icon";
  CREATE TYPE "public"."enum_info_articles_icon" AS ENUM('House', 'Hospital', 'Plane', 'HeartHandshake', 'ReceiptText', 'Clock', 'ClipboardCheck', 'Wallet', 'MapPin', 'Flower2', 'Flame', 'FileText', 'Package', 'Truck', 'Church', 'Landmark', 'Utensils');
  ALTER TABLE "info_articles" ALTER COLUMN "icon" SET DATA TYPE "public"."enum_info_articles_icon" USING "icon"::"public"."enum_info_articles_icon";
  ALTER TABLE "_info_articles_v" ALTER COLUMN "version_icon" SET DATA TYPE text;
  DROP TYPE "public"."enum__info_articles_v_version_icon";
  CREATE TYPE "public"."enum__info_articles_v_version_icon" AS ENUM('House', 'Hospital', 'Plane', 'HeartHandshake', 'ReceiptText', 'Clock', 'ClipboardCheck', 'Wallet', 'MapPin', 'Flower2', 'Flame', 'FileText', 'Package', 'Truck', 'Church', 'Landmark', 'Utensils');
  ALTER TABLE "_info_articles_v" ALTER COLUMN "version_icon" SET DATA TYPE "public"."enum__info_articles_v_version_icon" USING "version_icon"::"public"."enum__info_articles_v_version_icon";
  ALTER TABLE "info_categories" ALTER COLUMN "icon" SET DATA TYPE text;
  DROP TYPE "public"."enum_info_categories_icon";
  CREATE TYPE "public"."enum_info_categories_icon" AS ENUM('House', 'Hospital', 'Plane', 'HeartHandshake', 'ReceiptText', 'Clock', 'ClipboardCheck', 'Wallet', 'MapPin', 'Flower2', 'Flame', 'FileText', 'Package', 'Truck', 'Church', 'Landmark', 'Utensils');
  ALTER TABLE "info_categories" ALTER COLUMN "icon" SET DATA TYPE "public"."enum_info_categories_icon" USING "icon"::"public"."enum_info_categories_icon";
  ALTER TABLE "_info_categories_v" ALTER COLUMN "version_icon" SET DATA TYPE text;
  DROP TYPE "public"."enum__info_categories_v_version_icon";
  CREATE TYPE "public"."enum__info_categories_v_version_icon" AS ENUM('House', 'Hospital', 'Plane', 'HeartHandshake', 'ReceiptText', 'Clock', 'ClipboardCheck', 'Wallet', 'MapPin', 'Flower2', 'Flame', 'FileText', 'Package', 'Truck', 'Church', 'Landmark', 'Utensils');
  ALTER TABLE "_info_categories_v" ALTER COLUMN "version_icon" SET DATA TYPE "public"."enum__info_categories_v_version_icon" USING "version_icon"::"public"."enum__info_categories_v_version_icon";
  ALTER TABLE "price_items" ALTER COLUMN "price_type" SET DATA TYPE text;
  ALTER TABLE "price_items" ALTER COLUMN "price_type" SET DEFAULT 'on-request'::text;
  DROP TYPE "public"."enum_price_items_price_type";
  CREATE TYPE "public"."enum_price_items_price_type" AS ENUM('fixed', 'range', 'on-request');
  ALTER TABLE "price_items" ALTER COLUMN "price_type" SET DEFAULT 'on-request'::"public"."enum_price_items_price_type";
  ALTER TABLE "price_items" ALTER COLUMN "price_type" SET DATA TYPE "public"."enum_price_items_price_type" USING "price_type"::"public"."enum_price_items_price_type";
  ALTER TABLE "_price_items_v" ALTER COLUMN "version_price_type" SET DATA TYPE text;
  ALTER TABLE "_price_items_v" ALTER COLUMN "version_price_type" SET DEFAULT 'on-request'::text;
  DROP TYPE "public"."enum__price_items_v_version_price_type";
  CREATE TYPE "public"."enum__price_items_v_version_price_type" AS ENUM('fixed', 'range', 'on-request');
  ALTER TABLE "_price_items_v" ALTER COLUMN "version_price_type" SET DEFAULT 'on-request'::"public"."enum__price_items_v_version_price_type";
  ALTER TABLE "_price_items_v" ALTER COLUMN "version_price_type" SET DATA TYPE "public"."enum__price_items_v_version_price_type" USING "version_price_type"::"public"."enum__price_items_v_version_price_type";
  DROP INDEX "price_items_service_idx";
  DROP INDEX "price_items_included_in_idx";
  DROP INDEX "_price_items_v_version_version_service_idx";
  DROP INDEX "_price_items_v_version_version_included_in_idx";
  ALTER TABLE "site_seo" DROP COLUMN "prices_initialized";
  ALTER TABLE "site_seo" DROP COLUMN "service_pricing_visible";
  ALTER TABLE "site_seo" DROP COLUMN "service_pricing_title";
  ALTER TABLE "site_seo" DROP COLUMN "service_pricing_description";
  ALTER TABLE "site_seo" DROP COLUMN "service_pricing_show_exact";
  ALTER TABLE "site_seo" DROP COLUMN "service_pricing_show_add";
  ALTER TABLE "site_seo" DROP COLUMN "service_pricing_show_list";
  ALTER TABLE "site_seo" DROP COLUMN "service_pricing_exact";
  ALTER TABLE "site_seo" DROP COLUMN "service_pricing_add";
  ALTER TABLE "site_seo" DROP COLUMN "service_pricing_list";
  ALTER TABLE "site_seo" DROP COLUMN "price_pdf_enabled";
  ALTER TABLE "site_seo" DROP COLUMN "price_pdf_hero";
  ALTER TABLE "site_seo" DROP COLUMN "price_pdf_section";
  ALTER TABLE "_site_seo_v" DROP COLUMN "version_prices_initialized";
  ALTER TABLE "_site_seo_v" DROP COLUMN "version_service_pricing_visible";
  ALTER TABLE "_site_seo_v" DROP COLUMN "version_service_pricing_title";
  ALTER TABLE "_site_seo_v" DROP COLUMN "version_service_pricing_description";
  ALTER TABLE "_site_seo_v" DROP COLUMN "version_service_pricing_show_exact";
  ALTER TABLE "_site_seo_v" DROP COLUMN "version_service_pricing_show_add";
  ALTER TABLE "_site_seo_v" DROP COLUMN "version_service_pricing_show_list";
  ALTER TABLE "_site_seo_v" DROP COLUMN "version_service_pricing_exact";
  ALTER TABLE "_site_seo_v" DROP COLUMN "version_service_pricing_add";
  ALTER TABLE "_site_seo_v" DROP COLUMN "version_service_pricing_list";
  ALTER TABLE "_site_seo_v" DROP COLUMN "version_price_pdf_enabled";
  ALTER TABLE "_site_seo_v" DROP COLUMN "version_price_pdf_hero";
  ALTER TABLE "_site_seo_v" DROP COLUMN "version_price_pdf_section";
  ALTER TABLE "price_items" DROP COLUMN "service_id";
  ALTER TABLE "price_items" DROP COLUMN "included_in_id";
  ALTER TABLE "price_items" DROP COLUMN "terms";
  ALTER TABLE "price_items" DROP COLUMN "reviewed_on";
  ALTER TABLE "price_items" DROP COLUMN "approved";
  ALTER TABLE "price_items" DROP COLUMN "internal_source";
  ALTER TABLE "price_items" DROP COLUMN "internal_note";
  ALTER TABLE "price_items" DROP COLUMN "visible";
  ALTER TABLE "price_items" DROP COLUMN "show_on_service";
  ALTER TABLE "price_items" DROP COLUMN "calculator";
  ALTER TABLE "price_items" DROP COLUMN "quantity_limit";
  ALTER TABLE "price_items" DROP COLUMN "standalone";
  ALTER TABLE "_price_items_v" DROP COLUMN "version_service_id";
  ALTER TABLE "_price_items_v" DROP COLUMN "version_included_in_id";
  ALTER TABLE "_price_items_v" DROP COLUMN "version_terms";
  ALTER TABLE "_price_items_v" DROP COLUMN "version_reviewed_on";
  ALTER TABLE "_price_items_v" DROP COLUMN "version_approved";
  ALTER TABLE "_price_items_v" DROP COLUMN "version_internal_source";
  ALTER TABLE "_price_items_v" DROP COLUMN "version_internal_note";
  ALTER TABLE "_price_items_v" DROP COLUMN "version_visible";
  ALTER TABLE "_price_items_v" DROP COLUMN "version_show_on_service";
  ALTER TABLE "_price_items_v" DROP COLUMN "version_calculator";
  ALTER TABLE "_price_items_v" DROP COLUMN "version_quantity_limit";
  ALTER TABLE "_price_items_v" DROP COLUMN "version_standalone";
  ALTER TABLE "leads" DROP COLUMN "estimate_snapshot";
  DROP TYPE "public"."enum_site_seo_price_sections_cards_icon";
  DROP TYPE "public"."enum_site_seo_price_sections_cards_route";
  DROP TYPE "public"."enum_site_seo_price_sections_categories_icon";
  DROP TYPE "public"."enum_site_seo_price_sections_kind";
  DROP TYPE "public"."enum_site_seo_price_sections_icon";
  DROP TYPE "public"."enum_site_seo_price_sections_route";
  DROP TYPE "public"."enum_site_seo_price_pdf_documents_source";
  DROP TYPE "public"."enum__site_seo_v_version_price_sections_cards_icon";
  DROP TYPE "public"."enum__site_seo_v_version_price_sections_cards_route";
  DROP TYPE "public"."enum__site_seo_v_version_price_sections_categories_icon";
  DROP TYPE "public"."enum__site_seo_v_version_price_sections_kind";
  DROP TYPE "public"."enum__site_seo_v_version_price_sections_icon";
  DROP TYPE "public"."enum__site_seo_v_version_price_sections_route";
  DROP TYPE "public"."enum__site_seo_v_version_price_pdf_documents_source";`)
}

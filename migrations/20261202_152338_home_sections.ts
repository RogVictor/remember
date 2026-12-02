import { type MigrateUpArgs, type MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_site_seo_home_sections_kind" AS ENUM('services', 'packages', 'products', 'calculator', 'benefits', 'steps', 'materials', 'faq', 'contact');
  CREATE TYPE "public"."enum_site_seo_home_benefits_icon" AS ENUM('ListChecks', 'Calculator', 'Download', 'Users', 'ClipboardList', 'Flower', 'ListPlus', 'Info', 'MessageSquare', 'FileCheck', 'HandHeart', 'Headset', 'Gem', 'Layers', 'House', 'Hospital', 'Plane', 'HeartHandshake', 'ReceiptText', 'Clock', 'ClipboardCheck', 'Wallet', 'MapPin', 'Flower2', 'Flame', 'FileText', 'Package', 'Truck', 'Church', 'Landmark', 'Utensils');
  CREATE TYPE "public"."enum__site_seo_v_version_home_sections_kind" AS ENUM('services', 'packages', 'products', 'calculator', 'benefits', 'steps', 'materials', 'faq', 'contact');
  CREATE TYPE "public"."enum__site_seo_v_version_home_benefits_icon" AS ENUM('ListChecks', 'Calculator', 'Download', 'Users', 'ClipboardList', 'Flower', 'ListPlus', 'Info', 'MessageSquare', 'FileCheck', 'HandHeart', 'Headset', 'Gem', 'Layers', 'House', 'Hospital', 'Plane', 'HeartHandshake', 'ReceiptText', 'Clock', 'ClipboardCheck', 'Wallet', 'MapPin', 'Flower2', 'Flame', 'FileText', 'Package', 'Truck', 'Church', 'Landmark', 'Utensils');
  CREATE TABLE "site_seo_home_sections" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"kind" "enum_site_seo_home_sections_kind",
  	"heading" varchar,
  	"visible" boolean DEFAULT true
  );
  
  CREATE TABLE "site_seo_home_benefits" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"icon" "enum_site_seo_home_benefits_icon",
  	"title" varchar,
  	"description" varchar
  );
  
  CREATE TABLE "site_seo_home_steps" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"description" varchar
  );
  
  CREATE TABLE "_site_seo_v_version_home_sections" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"kind" "enum__site_seo_v_version_home_sections_kind",
  	"heading" varchar,
  	"visible" boolean DEFAULT true,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_site_seo_v_version_home_benefits" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"icon" "enum__site_seo_v_version_home_benefits_icon",
  	"title" varchar,
  	"description" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_site_seo_v_version_home_steps" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"description" varchar,
  	"_uuid" varchar
  );
  
  ALTER TABLE "site_seo" ADD COLUMN "home_title" varchar DEFAULT 'Ритуальные услуги и организация похорон';
  ALTER TABLE "site_seo" ADD COLUMN "home_intro" varchar DEFAULT 'Поможем организовать достойное прощание, подобрать услуги и ритуальные принадлежности. Сопроводим вас на каждом согласованном этапе.';
  ALTER TABLE "site_seo" ADD COLUMN "home_image_id" integer;
  ALTER TABLE "site_seo" ADD COLUMN "home_help" varchar DEFAULT 'Получить помощь';
  ALTER TABLE "site_seo" ADD COLUMN "home_calculate" varchar DEFAULT 'Рассчитать стоимость';
  ALTER TABLE "site_seo" ADD COLUMN "home_package_intro" varchar;
  ALTER TABLE "site_seo" ADD COLUMN "home_calculator_intro" varchar DEFAULT 'Выберите необходимые услуги и получите предварительный индивидуальный расчёт с учётом ваших пожеланий.';
  ALTER TABLE "site_seo" ADD COLUMN "home_calculator_button" varchar DEFAULT 'Перейти к калькулятору';
  ALTER TABLE "site_seo" ADD COLUMN "home_contact_intro" varchar DEFAULT 'Обратитесь к специалисту для консультации и организации похорон.';
  ALTER TABLE "site_seo" ADD COLUMN "home_contact_button" varchar DEFAULT 'Получить консультацию';
  ALTER TABLE "site_seo_rels" ADD COLUMN "services_id" integer;
  ALTER TABLE "site_seo_rels" ADD COLUMN "product_categories_id" integer;
  ALTER TABLE "site_seo_rels" ADD COLUMN "info_articles_id" integer;
  ALTER TABLE "_site_seo_v" ADD COLUMN "version_home_title" varchar DEFAULT 'Ритуальные услуги и организация похорон';
  ALTER TABLE "_site_seo_v" ADD COLUMN "version_home_intro" varchar DEFAULT 'Поможем организовать достойное прощание, подобрать услуги и ритуальные принадлежности. Сопроводим вас на каждом согласованном этапе.';
  ALTER TABLE "_site_seo_v" ADD COLUMN "version_home_image_id" integer;
  ALTER TABLE "_site_seo_v" ADD COLUMN "version_home_help" varchar DEFAULT 'Получить помощь';
  ALTER TABLE "_site_seo_v" ADD COLUMN "version_home_calculate" varchar DEFAULT 'Рассчитать стоимость';
  ALTER TABLE "_site_seo_v" ADD COLUMN "version_home_package_intro" varchar;
  ALTER TABLE "_site_seo_v" ADD COLUMN "version_home_calculator_intro" varchar DEFAULT 'Выберите необходимые услуги и получите предварительный индивидуальный расчёт с учётом ваших пожеланий.';
  ALTER TABLE "_site_seo_v" ADD COLUMN "version_home_calculator_button" varchar DEFAULT 'Перейти к калькулятору';
  ALTER TABLE "_site_seo_v" ADD COLUMN "version_home_contact_intro" varchar DEFAULT 'Обратитесь к специалисту для консультации и организации похорон.';
  ALTER TABLE "_site_seo_v" ADD COLUMN "version_home_contact_button" varchar DEFAULT 'Получить консультацию';
  ALTER TABLE "_site_seo_v_rels" ADD COLUMN "services_id" integer;
  ALTER TABLE "_site_seo_v_rels" ADD COLUMN "product_categories_id" integer;
  ALTER TABLE "_site_seo_v_rels" ADD COLUMN "info_articles_id" integer;
  ALTER TABLE "site_seo_home_sections" ADD CONSTRAINT "site_seo_home_sections_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_seo"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_seo_home_benefits" ADD CONSTRAINT "site_seo_home_benefits_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_seo"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_seo_home_steps" ADD CONSTRAINT "site_seo_home_steps_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_seo"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_seo_v_version_home_sections" ADD CONSTRAINT "_site_seo_v_version_home_sections_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_seo_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_seo_v_version_home_benefits" ADD CONSTRAINT "_site_seo_v_version_home_benefits_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_seo_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_seo_v_version_home_steps" ADD CONSTRAINT "_site_seo_v_version_home_steps_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_seo_v"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "site_seo_home_sections_order_idx" ON "site_seo_home_sections" USING btree ("_order");
  CREATE INDEX "site_seo_home_sections_parent_id_idx" ON "site_seo_home_sections" USING btree ("_parent_id");
  CREATE INDEX "site_seo_home_benefits_order_idx" ON "site_seo_home_benefits" USING btree ("_order");
  CREATE INDEX "site_seo_home_benefits_parent_id_idx" ON "site_seo_home_benefits" USING btree ("_parent_id");
  CREATE INDEX "site_seo_home_steps_order_idx" ON "site_seo_home_steps" USING btree ("_order");
  CREATE INDEX "site_seo_home_steps_parent_id_idx" ON "site_seo_home_steps" USING btree ("_parent_id");
  CREATE INDEX "_site_seo_v_version_home_sections_order_idx" ON "_site_seo_v_version_home_sections" USING btree ("_order");
  CREATE INDEX "_site_seo_v_version_home_sections_parent_id_idx" ON "_site_seo_v_version_home_sections" USING btree ("_parent_id");
  CREATE INDEX "_site_seo_v_version_home_benefits_order_idx" ON "_site_seo_v_version_home_benefits" USING btree ("_order");
  CREATE INDEX "_site_seo_v_version_home_benefits_parent_id_idx" ON "_site_seo_v_version_home_benefits" USING btree ("_parent_id");
  CREATE INDEX "_site_seo_v_version_home_steps_order_idx" ON "_site_seo_v_version_home_steps" USING btree ("_order");
  CREATE INDEX "_site_seo_v_version_home_steps_parent_id_idx" ON "_site_seo_v_version_home_steps" USING btree ("_parent_id");
  ALTER TABLE "site_seo" ADD CONSTRAINT "site_seo_home_image_id_media_id_fk" FOREIGN KEY ("home_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "site_seo_rels" ADD CONSTRAINT "site_seo_rels_services_fk" FOREIGN KEY ("services_id") REFERENCES "public"."services"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_seo_rels" ADD CONSTRAINT "site_seo_rels_product_categories_fk" FOREIGN KEY ("product_categories_id") REFERENCES "public"."product_categories"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_seo_rels" ADD CONSTRAINT "site_seo_rels_info_articles_fk" FOREIGN KEY ("info_articles_id") REFERENCES "public"."info_articles"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_seo_v" ADD CONSTRAINT "_site_seo_v_version_home_image_id_media_id_fk" FOREIGN KEY ("version_home_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_site_seo_v_rels" ADD CONSTRAINT "_site_seo_v_rels_services_fk" FOREIGN KEY ("services_id") REFERENCES "public"."services"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_seo_v_rels" ADD CONSTRAINT "_site_seo_v_rels_product_categories_fk" FOREIGN KEY ("product_categories_id") REFERENCES "public"."product_categories"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_seo_v_rels" ADD CONSTRAINT "_site_seo_v_rels_info_articles_fk" FOREIGN KEY ("info_articles_id") REFERENCES "public"."info_articles"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "site_seo_home_image_idx" ON "site_seo" USING btree ("home_image_id");
  CREATE INDEX "site_seo_rels_services_id_idx" ON "site_seo_rels" USING btree ("services_id");
  CREATE INDEX "site_seo_rels_product_categories_id_idx" ON "site_seo_rels" USING btree ("product_categories_id");
  CREATE INDEX "site_seo_rels_info_articles_id_idx" ON "site_seo_rels" USING btree ("info_articles_id");
  CREATE INDEX "_site_seo_v_version_version_home_image_idx" ON "_site_seo_v" USING btree ("version_home_image_id");
  CREATE INDEX "_site_seo_v_rels_services_id_idx" ON "_site_seo_v_rels" USING btree ("services_id");
  CREATE INDEX "_site_seo_v_rels_product_categories_id_idx" ON "_site_seo_v_rels" USING btree ("product_categories_id");
  CREATE INDEX "_site_seo_v_rels_info_articles_id_idx" ON "_site_seo_v_rels" USING btree ("info_articles_id");`)
  await db.execute(sql`
    WITH added AS (
      INSERT INTO site_seo (route, _status) VALUES ('/', 'published')
      ON CONFLICT (route) DO NOTHING RETURNING id, created_at, updated_at
    ) INSERT INTO _site_seo_v (parent_id, version_route, version__status, version_created_at, version_updated_at, latest)
      SELECT id, '/', 'published', created_at, updated_at, true FROM added;
    INSERT INTO site_seo_home_sections (_parent_id, _order, id, kind, visible, heading)
    SELECT s.id, v.pos, substr(md5('home-sections-' || v.pos::text),1,24), v.kind::enum_site_seo_home_sections_kind, v.visible, v.heading
    FROM site_seo s CROSS JOIN (VALUES
      (1, 'services', true, 'Основные ритуальные услуги'),
      (2, 'packages', true, 'Готовые комплексы похорон'),
      (3, 'products', true, 'Ритуальные товары'),
      (4, 'calculator', true, 'Рассчитайте стоимость похорон'),
      (5, 'benefits', true, 'Почему обращаются к нам'),
      (6, 'steps', true, 'Как мы работаем'),
      (7, 'materials', true, 'Полезная информация'),
      (8, 'faq', true, 'Часто задаваемые вопросы'),
      (9, 'contact', true, 'Мы готовы помочь')
    ) v(pos, kind, visible, heading) WHERE s.route = '/'
      AND NOT EXISTS (SELECT 1 FROM site_seo_home_sections existing WHERE existing._parent_id = s.id);
    INSERT INTO _site_seo_v_version_home_sections (_parent_id, _order, _uuid, kind, visible, heading)
    SELECT s.id, v.pos, substr(md5('home-sections-' || v.pos::text),1,24), v.kind::enum__site_seo_v_version_home_sections_kind, v.visible, v.heading
    FROM _site_seo_v s CROSS JOIN (VALUES
      (1, 'services', true, 'Основные ритуальные услуги'),
      (2, 'packages', true, 'Готовые комплексы похорон'),
      (3, 'products', true, 'Ритуальные товары'),
      (4, 'calculator', true, 'Рассчитайте стоимость похорон'),
      (5, 'benefits', true, 'Почему обращаются к нам'),
      (6, 'steps', true, 'Как мы работаем'),
      (7, 'materials', true, 'Полезная информация'),
      (8, 'faq', true, 'Часто задаваемые вопросы'),
      (9, 'contact', true, 'Мы готовы помочь')
    ) v(pos, kind, visible, heading) WHERE s.version_route = '/' AND s.latest
      AND NOT EXISTS (SELECT 1 FROM _site_seo_v_version_home_sections existing WHERE existing._parent_id = s.id);
    INSERT INTO site_seo_home_steps (_parent_id, _order, id, title, description)
    SELECT s.id, v.pos, substr(md5('home-steps-' || v.pos::text),1,24), v.title, v.description
    FROM site_seo s CROSS JOIN (VALUES
      (1, 'Обращение', 'Позвоните или оставьте номер для обратной связи.'),
      (2, 'Консультация', 'Специалист выслушает вас и предложит порядок действий.'),
      (3, 'Согласование', 'Вместе определим состав услуг, стоимость и время церемонии.'),
      (4, 'Организация похорон', 'Специалист скоординирует услуги в согласованном порядке.')
    ) v(pos, title, description) WHERE s.route = '/'
      AND NOT EXISTS (SELECT 1 FROM site_seo_home_steps existing WHERE existing._parent_id = s.id);
    INSERT INTO _site_seo_v_version_home_steps (_parent_id, _order, _uuid, title, description)
    SELECT s.id, v.pos, substr(md5('home-steps-' || v.pos::text),1,24), v.title, v.description
    FROM _site_seo_v s CROSS JOIN (VALUES
      (1, 'Обращение', 'Позвоните или оставьте номер для обратной связи.'),
      (2, 'Консультация', 'Специалист выслушает вас и предложит порядок действий.'),
      (3, 'Согласование', 'Вместе определим состав услуг, стоимость и время церемонии.'),
      (4, 'Организация похорон', 'Специалист скоординирует услуги в согласованном порядке.')
    ) v(pos, title, description) WHERE s.version_route = '/' AND s.latest
      AND NOT EXISTS (SELECT 1 FROM _site_seo_v_version_home_steps existing WHERE existing._parent_id = s.id);
    INSERT INTO site_seo_home_benefits (_parent_id, _order, id, icon, title, description)
    SELECT s.id, v.pos, substr(md5('home-benefits-' || v.pos::text),1,24), v.icon::enum_site_seo_home_benefits_icon, v.title, v.description
    FROM site_seo s CROSS JOIN (VALUES
      (1, 'HandHeart', 'Внимание к пожеланиям', 'Обсудим традиции семьи и то, каким вы видите прощание.'),
      (2, 'ReceiptText', 'Понятная стоимость', 'Объясним, из каких услуг и принадлежностей складывается сумма.'),
      (3, 'Headset', 'Помощь специалиста', 'Подскажем, какие документы понадобятся и с чего начать.'),
      (4, 'Users', 'Сопровождение семьи', 'Останемся на связи на согласованных этапах организации.')
    ) v(pos, icon, title, description) WHERE s.route = '/'
      AND NOT EXISTS (SELECT 1 FROM site_seo_home_benefits existing WHERE existing._parent_id = s.id);
    INSERT INTO _site_seo_v_version_home_benefits (_parent_id, _order, _uuid, icon, title, description)
    SELECT s.id, v.pos, substr(md5('home-benefits-' || v.pos::text),1,24), v.icon::enum__site_seo_v_version_home_benefits_icon, v.title, v.description
    FROM _site_seo_v s CROSS JOIN (VALUES
      (1, 'HandHeart', 'Внимание к пожеланиям', 'Обсудим традиции семьи и то, каким вы видите прощание.'),
      (2, 'ReceiptText', 'Понятная стоимость', 'Объясним, из каких услуг и принадлежностей складывается сумма.'),
      (3, 'Headset', 'Помощь специалиста', 'Подскажем, какие документы понадобятся и с чего начать.'),
      (4, 'Users', 'Сопровождение семьи', 'Останемся на связи на согласованных этапах организации.')
    ) v(pos, icon, title, description) WHERE s.version_route = '/' AND s.latest
      AND NOT EXISTS (SELECT 1 FROM _site_seo_v_version_home_benefits existing WHERE existing._parent_id = s.id);
  `)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "site_seo_home_sections" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "site_seo_home_benefits" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "site_seo_home_steps" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_site_seo_v_version_home_sections" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_site_seo_v_version_home_benefits" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_site_seo_v_version_home_steps" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "site_seo_home_sections" CASCADE;
  DROP TABLE "site_seo_home_benefits" CASCADE;
  DROP TABLE "site_seo_home_steps" CASCADE;
  DROP TABLE "_site_seo_v_version_home_sections" CASCADE;
  DROP TABLE "_site_seo_v_version_home_benefits" CASCADE;
  DROP TABLE "_site_seo_v_version_home_steps" CASCADE;
  ALTER TABLE "site_seo" DROP CONSTRAINT "site_seo_home_image_id_media_id_fk";
  
  ALTER TABLE "site_seo_rels" DROP CONSTRAINT "site_seo_rels_services_fk";
  
  ALTER TABLE "site_seo_rels" DROP CONSTRAINT "site_seo_rels_product_categories_fk";
  
  ALTER TABLE "site_seo_rels" DROP CONSTRAINT "site_seo_rels_info_articles_fk";
  
  ALTER TABLE "_site_seo_v" DROP CONSTRAINT "_site_seo_v_version_home_image_id_media_id_fk";
  
  ALTER TABLE "_site_seo_v_rels" DROP CONSTRAINT "_site_seo_v_rels_services_fk";
  
  ALTER TABLE "_site_seo_v_rels" DROP CONSTRAINT "_site_seo_v_rels_product_categories_fk";
  
  ALTER TABLE "_site_seo_v_rels" DROP CONSTRAINT "_site_seo_v_rels_info_articles_fk";
  
  DROP INDEX "site_seo_home_image_idx";
  DROP INDEX "site_seo_rels_services_id_idx";
  DROP INDEX "site_seo_rels_product_categories_id_idx";
  DROP INDEX "site_seo_rels_info_articles_id_idx";
  DROP INDEX "_site_seo_v_version_version_home_image_idx";
  DROP INDEX "_site_seo_v_rels_services_id_idx";
  DROP INDEX "_site_seo_v_rels_product_categories_id_idx";
  DROP INDEX "_site_seo_v_rels_info_articles_id_idx";
  ALTER TABLE "site_seo" DROP COLUMN "home_title";
  ALTER TABLE "site_seo" DROP COLUMN "home_intro";
  ALTER TABLE "site_seo" DROP COLUMN "home_image_id";
  ALTER TABLE "site_seo" DROP COLUMN "home_help";
  ALTER TABLE "site_seo" DROP COLUMN "home_calculate";
  ALTER TABLE "site_seo" DROP COLUMN "home_package_intro";
  ALTER TABLE "site_seo" DROP COLUMN "home_calculator_intro";
  ALTER TABLE "site_seo" DROP COLUMN "home_calculator_button";
  ALTER TABLE "site_seo" DROP COLUMN "home_contact_intro";
  ALTER TABLE "site_seo" DROP COLUMN "home_contact_button";
  ALTER TABLE "site_seo_rels" DROP COLUMN "services_id";
  ALTER TABLE "site_seo_rels" DROP COLUMN "product_categories_id";
  ALTER TABLE "site_seo_rels" DROP COLUMN "info_articles_id";
  ALTER TABLE "_site_seo_v" DROP COLUMN "version_home_title";
  ALTER TABLE "_site_seo_v" DROP COLUMN "version_home_intro";
  ALTER TABLE "_site_seo_v" DROP COLUMN "version_home_image_id";
  ALTER TABLE "_site_seo_v" DROP COLUMN "version_home_help";
  ALTER TABLE "_site_seo_v" DROP COLUMN "version_home_calculate";
  ALTER TABLE "_site_seo_v" DROP COLUMN "version_home_package_intro";
  ALTER TABLE "_site_seo_v" DROP COLUMN "version_home_calculator_intro";
  ALTER TABLE "_site_seo_v" DROP COLUMN "version_home_calculator_button";
  ALTER TABLE "_site_seo_v" DROP COLUMN "version_home_contact_intro";
  ALTER TABLE "_site_seo_v" DROP COLUMN "version_home_contact_button";
  ALTER TABLE "_site_seo_v_rels" DROP COLUMN "services_id";
  ALTER TABLE "_site_seo_v_rels" DROP COLUMN "product_categories_id";
  ALTER TABLE "_site_seo_v_rels" DROP COLUMN "info_articles_id";
  DROP TYPE "public"."enum_site_seo_home_sections_kind";
  DROP TYPE "public"."enum_site_seo_home_benefits_icon";
  DROP TYPE "public"."enum__site_seo_v_version_home_sections_kind";
  DROP TYPE "public"."enum__site_seo_v_version_home_benefits_icon";`)
}

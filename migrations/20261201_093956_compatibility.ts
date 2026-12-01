import { type MigrateUpArgs, type MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_site_seo_compatibility_groups_rule" AS ENUM('exclusive');
  CREATE TYPE "public"."enum__site_seo_v_version_compatibility_groups_rule" AS ENUM('exclusive');
  CREATE TABLE "site_seo_compatibility_groups" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"note" varchar,
  	"rule" "enum_site_seo_compatibility_groups_rule" DEFAULT 'exclusive',
  	"active" boolean DEFAULT true,
  	"reason" varchar
  );
  
  CREATE TABLE "_site_seo_v_version_compatibility_groups" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"note" varchar,
  	"rule" "enum__site_seo_v_version_compatibility_groups_rule" DEFAULT 'exclusive',
  	"active" boolean DEFAULT true,
  	"reason" varchar,
  	"_uuid" varchar
  );
  
  ALTER TABLE "site_seo_rels" ADD COLUMN "price_items_id" integer;
  ALTER TABLE "_site_seo_v_rels" ADD COLUMN "price_items_id" integer;
  ALTER TABLE "price_items" ADD COLUMN "composition_complete" boolean;
  ALTER TABLE "_price_items_v" ADD COLUMN "version_composition_complete" boolean;
  ALTER TABLE "site_seo_compatibility_groups" ADD CONSTRAINT "site_seo_compatibility_groups_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_seo"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_seo_v_version_compatibility_groups" ADD CONSTRAINT "_site_seo_v_version_compatibility_groups_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_seo_v"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "site_seo_compatibility_groups_order_idx" ON "site_seo_compatibility_groups" USING btree ("_order");
  CREATE INDEX "site_seo_compatibility_groups_parent_id_idx" ON "site_seo_compatibility_groups" USING btree ("_parent_id");
  CREATE INDEX "_site_seo_v_version_compatibility_groups_order_idx" ON "_site_seo_v_version_compatibility_groups" USING btree ("_order");
  CREATE INDEX "_site_seo_v_version_compatibility_groups_parent_id_idx" ON "_site_seo_v_version_compatibility_groups" USING btree ("_parent_id");
  ALTER TABLE "site_seo_rels" ADD CONSTRAINT "site_seo_rels_price_items_fk" FOREIGN KEY ("price_items_id") REFERENCES "public"."price_items"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_seo_v_rels" ADD CONSTRAINT "_site_seo_v_rels_price_items_fk" FOREIGN KEY ("price_items_id") REFERENCES "public"."price_items"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "site_seo_rels_price_items_id_idx" ON "site_seo_rels" USING btree ("price_items_id");
  CREATE INDEX "_site_seo_v_rels_price_items_id_idx" ON "_site_seo_v_rels" USING btree ("price_items_id");`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "site_seo_compatibility_groups" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_site_seo_v_version_compatibility_groups" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "site_seo_compatibility_groups" CASCADE;
  DROP TABLE "_site_seo_v_version_compatibility_groups" CASCADE;
  ALTER TABLE "site_seo_rels" DROP CONSTRAINT "site_seo_rels_price_items_fk";
  
  ALTER TABLE "_site_seo_v_rels" DROP CONSTRAINT "_site_seo_v_rels_price_items_fk";
  
  DROP INDEX "site_seo_rels_price_items_id_idx";
  DROP INDEX "_site_seo_v_rels_price_items_id_idx";
  ALTER TABLE "site_seo_rels" DROP COLUMN "price_items_id";
  ALTER TABLE "_site_seo_v_rels" DROP COLUMN "price_items_id";
  ALTER TABLE "price_items" DROP COLUMN "composition_complete";
  ALTER TABLE "_price_items_v" DROP COLUMN "version_composition_complete";
  DROP TYPE "public"."enum_site_seo_compatibility_groups_rule";
  DROP TYPE "public"."enum__site_seo_v_version_compatibility_groups_rule";`)
}

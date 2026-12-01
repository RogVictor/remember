import { type MigrateUpArgs, type MigrateDownArgs, sql } from '@payloadcms/db-postgres'
import { seedFuneralPackages } from '../scripts/funeral/seed.ts'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_site_seo_funeral_packages_format" AS ENUM('burial', 'cremation');
  CREATE TYPE "public"."enum__site_seo_v_version_funeral_packages_format" AS ENUM('burial', 'cremation');
  CREATE TABLE "site_seo_funeral_packages" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"format" "enum_site_seo_funeral_packages_format",
  	"title" varchar,
  	"description" varchar,
  	"amount" numeric,
  	"included" varchar,
  	"optional" varchar,
  	"recommended" boolean,
  	"visible" boolean DEFAULT true
  );
  
  CREATE TABLE "_site_seo_v_version_funeral_packages" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"format" "enum__site_seo_v_version_funeral_packages_format",
  	"title" varchar,
  	"description" varchar,
  	"amount" numeric,
  	"included" varchar,
  	"optional" varchar,
  	"recommended" boolean,
  	"visible" boolean DEFAULT true,
  	"_uuid" varchar
  );
  
  ALTER TABLE "site_seo" ADD COLUMN "funeral_expenses" varchar;
  ALTER TABLE "_site_seo_v" ADD COLUMN "version_funeral_expenses" varchar;
  ALTER TABLE "site_seo_funeral_packages" ADD CONSTRAINT "site_seo_funeral_packages_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_seo"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_seo_v_version_funeral_packages" ADD CONSTRAINT "_site_seo_v_version_funeral_packages_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_seo_v"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "site_seo_funeral_packages_order_idx" ON "site_seo_funeral_packages" USING btree ("_order");
  CREATE INDEX "site_seo_funeral_packages_parent_id_idx" ON "site_seo_funeral_packages" USING btree ("_parent_id");
  CREATE INDEX "_site_seo_v_version_funeral_packages_order_idx" ON "_site_seo_v_version_funeral_packages" USING btree ("_order");
  CREATE INDEX "_site_seo_v_version_funeral_packages_parent_id_idx" ON "_site_seo_v_version_funeral_packages" USING btree ("_parent_id");`)
  await seedFuneralPackages(db)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "site_seo_funeral_packages" CASCADE;
  DROP TABLE "_site_seo_v_version_funeral_packages" CASCADE;
  ALTER TABLE "site_seo" DROP COLUMN "funeral_expenses";
  ALTER TABLE "_site_seo_v" DROP COLUMN "version_funeral_expenses";
  DROP TYPE "public"."enum_site_seo_funeral_packages_format";
  DROP TYPE "public"."enum__site_seo_v_version_funeral_packages_format";`)
}

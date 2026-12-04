import { type MigrateUpArgs, type MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_media_image_q_a_status" AS ENUM('approved', 'review_required', 'supplier_photo_required');
  ALTER TABLE "products_option_groups_choices" ADD COLUMN "sku" varchar;
  ALTER TABLE "products_option_groups_choices" ADD COLUMN "starting_price" numeric;
  ALTER TABLE "products_option_groups_choices" ADD COLUMN "image_id" integer;
  ALTER TABLE "products" ADD COLUMN "supplier_import_key" varchar;
  ALTER TABLE "products" ADD COLUMN "supplier_catalog_source" jsonb;
  ALTER TABLE "products" ADD COLUMN "demonstration_notice" varchar;
  ALTER TABLE "_products_v_version_option_groups_choices" ADD COLUMN "sku" varchar;
  ALTER TABLE "_products_v_version_option_groups_choices" ADD COLUMN "starting_price" numeric;
  ALTER TABLE "_products_v_version_option_groups_choices" ADD COLUMN "image_id" integer;
  ALTER TABLE "_products_v" ADD COLUMN "version_supplier_import_key" varchar;
  ALTER TABLE "_products_v" ADD COLUMN "version_supplier_catalog_source" jsonb;
  ALTER TABLE "_products_v" ADD COLUMN "version_demonstration_notice" varchar;
  ALTER TABLE "media" ADD COLUMN "supplier_source_path" varchar;
  ALTER TABLE "media" ADD COLUMN "image_q_a_status" "enum_media_image_q_a_status";
  ALTER TABLE "products_option_groups_choices" ADD CONSTRAINT "products_option_groups_choices_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_products_v_version_option_groups_choices" ADD CONSTRAINT "_products_v_version_option_groups_choices_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "products_option_groups_choices_image_idx" ON "products_option_groups_choices" USING btree ("image_id");
  CREATE UNIQUE INDEX "products_supplier_import_key_idx" ON "products" USING btree ("supplier_import_key");
  CREATE INDEX "_products_v_version_option_groups_choices_image_idx" ON "_products_v_version_option_groups_choices" USING btree ("image_id");
  CREATE INDEX "_products_v_version_version_supplier_import_key_idx" ON "_products_v" USING btree ("version_supplier_import_key");
  CREATE UNIQUE INDEX "media_supplier_source_path_idx" ON "media" USING btree ("supplier_source_path");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "products_option_groups_choices" DROP CONSTRAINT "products_option_groups_choices_image_id_media_id_fk";
  
  ALTER TABLE "_products_v_version_option_groups_choices" DROP CONSTRAINT "_products_v_version_option_groups_choices_image_id_media_id_fk";
  
  DROP INDEX "products_option_groups_choices_image_idx";
  DROP INDEX "products_supplier_import_key_idx";
  DROP INDEX "_products_v_version_option_groups_choices_image_idx";
  DROP INDEX "_products_v_version_version_supplier_import_key_idx";
  DROP INDEX "media_supplier_source_path_idx";
  ALTER TABLE "products_option_groups_choices" DROP COLUMN "sku";
  ALTER TABLE "products_option_groups_choices" DROP COLUMN "starting_price";
  ALTER TABLE "products_option_groups_choices" DROP COLUMN "image_id";
  ALTER TABLE "products" DROP COLUMN "supplier_import_key";
  ALTER TABLE "products" DROP COLUMN "supplier_catalog_source";
  ALTER TABLE "products" DROP COLUMN "demonstration_notice";
  ALTER TABLE "_products_v_version_option_groups_choices" DROP COLUMN "sku";
  ALTER TABLE "_products_v_version_option_groups_choices" DROP COLUMN "starting_price";
  ALTER TABLE "_products_v_version_option_groups_choices" DROP COLUMN "image_id";
  ALTER TABLE "_products_v" DROP COLUMN "version_supplier_import_key";
  ALTER TABLE "_products_v" DROP COLUMN "version_supplier_catalog_source";
  ALTER TABLE "_products_v" DROP COLUMN "version_demonstration_notice";
  ALTER TABLE "media" DROP COLUMN "supplier_source_path";
  ALTER TABLE "media" DROP COLUMN "image_q_a_status";
  DROP TYPE "public"."enum_media_image_q_a_status";`)
}

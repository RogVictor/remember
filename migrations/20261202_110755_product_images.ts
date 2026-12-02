import { type MigrateUpArgs, type MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "media" ADD COLUMN "illustrative" boolean;
  ALTER TABLE "media" ADD COLUMN "import_sha256" varchar;
  CREATE UNIQUE INDEX "media_import_sha256_idx" ON "media" USING btree ("import_sha256");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP INDEX "media_import_sha256_idx";
  ALTER TABLE "media" DROP COLUMN "illustrative";
  ALTER TABLE "media" DROP COLUMN "import_sha256";`)
}

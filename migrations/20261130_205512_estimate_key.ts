import { type MigrateUpArgs, type MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "leads" ADD COLUMN "estimate_key" varchar;
  CREATE UNIQUE INDEX "leads_estimate_key_idx" ON "leads" USING btree ("estimate_key");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP INDEX "leads_estimate_key_idx";
  ALTER TABLE "leads" DROP COLUMN "estimate_key";`)
}

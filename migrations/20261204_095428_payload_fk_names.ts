import { type MigrateUpArgs, type MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "site_seo_blocks_info_faq_questions" RENAME CONSTRAINT "site_seo_blocks_info_faq_questions_material_id_info_articles_id" TO "site_seo_blocks_info_faq_questions_material_id_info_b2d5a37e_fk";
    ALTER TABLE "site_seo_price_sections_categories" RENAME CONSTRAINT "site_seo_price_sections_categories_category_id_service_categori" TO "site_seo_price_sections_categories_category_id_serv_7c8104d6_fk";
    ALTER TABLE "_site_seo_v_blocks_info_faq_questions" RENAME CONSTRAINT "_site_seo_v_blocks_info_faq_questions_material_id_info_articles" TO "_site_seo_v_blocks_info_faq_questions_material_id_i_1c12d0a4_fk";
    ALTER TABLE "_site_seo_v_version_price_sections_cards" RENAME CONSTRAINT "_site_seo_v_version_price_sections_cards_tariff_id_price_items_" TO "_site_seo_v_version_price_sections_cards_tariff_id__2181219a_fk";
    ALTER TABLE "_site_seo_v_version_price_sections_categories" RENAME CONSTRAINT "_site_seo_v_version_price_sections_categories_category_id_servi" TO "_site_seo_v_version_price_sections_categories_categ_e8aa3a35_fk";
    ALTER TABLE "_info_articles_v" RENAME CONSTRAINT "_info_articles_v_version_service_category_id_service_categories" TO "_info_articles_v_version_service_category_id_servic_3b3a79dc_fk";
    ALTER TABLE "_services_v" RENAME CONSTRAINT "_services_v_version_service_category_id_service_categories_id_f" TO "_services_v_version_service_category_id_service_cat_bbfd8372_fk";
    ALTER TABLE "_products_v" RENAME CONSTRAINT "_products_v_version_product_category_id_product_categories_id_f" TO "_products_v_version_product_category_id_product_cat_054fa976_fk";
  `)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "site_seo_blocks_info_faq_questions" RENAME CONSTRAINT "site_seo_blocks_info_faq_questions_material_id_info_b2d5a37e_fk" TO "site_seo_blocks_info_faq_questions_material_id_info_articles_id";
    ALTER TABLE "site_seo_price_sections_categories" RENAME CONSTRAINT "site_seo_price_sections_categories_category_id_serv_7c8104d6_fk" TO "site_seo_price_sections_categories_category_id_service_categori";
    ALTER TABLE "_site_seo_v_blocks_info_faq_questions" RENAME CONSTRAINT "_site_seo_v_blocks_info_faq_questions_material_id_i_1c12d0a4_fk" TO "_site_seo_v_blocks_info_faq_questions_material_id_info_articles";
    ALTER TABLE "_site_seo_v_version_price_sections_cards" RENAME CONSTRAINT "_site_seo_v_version_price_sections_cards_tariff_id__2181219a_fk" TO "_site_seo_v_version_price_sections_cards_tariff_id_price_items_";
    ALTER TABLE "_site_seo_v_version_price_sections_categories" RENAME CONSTRAINT "_site_seo_v_version_price_sections_categories_categ_e8aa3a35_fk" TO "_site_seo_v_version_price_sections_categories_category_id_servi";
    ALTER TABLE "_info_articles_v" RENAME CONSTRAINT "_info_articles_v_version_service_category_id_servic_3b3a79dc_fk" TO "_info_articles_v_version_service_category_id_service_categories";
    ALTER TABLE "_services_v" RENAME CONSTRAINT "_services_v_version_service_category_id_service_cat_bbfd8372_fk" TO "_services_v_version_service_category_id_service_categories_id_f";
    ALTER TABLE "_products_v" RENAME CONSTRAINT "_products_v_version_product_category_id_product_cat_054fa976_fk" TO "_products_v_version_product_category_id_product_categories_id_f";
  `)
}

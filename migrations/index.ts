import * as migration_20261020_163756_initial_schema from './20261020_163756_initial_schema';
import * as migration_20261119_130931 from './20261119_130931';
import * as migration_20261119_233002_chat from './20261119_233002_chat';
import * as migration_20261124_111651_hero_image from './20261124_111651_hero_image';
import * as migration_20261124_115231_service_page from './20261124_115231_service_page';
import * as migration_20261124_151531_service_categories from './20261124_151531_service_categories';
import * as migration_20261124_162717_seo_module from './20261124_162717_seo_module';
import * as migration_20261125_233840_death_guide from './20261125_233840_death_guide';
import * as migration_20261126_004715_funeral_offers from './20261126_004715_funeral_offers';
import * as migration_20261126_005525_funeral_section_order from './20261126_005525_funeral_section_order';
import * as migration_20261126_221152_about_page from './20261126_221152_about_page';
import * as migration_20261130_093740_info_hub from './20261130_093740_info_hub';
import * as migration_20261130_204628_prices from './20261130_204628_prices';
import * as migration_20261130_205512_estimate_key from './20261130_205512_estimate_key';
import * as migration_20261201_093956_compatibility from './20261201_093956_compatibility';
import * as migration_20261201_162720_funeral_packages from './20261201_162720_funeral_packages';
import * as migration_20261201_173644_product_catalog from './20261201_173644_product_catalog';
import * as migration_20261202_110755_product_images from './20261202_110755_product_images';
import * as migration_20261202_152338_home_sections from './20261202_152338_home_sections';
import * as migration_20261203_212502_supplier_catalog from './20261203_212502_supplier_catalog';
import * as migration_20261204_095428_payload_fk_names from './20261204_095428_payload_fk_names';
import * as migration_20261205_013829_indexing_control from './20261205_013829_indexing_control';

export const migrations = [
  {
    up: migration_20261020_163756_initial_schema.up,
    down: migration_20261020_163756_initial_schema.down,
    name: '20261020_163756_initial_schema',
  },
  {
    up: migration_20261119_130931.up,
    down: migration_20261119_130931.down,
    name: '20261119_130931',
  },
  {
    up: migration_20261119_233002_chat.up,
    down: migration_20261119_233002_chat.down,
    name: '20261119_233002_chat',
  },
  {
    up: migration_20261124_111651_hero_image.up,
    down: migration_20261124_111651_hero_image.down,
    name: '20261124_111651_hero_image',
  },
  {
    up: migration_20261124_115231_service_page.up,
    down: migration_20261124_115231_service_page.down,
    name: '20261124_115231_service_page',
  },
  {
    up: migration_20261124_151531_service_categories.up,
    down: migration_20261124_151531_service_categories.down,
    name: '20261124_151531_service_categories',
  },
  {
    up: migration_20261124_162717_seo_module.up,
    down: migration_20261124_162717_seo_module.down,
    name: '20261124_162717_seo_module',
  },
  {
    up: migration_20261125_233840_death_guide.up,
    down: migration_20261125_233840_death_guide.down,
    name: '20261125_233840_death_guide',
  },
  {
    up: migration_20261126_004715_funeral_offers.up,
    down: migration_20261126_004715_funeral_offers.down,
    name: '20261126_004715_funeral_offers',
  },
  {
    up: migration_20261126_005525_funeral_section_order.up,
    down: migration_20261126_005525_funeral_section_order.down,
    name: '20261126_005525_funeral_section_order',
  },
  {
    up: migration_20261126_221152_about_page.up,
    down: migration_20261126_221152_about_page.down,
    name: '20261126_221152_about_page',
  },
  {
    up: migration_20261130_093740_info_hub.up,
    down: migration_20261130_093740_info_hub.down,
    name: '20261130_093740_info_hub',
  },
  {
    up: migration_20261130_204628_prices.up,
    down: migration_20261130_204628_prices.down,
    name: '20261130_204628_prices',
  },
  {
    up: migration_20261130_205512_estimate_key.up,
    down: migration_20261130_205512_estimate_key.down,
    name: '20261130_205512_estimate_key',
  },
  {
    up: migration_20261201_093956_compatibility.up,
    down: migration_20261201_093956_compatibility.down,
    name: '20261201_093956_compatibility',
  },
  {
    up: migration_20261201_162720_funeral_packages.up,
    down: migration_20261201_162720_funeral_packages.down,
    name: '20261201_162720_funeral_packages',
  },
  {
    up: migration_20261201_173644_product_catalog.up,
    down: migration_20261201_173644_product_catalog.down,
    name: '20261201_173644_product_catalog',
  },
  {
    up: migration_20261202_110755_product_images.up,
    down: migration_20261202_110755_product_images.down,
    name: '20261202_110755_product_images',
  },
  {
    up: migration_20261202_152338_home_sections.up,
    down: migration_20261202_152338_home_sections.down,
    name: '20261202_152338_home_sections',
  },
  {
    up: migration_20261203_212502_supplier_catalog.up,
    down: migration_20261203_212502_supplier_catalog.down,
    name: '20261203_212502_supplier_catalog',
  },
  {
    up: migration_20261204_095428_payload_fk_names.up,
    down: migration_20261204_095428_payload_fk_names.down,
    name: '20261204_095428_payload_fk_names',
  },
  {
    up: migration_20261205_013829_indexing_control.up,
    down: migration_20261205_013829_indexing_control.down,
    name: '20261205_013829_indexing_control'
  },
];

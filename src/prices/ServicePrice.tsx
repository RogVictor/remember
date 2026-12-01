import Link from 'next/link'
import { getStaticSeo } from '../lib/cms'
import { getTariffs, calculatorVisible } from './data'
import { TariffAmount } from './Workbench'
import { CallbackButton } from '../about/CallbackButton'
import { calculate, estimateVersion } from './model'
import './prices.css'
import '../about/about.css'
export async function ServicePrice({ path }: { path: string }) {
  const settings = await getStaticSeo('/prices'),
    block = settings?.servicePricing
  if (!settings?.pricesInitialized || !block?.visible) return null
  const item = (await getTariffs()).find((i) => i.href === path && i.showOnService)
  if (!item) return null
  const selection = [{ id: item.id, quantity: 1 }]
  const estimate = calculate([item], selection, path)
  return (
    <section className="service-price">
      <h2>{block.title || 'Стоимость услуги'}</h2>
      <TariffAmount item={item} />
      <p>{item.terms}</p>
      <p>{block.description}</p>
      <div className="price-actions">
        {block.showExact && (
          <CallbackButton
            source={path}
            label={block.exact || 'Получить точный расчёт'}
            estimate={{ selection, version: estimateVersion(estimate), total: estimate.total }}
          />
        )}
        {block.showAdd && item.calculator && calculatorVisible(settings) && (
          <a href={'/prices?item=' + item.id + '#calculator'}>{block.add}</a>
        )}
        {block.showList && <Link href="/prices">{block.list}</Link>}
      </div>
    </section>
  )
}

export type SearchEntry = { key: string; group: string; text: string }
export const normalizeSearch = (text: string) => text.toLocaleLowerCase('ru').replace(/ё/g, 'е').replace(/\s+/g, ' ').trim()
export function searchMaterials(entries: SearchEntry[], query: string, group: string) {
  const words = normalizeSearch(query).split(' ').filter(Boolean)
  return new Set(entries.filter(entry => (!group || group === entry.group) && words.every(word => entry.text.includes(word))).map(entry => entry.key))
}

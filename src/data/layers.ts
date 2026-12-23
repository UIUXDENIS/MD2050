import type { L } from '../app/i18n'

export type LayerId = 'mobility' | 'energy' | 'education' | 'economy' | 'agriculture' | 'environment' | 'culture'
export interface Feature { status: 'real' | 'concept'; name: L; at?: [number, number]; path?: [number, number][] }

const same = (ro: string, ru: string, en = ro): L => ({ ro, en, ru })

/** Coordonate aproximative, pentru orientare la scara țării. Traseele sunt schematice. */
export const LAYERS: Record<LayerId, Feature[]> = {
  mobility: [
    { status: 'real', at: [28.935, 46.93], name: same('Aeroportul Internațional Chișinău', 'Международный аэропорт Кишинёва', 'Chișinău International Airport') },
    { status: 'real', at: [28.2, 45.48], name: same('Portul Giurgiulești', 'Порт Джурджулешты', 'Giurgiulești port') },
    { status: 'real', path: [[27.8, 47.21], [28.1, 47.22], [28.31, 47.26], [28.6, 47.14], [28.86, 47.02], [29.1, 46.9], [29.47, 46.83]], name: same('Calea ferată Ungheni–Chișinău–Bender', 'Железная дорога Унгены — Кишинёв — Бендеры', 'Ungheni–Chișinău–Bender railway') },
    { status: 'concept', path: [[27.08, 48.36], [27.93, 47.76], [28.82, 47.38], [28.86, 47.02], [28.66, 46.3], [28.19, 45.91], [28.2, 45.5]], name: same('Firul Verde: tren rapid nord–sud', '«Зелёная нить»: скоростной поезд север — юг', 'The Green Thread: north–south fast rail') },
  ],
  energy: [
    { status: 'real', at: [29.12, 47.27], name: same('Hidrocentrala Dubăsari', 'Дубоссарская ГЭС', 'Dubăsari hydropower plant') },
    { status: 'real', at: [27.23, 47.84], name: same('Nodul hidroenergetic Costești–Stânca', 'Гидроузел Костешты — Стынка', 'Costești–Stânca hydropower dam') },
    { status: 'concept', at: [28.75, 46.1], name: same('Pășuni solare în Bugeac', 'Солнечные пастбища Буджака', 'Solar pastures in Bugeac') },
    { status: 'concept', at: [27.75, 47.95], name: same('Depozit termic de cartier, Bălți', 'Квартальный тепловой накопитель, Бельцы', 'Neighbourhood heat store, Bălți') },
    { status: 'concept', at: [28.35, 46.45], name: same('Cooperativă eoliană', 'Ветровой кооператив', 'Community wind cooperative') },
  ],
  education: [
    { status: 'real', at: [28.82, 47.02], name: same('Universitatea de Stat din Moldova', 'Молдавский государственный университет', 'Moldova State University') },
    { status: 'real', at: [27.92, 47.76], name: same('Universitatea „Alecu Russo”, Bălți', 'Университет имени Алеку Руссо, Бельцы', 'Alecu Russo University, Bălți') },
    { status: 'real', at: [28.66, 46.3], name: same('Universitatea de Stat din Comrat', 'Комратский государственный университет', 'Comrat State University') },
    { status: 'concept', at: [28.1, 48.05], name: same('Campus-livadă', 'Кампус-сад', 'Orchard campus') },
    { status: 'concept', at: [28.3, 46.0], name: same('Școala-atelier a sudului', 'Школа-мастерская юга', 'Workshop school of the south') },
  ],
  economy: [
    { status: 'real', at: [27.98, 47.8], name: same('Zona Economică Liberă „Bălți”', 'Свободная экономическая зона «Бельцы»', 'Bălți Free Economic Zone') },
    { status: 'real', at: [27.82, 47.19], name: same('ZEL „Ungheni-Business”', 'СЭЗ «Унгень-Бизнес»', 'Ungheni-Business Free Zone') },
    { status: 'concept', at: [28.75, 47.45], name: same('Fabrica de reparații', 'Фабрика ремонта', 'The Repair Factory') },
    { status: 'concept', at: [28.95, 47.0], name: same('Centru de inovație civică', 'Центр гражданских инноваций', 'Civic innovation centre') },
  ],
  agriculture: [
    { status: 'real', at: [28.86, 47.14], name: same('Pivnițele Cricova', 'Винные подвалы Крикова', 'Cricova wine cellars') },
    { status: 'real', at: [29.85, 46.53], name: same('Podgoria Purcari', 'Винодельня Пуркарь', 'Purcari vineyards') },
    { status: 'concept', at: [27.6, 48.2], name: same('Livezi umbrite de panouri', 'Сады под солнечными навесами', 'Solar-shaded orchards') },
    { status: 'concept', at: [28.4, 46.2], name: same('Vii rezistente la secetă', 'Засухоустойчивые виноградники', 'Drought-ready vineyards') },
    { status: 'concept', at: [29.1, 46.6], name: same('Banca de semințe a satelor', 'Сельский банк семян', 'Village seed bank') },
  ],
  environment: [
    { status: 'real', at: [28.37, 47.08], name: same('Rezervația „Codru”', 'Заповедник «Кодру»', 'Codru reserve') },
    { status: 'real', at: [27.42, 47.62], name: same('Rezervația „Pădurea Domnească”', 'Заповедник «Пэдуря Домняскэ»', 'Pădurea Domnească reserve') },
    { status: 'real', at: [28.17, 45.62], name: same('Rezervația „Prutul de Jos”', 'Заповедник «Прутул де Жос»', 'Lower Prut reserve') },
    { status: 'concept', path: [[28.25, 48.13], [28.72, 47.86], [28.93, 47.6], [29.02, 47.35], [29.2, 47.1], [29.45, 46.85], [29.7, 46.6]], name: same('Coridorul verde al Nistrului', 'Зелёный коридор Днестра', 'Nistru green corridor') },
  ],
  culture: [
    { status: 'real', at: [28.97, 47.3], name: same('Orheiul Vechi', 'Старый Орхей', 'Old Orhei') },
    { status: 'real', at: [28.31, 48.16], name: same('Cetatea Soroca', 'Сорокская крепость', 'Soroca fortress') },
    { status: 'concept', path: [[28.97, 47.3], [28.31, 47.26], [28.2, 46.83], [28.66, 46.3]], name: same('Drumul covorului: ateliere de țesut', '«Дорога ковра»: ткацкие мастерские', 'The Carpet Road: weaving workshops') },
    { status: 'concept', at: [28.86, 47.05], name: same('Arhiva vie a limbilor', 'Живой архив языков', 'Living archive of languages') },
  ],
}
export const LAYER_IDS = Object.keys(LAYERS) as LayerId[]

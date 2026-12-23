import type { L } from '../app/i18n'

export interface Source { id: string; org: string; title: string; url: string; year: string; accessed: string }
export const SOURCES: Source[] = [
  { id: 'bns26', org: 'BNS', title: 'Moldova în cifre. Breviar statistic, ediția 2026', url: 'https://statistica.gov.md/files/files/publicatii_electronice/Moldova_in_cifre/2026/Breviar_2026_rom.pdf', year: '2022–2026', accessed: '23.12.2026' },
  { id: 'rpl24', org: 'BNS', title: 'Final results of the 2024 Population and Housing Census: Geographical Distribution', url: 'https://statistica.gov.md/en/final-results-of-the-2024-population-and-housing-census-geographical-10121_61877.html', year: '2024', accessed: '23.12.2026' },
  { id: 'pisa', org: 'OECD', title: 'PISA 2025 Results (Volume I), Country Note: Moldova', url: 'https://www.oecd.org/en/publications/pisa-2025-results-volume-i-country-notes_2d4ff9ea-en/moldova-republic-of_573f472b-en.html', year: '2025', accessed: '23.12.2026' },
  { id: 'nacto', org: 'NACTO', title: 'Transit Street Design Guide: Designing to Move People', url: 'https://nacto.org/publication/transit-street-design-guide/introduction/why-transit-streets-matter/designing-to-move-people/', year: '2016', accessed: '23.12.2026' },
  { id: 'eu', org: 'EU Neighbours East / BNM', title: 'EU remains Moldova’s main export market for IT services', url: 'https://euneighbourseast.eu/news/latest-news/eu-remains-moldovas-main-export-market-for-it-services-with-exports-exceeding-e285-million-in-2025/', year: '2024–2025', accessed: '23.12.2026' },
  { id: 'unesco', org: 'UNESCO', title: 'Traditional wall-carpet craftsmanship in Romania and the Republic of Moldova (01167)', url: 'https://ich.unesco.org/en/RL/traditional-wall-carpet-craftsmanship-in-romania-and-the-republic-of-moldova-01167', year: '2016', accessed: '23.12.2026' },
  { id: 'gb', org: 'geoBoundaries', title: 'MDA ADM0, gbOpen (CC BY 4.0)', url: 'https://www.geoboundaries.org', year: '2014', accessed: '23.12.2026' },
  { id: 'ne', org: 'Natural Earth', title: '1:10m Rivers and lake centerlines (domeniu public)', url: 'https://www.naturalearthdata.com', year: 'v5', accessed: '23.12.2026' },
  { id: 'gn', org: 'GeoNames', title: 'Highest mountains in Moldova (CC BY 4.0)', url: 'https://www.geonames.org/MD/highest-mountains-in-moldova.html', year: '—', accessed: '23.12.2026' },
  { id: 'gr', org: 'Georeview, USV', title: 'Vol. 14: altitudini pe unități de relief', url: 'https://georeview.usv.ro/wp-content/uploads/2023/07/Article.3-Vol.14-1.pdf', year: '—', accessed: '23.12.2026' },
]
const N: L = {
  ro: 'Fără localitățile din stânga Nistrului și municipiul Bender.', en: 'Excludes localities on the left bank of the Nistru and the municipality of Bender.', ru: 'Без населённых пунктов левобережья Днестра и муниципия Бендеры.',
}
const P: L = { ro: 'Datele pentru 2025 sunt preliminare.', en: 'Figures for 2025 are preliminary.', ru: 'Данные за 2025 год предварительные.' }
const j = (a: L, b: L): L => ({ ro: `${a.ro} ${b.ro}`, en: `${a.en} ${b.en}`, ru: `${a.ru} ${b.ru}` })
export const NOTE = { territory: N, prelim: P, both: j(N, P) }

/** Recensământ 2024, date finale (mii persoane). */
export const CENSUS = { total: 2409.2, urban: 1119.0, rural: 1290.2 }
/** Populația cu reședință obișnuită la 1 ianuarie (mii). */
export const POPULATION = [{ y: 2024, v: 2415.5 }, { y: 2025, v: 2388.6 }, { y: 2026, v: 2365.6 }]
export const MIGRATION = [{ y: 2023, v: -32.6 }, { y: 2024, v: -17.6 }, { y: 2025, v: -13.0 }]
/** MWh */
export const POWER = [{ y: 2022, made: 995032, used: 4651954 }, { y: 2023, made: 1169058, used: 4527202 }, { y: 2024, made: 650826, used: 4043562 }, { y: 2025, made: 1163421, used: 4111963 }]
export const RENEWABLE = [{ y: 2022, v: 21.5 }, { y: 2023, v: 23.0 }, { y: 2024, v: 20.8 }]
export const LIFE = [{ y: 2022, m: 67.1, f: 75.7 }, { y: 2023, m: 67.4, f: 76.3 }, { y: 2024, m: 67.5, f: 76.3 }, { y: 2025, m: 68.3, f: 77.1 }]
export const PUPILS = [{ y: '2022/23', v: 437.3 }, { y: '2023/24', v: 437.0 }, { y: '2024/25', v: 441.8 }, { y: '2025/26', v: 447.8 }]
export const PASSENGERS = [{ y: 2022, v: 257.4 }, { y: 2023, v: 288.8 }, { y: 2024, v: 327.1 }, { y: 2025, v: 356.8 }]
export const GRAPES = [{ y: 2022, v: 531.1 }, { y: 2023, v: 571.1 }, { y: 2024, v: 396.4 }, { y: 2025, v: 450.4 }]
export const CEREALS = [{ y: 2022, v: 1784.4 }, { y: 2023, v: 3214.8 }, { y: 2024, v: 2166.9 }, { y: 2025, v: 2911.9 }]
export const BROADBAND = [{ y: 2023, v: 33.6 }, { y: 2024, v: 37.1 }, { y: 2025, v: 40.4 }]
export const GDP = { bn: 353.5, growth: 2.4, perCapita: 149752 }
export const PROTECTED = 5.61

/** Recensământ 2024, orașe (nu municipii sau raioane), mii persoane. */
export const CITY_POP = { chisinau: 567.0, balti: 90.9, ungheni: 26.5, cahul: 22.2, orhei: 22.2, soroca: 21.1, comrat: 19.1 }
/** Pasageri pe tipuri de transport, milioane. */
export const MODES = [{ y: 2022, bus: 79.5, trolley: 165.0, rail: 0.6 }, { y: 2023, bus: 85.4, trolley: 185.8, rail: 0.8 }, { y: 2024, bus: 105.0, trolley: 200.3, rail: 0.6 }, { y: 2025, bus: 113.3, trolley: 217.2, rail: 0.3 }]
export const ROAD_DEATHS = [{ y: 2022, v: 217 }, { y: 2023, v: 198 }, { y: 2024, v: 209 }, { y: 2025, v: 189 }]
/** Elevi de 15 ani la cel puțin nivelul 2, %. */
export const PISA = { math: { md: 44, oecd: 65 }, read: { md: 48, oecd: 69 }, sci: { md: 54, oecd: 74 } }
export const AGRI_JOBS = 13.5
export const IT_EU = { y2024: 238.7, y2025: 285.5 }
export const WAGE = { all: 15472.1, ict: 35745.6 }
export const DOCTORS = { doctors: 52.0, nurses: 96.0 }
export const MUSEUMS = [{ y: 2022, v: 707.7 }, { y: 2023, v: 719.4 }, { y: 2024, v: 827.2 }, { y: 2025, v: 854.9 }]
export const HOURS_YEAR = 8760
export const last = <T,>(a: readonly T[]) => a[a.length - 1]

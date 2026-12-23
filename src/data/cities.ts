import type { L } from '../app/i18n'

export type CityId = 'chisinau' | 'balti' | 'orhei' | 'cahul' | 'soroca' | 'ungheni' | 'comrat'
export interface City { id: CityId; at: [number, number]; name: L; root: L; vision: L; tension: L }

/** `root` = ce există astăzi. `vision` = scenariu imaginat. `tension` = prețul sau riscul scenariului. */
export const CITIES: City[] = [
  {
    id: 'chisinau', at: [28.8575, 47.0245], name: { ro: 'Chișinău', en: 'Chișinău', ru: 'Кишинёв' },
    root: { ro: 'Porțile Orașului, blocuri în trepte la intrarea dinspre aeroport.', en: 'The City Gates, stepped apartment blocks on the road in from the airport.', ru: '«Ворота города» — ступенчатые дома на въезде со стороны аэропорта.' },
    vision: { ro: 'Treptele devin terase cu livezi. Blocurile vechi rămân în picioare: sunt izolate, primesc lifturi și curți fără mașini, iar râul Bîc revine în oraș ca parc.', en: 'The steps become orchard terraces. Old blocks stay standing: insulated, fitted with lifts, their courtyards freed of cars. The Bîc river returns to the city as a park.', ru: 'Ступени превращаются в террасы с садами. Старые дома остаются: их утепляют, ставят лифты, дворы освобождают от машин, а река Бык возвращается в город как парк.' },
    tension: { ro: 'Dacă doar centrul se renovează, chiriile împing oamenii la margine.', en: 'If only the centre is renovated, rents push people to the edge.', ru: 'Если обновлять только центр, аренда вытеснит людей на окраины.' },
  },
  {
    id: 'balti', at: [27.929, 47.7617], name: { ro: 'Bălți', en: 'Bălți', ru: 'Бельцы' },
    root: { ro: 'Al doilea pol urban al țării, cu universitate, industrie și zonă economică liberă.', en: 'The country’s second urban pole: a university, industry and a free economic zone.', ru: 'Второй городской полюс страны: университет, промышленность, свободная экономическая зона.' },
    vision: { ro: 'Halele produc componente și le și repară. Căldura lor încălzește cartierele, iar studenții lucrează în ateliere deschise spre stradă.', en: 'The factories make components and repair them too. Their waste heat warms the neighbourhoods, and students work in workshops that open onto the street.', ru: 'Заводы не только выпускают детали, но и ремонтируют их. Их тепло греет кварталы, а студенты работают в мастерских, открытых на улицу.' },
    tension: { ro: 'Automatizarea are nevoie de recalificare plătită, nu doar de roboți.', en: 'Automation needs paid retraining, not just robots.', ru: 'Автоматизации нужна оплаченная переподготовка, а не только роботы.' },
  },
  {
    id: 'orhei', at: [28.8236, 47.3831], name: { ro: 'Orhei', en: 'Orhei', ru: 'Оргеев' },
    root: { ro: 'La câțiva kilometri, Orheiul Vechi: mănăstire rupestră și cotul Răutului.', en: 'A few kilometres away, Old Orhei: a cave monastery above a bend of the Răut.', ru: 'В нескольких километрах — Старый Орхей: скальный монастырь над излучиной Реута.' },
    vision: { ro: 'Un oraș-poartă spre peisaj. Mașinile rămân la intrare, un tramvai ușor duce la vale, iar construcțiile noi folosesc calcar local și nu depășesc linia dealului.', en: 'A gateway town to the landscape. Cars stop at the edge, a light tram runs to the valley, and new buildings use local limestone and stay below the ridge line.', ru: 'Город — ворота в ландшафт. Машины остаются на въезде, лёгкий трамвай идёт в долину, а новые дома строят из местного известняка и не выше линии холма.' },
    tension: { ro: 'Prea mulți vizitatori pot strica exact locul pe care vin să-l vadă.', en: 'Too many visitors can spoil the very place they come to see.', ru: 'Слишком много гостей могут испортить то, ради чего они едут.' },
  },
  {
    id: 'cahul', at: [28.1944, 45.9075], name: { ro: 'Cahul', en: 'Cahul', ru: 'Кагул' },
    root: { ro: 'Oraș cunoscut pentru apele termale și sanatoriul „Nufărul Alb”.', en: 'A town known for its thermal waters and the Nufărul Alb sanatorium.', ru: 'Город, известный термальными водами и санаторием «Нуфэрул Алб».' },
    vision: { ro: 'Apa termală încălzește băile publice, serele și un spital de recuperare pentru tot sudul. Iarna, piața orașului are aburi și lume.', en: 'Thermal water heats public baths, greenhouses and a rehabilitation hospital serving the whole south. In winter the town square has steam and people.', ru: 'Термальная вода греет общественные купальни, теплицы и реабилитационную больницу для всего юга. Зимой на площади — пар и люди.' },
    tension: { ro: 'Izvorul are o limită: cine decide câtă apă se poate folosi?', en: 'The spring has a limit: who decides how much water may be used?', ru: 'У источника есть предел: кто решает, сколько воды можно брать?' },
  },
  {
    id: 'soroca', at: [28.2889, 48.1558], name: { ro: 'Soroca', en: 'Soroca', ru: 'Сорока' },
    root: { ro: 'Cetatea circulară cu cinci turnuri, pe malul Nistrului.', en: 'The round fortress with five towers, on the bank of the Nistru.', ru: 'Круглая крепость с пятью башнями на берегу Днестра.' },
    vision: { ro: 'Malul devine o promenadă inundabilă, iar cetatea, o scenă. Livezile din jur au școală, laborator și depozit comun, deținut de fermieri.', en: 'The bank becomes a floodable promenade and the fortress a stage. The orchards around share a school, a lab and a storage house owned by the farmers.', ru: 'Берег становится затопляемой набережной, крепость — сценой. У окрестных садов есть школа, лаборатория и общий склад, которым владеют фермеры.' },
    tension: { ro: 'Nistrul e un râu comun. Fără cooperare peste maluri, planul nu ține.', en: 'The Nistru is a shared river. Without cooperation across its banks the plan fails.', ru: 'Днестр — общая река. Без сотрудничества двух берегов план не работает.' },
  },
  {
    id: 'ungheni', at: [27.8003, 47.2108], name: { ro: 'Ungheni', en: 'Ungheni', ru: 'Унгены' },
    root: { ro: 'Podul feroviar peste Prut, asociat cu numele lui Gustave Eiffel.', en: 'The railway bridge over the Prut, associated with Gustave Eiffel.', ru: 'Железнодорожный мост через Прут, связанный с именем Гюстава Эйфеля.' },
    vision: { ro: 'Trenul de noapte trece fără schimbarea boghiurilor. Lângă podul istoric, unul pentru pietoni și biciclete leagă două parcuri de pe două maluri.', en: 'The night train crosses without changing its bogies. Beside the historic bridge, another for walkers and cyclists joins two parks on two banks.', ru: 'Ночной поезд проходит без смены тележек. Рядом с историческим мостом — пешеходный и велосипедный, он соединяет два парка на двух берегах.' },
    tension: { ro: 'Un oraș de tranzit câștigă doar dacă trenurile au motiv să oprească.', en: 'A transit town gains only if trains have a reason to stop.', ru: 'Транзитный город выигрывает, только если поездам есть зачем останавливаться.' },
  },
  {
    id: 'comrat', at: [28.6572, 46.3003], name: { ro: 'Comrat', en: 'Comrat', ru: 'Комрат' },
    root: { ro: 'Centrul Găgăuziei, în stepa Bugeacului, cu universitate proprie.', en: 'The centre of Gagauzia, on the Bugeac steppe, with its own university.', ru: 'Центр Гагаузии в Буджакской степи, со своим университетом.' },
    vision: { ro: 'Vântul stepei alimentează orașul. Sub panouri pasc oi, iar la școală se învață firesc în mai multe limbi, inclusiv în găgăuză.', en: 'Steppe wind powers the town. Sheep graze under solar panels, and school happens naturally in several languages, Gagauz among them.', ru: 'Степной ветер питает город. Под солнечными панелями пасутся овцы, а в школе естественно учатся на нескольких языках, включая гагаузский.' },
    tension: { ro: 'Energia produsă local trebuie să lase venituri local.', en: 'Energy produced locally has to leave income locally.', ru: 'Энергия, произведённая на месте, должна оставлять доход на месте.' },
  },
]

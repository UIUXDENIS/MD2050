import type { DomainId } from '../features/simulator/model'

/** Iconuri țesute pe 11×11 noduri. Se scrie doar jumătatea stângă (6 coloane); restul se oglindește, ca la război. */
const half: Record<DomainId, string[]> = {
  // carte deschisă
  edu: ['......', '##....', '####..', '#.###.', '#...##', '#....#', '#....#', '##...#', '.###.#', '...###', '.....#'],
  // cruce
  health: ['....##', '....##', '....##', '......', '###.##', '###.##', '###.##', '......', '....##', '....##', '....##'],
  // drum în perspectivă
  infra: ['....#.', '....#.', '....##', '...##.', '...##.', '...###', '..###.', '..###.', '..####', '.####.', '.####.'],
  // soare în opt colțuri
  energy: ['.....#', '#....#', '.#...#', '..#.##', '...###', '######', '...###', '..#.##', '.#...#', '#....#', '.....#'],
  // spic
  agri: ['.....#', '....##', '..#.##', '..##.#', '#.####', '##..##', '.###.#', '..####', '....##', '.....#', '.....#'],
  // rețea de noduri
  digital: ['###..#', '###..#', '###..#', '......', '......', '###..#', '......', '......', '###..#', '###..#', '###..#'],
  // retortă
  research: ['...###', '....#.', '....#.', '....#.', '...##.', '...#..', '..##..', '..####', '.#####', '######', '.#####'],
  // romb cu cârlige
  culture: ['....##', '#..##.', '#.##..', '.##..#', '##..##', '#..###', '##..##', '.##..#', '#.##..', '#..##.', '....##'],
  // copac în trepte
  env: ['.....#', '....##', '...###', '....##', '...###', '..####', '...###', '..####', '.#####', '.....#', '.....#'],
}

export const ICON_SIZE = 11
export const iconRows = (id: DomainId) => half[id].map((r) => r + r.slice(0, 5).split('').reverse().join(''))

/** Transformă o matrice de noduri într-un singur path SVG. */
export function rowsToPath(rows: string[]): string {
  let d = ''
  rows.forEach((row, y) => {
    let x = 0
    while (x < row.length) {
      if (row[x] !== '#') { x++; continue }
      let e = x
      while (row[e] === '#') e++
      d += `M${x} ${y}h${e - x}v1h${x - e}z`
      x = e
    }
  })
  return d
}

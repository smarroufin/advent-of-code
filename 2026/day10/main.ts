import { run } from '../utils'

/**
 * Astar
 */
type Vect = [y: number, x: number]
type VectKey = string

function toKey(v: Vect): VectKey {
  return `${v[0]}-${v[1]}`
}

function toValue(k: VectKey): Vect {
  const split = k.split('-')
  return [parseInt(split[0]), parseInt(split[1])]
}

function taxicab(a: Vect, b: Vect) {
  return Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1])
}

function reconstructPath(cameFrom: Map<VectKey, Vect>, current: Vect): Vect[] {
  const path = [current]
  while (cameFrom.has(toKey(current))) {
    current = cameFrom.get(toKey(current))!
    path.unshift(current)
  }
  return path
}

function getPath(start: Vect, goal: Vect, getNeighbours: (pos: Vect) => Vect[]) {
  // discovered nodes
  const openSet = new Set<VectKey>([toKey(start)])
  const cameFrom = new Map<VectKey, Vect>()
  // g = Cost
  const gScores = new Map<VectKey, number>()
  gScores.set(toKey(start), 0)
  // f = g + h = Best guess from start to finish
  const fScores = new Map<VectKey, number>()
  fScores.set(toKey(start), taxicab(start, goal))

  while (openSet.size) {
    // pick lowest score in openSet
    const current = [...openSet.values()]
      .map((k) => toValue(k))
      .reduce<Vect | null>((acc, value) => {
        if (acc === null || (fScores.has(toKey(value)) && fScores.get(toKey(value))! < fScores.get(toKey(acc))!)) {
          acc = value
        }
        return acc
      }, null)
    if (current === null) throw new Error('Impossible case')
    if (current[0] === goal[0] && current[1] === goal[1]) {
      return reconstructPath(cameFrom, current)
    }

    openSet.delete(toKey(current))
    const neighbours = getNeighbours(current)
    for (const neighbour of neighbours) {
      const neighbourKey = toKey(neighbour)
      // compare current to neighbour
      const tentativeGScore = gScores.get(toKey(current))! + 1 // distance always 1 = taxicab(current, neighbour)
      if (!gScores.has(neighbourKey) || tentativeGScore < gScores.get(neighbourKey)!) {
        cameFrom.set(neighbourKey, current)
        gScores.set(neighbourKey, tentativeGScore)
        fScores.set(neighbourKey, tentativeGScore + taxicab(neighbour, goal)) // heuristic = taxicab
        openSet.add(neighbourKey)
      }
    }
  }
  return [] // failure
}

/**
 * Icy Expanse
 */
type Cell = '#' | '.' | 'S'
type Puzzle = {
  map: Cell[][],
  width: number,
  height: number,
}

function getMapNeighbours(pos: Vect, map: Cell[][]) {
  const [y, x] = pos
  const neighbours: Vect[] = []
  if (y > 0 && map[y - 1][x] === '.')
    neighbours.push([y - 1, x])
  if (x < map[0].length - 1 && map[y][x + 1] === '.')
    neighbours.push([y, x + 1])
  if (y < map.length - 1 && map[y + 1][x] === '.')
    neighbours.push([y + 1, x])
  if (x > 0 && map[y][x - 1] === '.')
    neighbours.push([y, x - 1])
  return neighbours
}

run((input: string) => {
  const regions = input
    .split('\n\n')
    .map((regionLines): Puzzle[] => {
      const lines = regionLines.split('\n').filter(Boolean)
      const sheltersLine = lines.at(-2)!
      const sheltersX: number[] = []
      for (let x = 1; x < sheltersLine.length - 1; ++x) {
        if (sheltersLine[x] === 'S')
          sheltersX.push(x)
      }
      const puzzles: Puzzle[] = []
      for (let n = 0; n < sheltersX.length; ++n) {
        const [x1, x2] = [n === 0 ? 1 : sheltersX[n - 1] + 2, n === sheltersX.length - 1 ? lines[0].length - 2 : sheltersX[n]]
        const puzzle: Puzzle = { map: [], width: x2 - x1 + 1, height: lines.length - 2 }
        for (let y = 1; y < lines.length - 1; ++y) {
          const cells: Cell[] = lines[y].slice(x1, x2 + 1).split('').map((cell) => {
            if (['@', 'S'].includes(cell)) return '.'
            return cell as Cell
          })
          puzzle.map.push(cells)
        }
        puzzles.push(puzzle)
      }
      return puzzles
    })

  const result1 = regions.reduce((mult, region) => {
    const sum = region.reduce((sum, puzzle) => {
      const positions = getPath(
        [0, 0],
        [puzzle.height - 1, puzzle.width - 1],
        (pos) => getMapNeighbours(pos, puzzle.map),
      )
      return sum + positions.length - 1
    }, 0)
    return mult * sum
  }, 1)
  console.log('Part One:', result1)

  // TODO: Part Two
})

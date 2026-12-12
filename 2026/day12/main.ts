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
 * Unfathomable Workshop
 */

type RecursiveRoom = string[]
type MundaneRoom = boolean[][]
type RoomSchema = {
  recursiveRoom: RecursiveRoom,
  mundaneRoom: MundaneRoom,
}
type RoomSchemas = Map<string, RoomSchema>

function parseSchemas(input: string): RoomSchemas {
  return input
    .split('\n\n\n')
    .reduce((acc, paragraph) => {
      const blocks = paragraph.split('\n\n').filter(Boolean)
      const id = blocks[0]!.split('"')[1]!
      const recursiveRoom: RecursiveRoom = blocks[1]!.split('\n').filter(Boolean)
      const mundaneRoom: MundaneRoom = blocks[2]!.split('\n').filter(Boolean).map((line) => line.split('').map((c) => c === '.'))
      acc.set(id, { recursiveRoom, mundaneRoom })
      return acc
    }, new Map<string, RoomSchema>())
}

function computeRecursiveRoom(inputRoom: RecursiveRoom, schemas: RoomSchemas): RecursiveRoom {
  const size = schemas.get('T')!.recursiveRoom.length
  return Array.from({ length: inputRoom.length * size })
    .map((_, y) => {
      const inputY = Math.floor(y / size)
      const recursiveY = y % size
      return inputRoom[inputY].split('').map((id) => schemas.get(id)!.recursiveRoom[recursiveY]).join('')
    })
}

function computeMundaneRoom(inputRoom: RecursiveRoom, schemas: RoomSchemas): MundaneRoom {
  const size = schemas.get('T')!.recursiveRoom.length
  return Array.from({ length: inputRoom.length * size })
    .map((_, y) => {
      const inputY = Math.floor(y / size)
      const recursiveY = y % size
      return inputRoom[inputY].split('').flatMap((id) => schemas.get(id)!.mundaneRoom[recursiveY])
    })
}

function getRoomNeighbours(pos: Vect, room: MundaneRoom): Vect[] {
  const [y, x] = pos
  const neighbours: Vect[] = []
  if (y > 0 && room[y - 1][x])
    neighbours.push([y - 1, x])
  if (x < room[0].length - 1 && room[y][x + 1])
    neighbours.push([y, x + 1])
  if (y < room.length - 1 && room[y + 1][x])
    neighbours.push([y + 1, x])
  if (x > 0 && room[y][x - 1])
    neighbours.push([y, x - 1])
  return neighbours
}

run((input: string) => {
  const schemas = parseSchemas(input)

  // FIXME: recursiveCount should be 8
  // but that cannot be resolved this way
  const recursiveCount = 1
  let recursiveRoom = schemas.get('T')!.recursiveRoom
  for (let n = 1; n <= recursiveCount; ++n) {
    console.time(`recursive #${n}`)
    recursiveRoom = computeRecursiveRoom(recursiveRoom, schemas)
    console.timeEnd(`recursive #${n}`)
  }
  console.time('mundane')
  const mundaneRoom = computeMundaneRoom(recursiveRoom, schemas)
  console.timeEnd('mundane')
  const startIndexes = mundaneRoom.reduce<number[]>((acc, row, index) => {
    if (row[0] === true) acc.push(index)
    return acc
  }, [])
  const endIndexes = mundaneRoom.reduce<number[]>((acc, row, index) => {
    if (row.at(-1) === true) acc.push(index)
    return acc
  }, [])
  console.time('shortest path')
  let shortest: number = Infinity
  for (let startY = 0; startY < startIndexes.length; ++startY) {
    const startVect: Vect = [startIndexes[startY], 0]
    for (let endY = 0; endY < endIndexes.length; ++endY) {
      const endVect: Vect = [endIndexes[endY], mundaneRoom.length - 1]
      const positions = getPath(startVect, endVect, (pos) => getRoomNeighbours(pos, mundaneRoom))
      if (positions.length && positions.length - 1 < shortest)
        shortest = positions.length - 1
    }
  }
  console.timeEnd('shortest path')
  console.log('Part One:', shortest)
})


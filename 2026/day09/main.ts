import { run } from '../utils'

type Trace = 'F' | '7' | 'L' | 'J' | '|' | '-' | '.' | '#'
type Board = Trace[][]

const UNKNOWN = 0
const DEAD_END = 1
const CONNECTION = 2
const TOP = 0
const RIGHT = 1
const BOTTOM = 2
const LEFT = 3
const DIRECTIONS = [TOP, RIGHT, BOTTOM, LEFT]
const DEAD_ENDS = {
  [TOP]: ['#', '-', 'L', 'J'],
  [RIGHT]: ['#', '|', 'F', 'L'],
  [BOTTOM]: ['#', '-', 'F', '7'],
  [LEFT]: ['#', '|', '7', 'J'],
}
const CONNECTIONS = {
  [TOP]: ['|', 'F', '7'],
  [RIGHT]: ['-', '7', 'J'],
  [BOTTOM]: ['|', 'L', 'J'],
  [LEFT]: ['-', 'F', 'L'],
}
const TRACE_TIME: Partial<Record<Trace, number>> = {
  '|': 2,
  '-': 3,
  'F': 5,
  '7': 7,
  'L': 11,
  'J': 13,
}

function complete(board: Board) {
  while (true) {
    let boardChanged = false
    for (let y = 0; y < board.length; ++y) {
      for (let x = 0; x < board[y].length; ++x) {
        if (board[y][x] === '.') {
          const directions = DIRECTIONS.map((dir) => {
            if (dir === TOP) {
              if (y === 0 || DEAD_ENDS[dir].includes(board[y - 1][x])) return DEAD_END
              if (CONNECTIONS[dir].includes(board[y - 1][x])) return CONNECTION
            } else if (dir === RIGHT) {
              if (x === board.length - 1 || DEAD_ENDS[dir].includes(board[y][x + 1])) return DEAD_END
              if (CONNECTIONS[dir].includes(board[y][x + 1])) return CONNECTION
            } else if (dir === BOTTOM) {
              if (y === board.length - 1 || DEAD_ENDS[dir].includes(board[y + 1][x])) return DEAD_END
              if (CONNECTIONS[dir].includes(board[y + 1][x])) return CONNECTION
            } else if (dir === LEFT) {
              if (x === 0 || DEAD_ENDS[dir].includes(board[y][x - 1])) return DEAD_END
              if (CONNECTIONS[dir].includes(board[y][x - 1])) return CONNECTION
            }
            return UNKNOWN
          })
          const [deadEndsCounts, connectionsCount] = directions.reduce((acc, v) => {
            if (v === DEAD_END) ++acc[0]
            else if (v === CONNECTION) ++acc[1]
            return acc
          }, [0, 0])
          if (deadEndsCounts === 2) {
            if (directions[TOP] === DEAD_END && directions[LEFT] == DEAD_END) board[y][x] = 'F'
            else if (directions[TOP] === DEAD_END && directions[RIGHT] === DEAD_END) board[y][x] = '7'
            else if (directions[RIGHT] === DEAD_END && directions[BOTTOM] === DEAD_END) board[y][x] = 'J'
            else if (directions[BOTTOM] === DEAD_END && directions[LEFT] === DEAD_END) board[y][x] = 'L'
            else if (directions[TOP] === DEAD_END && directions[BOTTOM] === DEAD_END) board[y][x] = '-'
            else if (directions[RIGHT] === DEAD_END && directions[LEFT] === DEAD_END) board[y][x] = '|'
            else throw new Error('Impossible dead end case')
            boardChanged = true
          } else if (deadEndsCounts > 2) {
            throw new Error(`${deadEndsCounts} dead ends at ${y}:${x}`)
          }
          if (connectionsCount === 2) {
            if (directions[TOP] === CONNECTION && directions[LEFT] === CONNECTION) board[y][x] = 'J'
            else if (directions[TOP] === CONNECTION && directions[RIGHT] === CONNECTION) board[y][x] = 'L'
            else if (directions[RIGHT] === CONNECTION && directions[BOTTOM] === CONNECTION) board[y][x] = 'F'
            else if (directions[BOTTOM] === CONNECTION && directions[LEFT] === CONNECTION) board[y][x] = '7'
            else if (directions[TOP] === CONNECTION && directions[BOTTOM] === CONNECTION) board[y][x] = '|'
            else if (directions[RIGHT] === CONNECTION && directions[LEFT] === CONNECTION) board[y][x] = '-'
            else throw new Error('Impossible connection case')
            boardChanged = true
          } else if (connectionsCount > 2) {
            throw new Error(`${connectionsCount} connections at ${y}:${x}`)
          }
        }
      }
    }
    if (!boardChanged) break
  }
}

function getPrintTime(board: Board) {
  let sum = 0
  for (let y = 0; y < board.length; ++y) {
    for (let x = 0; x < board[y].length; ++x) {
      const value = TRACE_TIME[board[y][x]]
      if (!value) continue
      const factor = 1 + y + (x * 1000)
      sum += value * factor
    }
  }
  return sum
}

run((input: string) => {
  const board: Board = input
    .split('\n')
    .filter(Boolean)
    .map((line) => line.split('') as Trace[])

  complete(board)
  const printTime = getPrintTime(board)
  console.log('Part One:', printTime)

  // TODO: Part Two
})

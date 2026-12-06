import { run } from '../utils'

run((input: string) => {
  const lines = input
    .split('\n')
    .filter(Boolean)

  let grid = lines.reduce<[number, number][]>((acc, line) => {
    const [sIn, sOut] = line.split('-')
    const nIn = parseInt(sIn)
    const sOuts = sOut.split(',')
    for (let i = 0; i < sOuts.length; ++i) {
      acc.push([nIn, parseInt(sOuts[i])])
    }
    return acc
  }, [])

  let centeredLight: number | undefined
  while (true) {
    const counts = new Map<number, number>()
    for (let i = 0; i < grid.length; ++i) {
      const light1 = grid[i][0]
      const light2 = grid[i][1]
      counts.set(light1, (counts.get(light1) ?? 0) + 1)
      counts.set(light2, (counts.get(light2) ?? 0) + 1)
    }
    if (grid.length === 4) {
      centeredLight = [...counts.entries()].sort((a, b) => b[1] - a[1])![0][0]
      break
    }
    grid = grid.filter((wire) => counts.get(wire[0])! > 2 && counts.get(wire[1])! > 2)
  }
  console.log('Part One:', centeredLight)

  // TODO: Part Two
})

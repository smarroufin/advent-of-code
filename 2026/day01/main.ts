import { run } from '../utils'

run((input: string) => {
  const ids = input
    .split('\n')
    .filter(Boolean)
    .map((id) => Number(id))
  const idsMap = new Map<number, number>()
  for (const id of ids) {
    idsMap.set(id, (idsMap.get(id) ?? 0) + 1)
  }
  const entries = [...idsMap.entries()]

  const things1 = entries
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([value]) => value)
    .reduce((acc, value) => acc * value, 1)
  console.log('Part One:', things1)

  const things2 = entries
    .sort((a, b) => a[1] - b[1])
    .slice(0, 3)
    .map(([value]) => value)
    .reduce((acc, value) => acc * value, 1)
  console.log('Part Two:', things2)
})

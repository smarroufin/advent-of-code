import { run } from '../utils'

function updatePattern(pattern: string, char: string, index: number) {
  return pattern.slice(0, index) + char + pattern.slice(index + 1)
}

function getLinePatternLength(line: string) {
  const bars = line.split('')
  const chars = new Set(bars)
  if (chars.size === 1 || (chars.size === 2 && chars.has('?'))) {
    return 1
  }

  attemptLoop: for (let length = 2; length < line.length; ++length) {
    let pattern = line.slice(0, length)
    for (let offset = length; offset < line.length; offset += length) {
      const lineBlock = line.slice(offset, offset + length)
      for (let i = 0; i < lineBlock.length; ++i) {
        if (lineBlock[i] !== '?') {
          if (pattern[i] === '?') {
            pattern = updatePattern(pattern, lineBlock[i], i)
          } else if (lineBlock[i] !== pattern[i]) {
            continue attemptLoop
          }
        }
      }
    }
    return length
  }
  return line.length
}

run((input: string) => {
  const lines = input
    .split('\n')
    .filter(Boolean)

  const result1 = lines
    .map((line) => getLinePatternLength(line))
    .reduce((acc, value) => acc + value, 0)
  console.log('Part One:', result1)

  const result2 = getLinePatternLength(lines.join(''))
  console.log('Part Two:', result2)
})

import { run } from '../utils'

run((input: string) => {
  const map = input
    .split('\n')
    .filter(Boolean)
    .map((line) => line.split(''))
  const width = map[0].length
  const height = map.length

  let rotatedSquares = 0
  let alignedSquares = 0
  for (let tlY = 0; tlY < height - 1; ++tlY) {
    for (let tlX = 0; tlX < width - 1; ++tlX) {
      if (map[tlY][tlX] === '#') {
        for (let trY = tlY; trY < height - 1; ++trY) {
          for (let trX = tlX + 1; trX < width; ++trX) {
            if (map[trY][trX] === '#') {
              const pattern = [trY - tlY, trX - tlX]
              const brY = trY + pattern[1]
              const brX = trX - pattern[0]
              if (brY < height && map[brY][brX] === '#') {
                const blY = brY - pattern[0]
                const blX = brX - pattern[1]
                if (blX >= 0 && map[blY][blX] === '#') {
                  ++rotatedSquares
                  if (tlY === trY) ++alignedSquares
                }
              }
            }
          }
        }
      }
    }
  }

  console.log('Part One:', alignedSquares)
  console.log('Part Two:', rotatedSquares)
})

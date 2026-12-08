import { run } from '../utils'

type Config = {
  seed: string,
  start: number,
  length: number,
}

function getPassword(config: Config) {
  let hash = config.seed
  for (let start = 0; hash.length < config.start + config.length; ++start) {
    hash += hash.slice(start, start + start + 1).split('').reverse().join('')
  }
  return hash.slice(config.start, config.start + config.length)
}

run((input: string) => {
  const lines = input
    .split('\n')
    .filter(Boolean)
  const config: Config = {
    seed: lines[0].replace('Seed: ', ''),
    start: parseInt(lines[1].replace('Password start: ', '')) - 1, // 0-based
    length: parseInt(lines[2].replace('Password length: ', '')),
  }

  console.log('Part One:', getPassword(config))

  // FIXME: cannot brute force it
  // console.log('Part Two:', getPassword({ ...config, start: config.start + 100_000_000_000_000 }))
})

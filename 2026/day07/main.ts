import { run } from '../utils'

type Vect = [number, number]
type Instruction = {
  line: string,
  id: string,
  at?: Vect,
  between?: [string, string],
  from?: { id: string, offset: Vect },
}

function parseInstructions(lines: string[]): Instruction[] {
  return lines.map((line) => {
    const id = line.split(' ')[0]!
    if (/[A-Z]+ is at \d+,\d+/.test(line)) {
      const at = line.split('is at ')[1]!.split(',').map((s) => parseInt(s)) as Vect
      return { line, id, at }
    } else if (/[A-Z]+ is between [A-Z]+ and [A-Z]+/.test(line)) {
      const between = line.split('is between ')[1]!.split(' and ') as [string, string]
      return { line, id, between }
    } else if (/[A-Z]+ is [-+]{1}\d+,[-+]{1}\d+ from [A-Z]+/.test(line)) {
      const fromId = line.split('from ')[1]!
      const offset = line.split(' is ')[1]!.split(' from ')[0]!.split(',').map((s) => parseInt(s)) as Vect
      return { line, id, from: { id: fromId, offset } }
    } else {
      throw new Error('Invalid instruction')
    }
  })
}

function resolveInstruction(instruction: Instruction, instructions: Instruction[]): Vect {
  if (instruction.at) {
    return instruction.at
  } else if (instruction.between) {
    let a: Vect | null = null
    let b: Vect | null = null
    for (let i = 0; i < instructions.length; ++i) {
      if (instructions[i].id === instruction.between[0])
        a = resolveInstruction(instructions[i], instructions)
      else if (instructions[i].id === instruction.between[1])
        b = resolveInstruction(instructions[i], instructions)
      if (a && b) break
    }
    if (!a || !b) throw new Error(`Could not resolve one Between in ${instruction.id}`)
    const center: Vect = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]
    return center
  } else if (instruction.from) {
    const fromInstruction = instructions.find((i) => i.id === instruction.from!.id)
    if (!fromInstruction) throw new Error(`Could not resolve From in ${instruction.id}`)
    const from = resolveInstruction(fromInstruction, instructions)
    const relativePosition: Vect = [from[0] + instruction.from.offset[0], from[1] + instruction.from.offset[1]]
    return relativePosition
  } else {
    throw new Error('Invalid instruction')
  }
}

run((input: string) => {
  const lines = input
    .split('\n')
    .filter(Boolean)

  const instructions = parseInstructions(lines)

  const shovelInstruction = instructions.find((i) => i.id === 'SHOVEL')!
  const shovelPosition = resolveInstruction(shovelInstruction, instructions)
  console.log('Part One:', shovelPosition.join(','))

  // TODO: Part Two
})

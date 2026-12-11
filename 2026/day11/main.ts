import { run } from '../utils'

type Condition = {
  type: 'gt' | 'lt',
  value: number,
}
type Instruction = {
  type: 'adds' | 'subs' | 'subedBy',
  value: number,
  cond?: Condition,
}

function parseInstruction(line: string): Instruction {
  const [rawInstruction, rawCondition] = line.replace(/^acc = /, '').replace(/\n/, '').split(' if ')
  let instruction: Instruction
  if (rawInstruction.includes(' + ')) {
    const split = rawInstruction.split(' + ')
    const value = parseInt(split.find((s) => s !== 'acc')!)
    instruction = { type: 'adds', value }
  } else if (rawInstruction.includes(' - ')) {
    const split = rawInstruction.split(' - ')
    if (split[0] === 'acc') {
      const value = parseInt(split[1])
      instruction = { type: 'subs', value }
    } else {
      const value = parseInt(split[0])
      instruction = { type: 'subedBy', value }
    }
  } else {
    throw new Error(`Invalid instruction ${rawInstruction}`)
  }
  if (/^acc < /.test(rawCondition)) {
    instruction.cond = { type: 'lt', value: parseInt(rawCondition.replace(/^acc < /, '')) }
  } else if (/^acc > /.test(rawCondition)) {
    instruction.cond = { type: 'gt', value: parseInt(rawCondition.replace(/^acc > /, '')) }
  } else if (rawCondition !== undefined) {
    throw new Error(`Invalid condition ${rawCondition}`)
  }
  return instruction
}

run((input: string) => {
  const instructions: Instruction[] = input
    .split('\n')
    .filter(Boolean)
    .map(parseInstruction)

  let result1 = instructions.reduce((acc, instruction) => {
    if (instruction.cond) {
      if (instruction.cond.type === 'gt') {
        if (acc <= instruction.cond.value) return acc
      } else {
        if (acc >= instruction.cond.value) return acc
      }
    }
    if (instruction.type === 'adds') return acc + instruction.value
    else if (instruction.type === 'subs') return acc - instruction.value
    else if (instruction.type === 'subedBy') return instruction.value - acc
    throw new Error('Invalid instruction')
  }, 2026)
  console.log('Part One:', result1)

  // TODO: Part Two
})

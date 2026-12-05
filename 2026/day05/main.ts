import { run } from '../utils'

type Button = {
  type: number,
  isStarter?: boolean,
  num?: number,
  mult?: number,
  div?: number,
  conv?: string[],
}

const ButtonType = {
  NUM: 0,
  MULT: 1,
  DIV: 2,
  CONV: 3,
  OCT: 4,
  DEL: 5,
}

function parseButton(button: string): Button {
  const value = button.replace(/[\[\]]/g, '')
  if (/^\d+$/.test(value)) {
    return { type: ButtonType.NUM, isStarter: true, num: parseInt(value) }
  } else if (/^\*/.test(value)) {
    return { type: ButtonType.MULT, mult: parseInt(value.slice(1)) }
  } else if (/^\//.test(value)) {
    return { type: ButtonType.DIV, div: parseInt(value.slice(1)) }
  } else if (/->/.test(value)) {
    const conv = value.split('->')
    return { type: ButtonType.CONV, isStarter: conv[0] === '0', conv }
  } else if (/oct/.test(value)) {
    return { type: ButtonType.OCT }
  } else {
    return { type: ButtonType.DEL }
  }
}

run((input: string) => {
  const buttons = input
    .replace(/\n/g, '')
    .split(' ')
    .map(parseButton)

  function hitButtons(indexes: number[], screenLimit: boolean): number | false {
    let screen = 0
    for (const index of indexes) {
      const button = buttons[index]
      if (button.type === ButtonType.NUM) {
        if (screen === 0) {
          screen = button.num!
        } else {
          if (screenLimit && screen > 999) return false
          screen = screen * 10 + button.num!
        }
      } else if (button.type === ButtonType.MULT) {
        const val = screen * button.mult!
        if (screenLimit && val > 9999) return false
        screen = val
      } else if (button.type === ButtonType.DIV) {
        screen = Math.floor(screen / button.div!)
      } else if (button.type === ButtonType.CONV) {
        screen = parseInt(screen.toString().replace(new RegExp(button.conv![0], 'g'), button.conv![1]))
      } else if (button.type === ButtonType.OCT) {
        const val = parseInt(screen.toString(8))
        if (screenLimit && val > 9999) return false
        screen = val
      } else {
        if (screen < 10) {
          screen = 0
        } else {
          screen = Math.floor(screen / 10)
        }
      }
    }
    return screen
  }

  function recursiveHit(times: Set<number>, indexes: number[], press: number, maxPresses: number, screenLimit: boolean) {
    for (let x = 0; x < buttons.length; ++x) {
      if (press === 1 && !buttons[x].isStarter) continue
      const newIndexes = [...indexes, x]
      const time = hitButtons(newIndexes, screenLimit)
      if (time === false) continue
      times.add(time)
      if (press + 1 <= maxPresses) {
        recursiveHit(times, newIndexes, press + 1, maxPresses, screenLimit)
      }
    }
  }

  const uniqueTimes1 = new Set<number>()
  recursiveHit(uniqueTimes1, [], 1, 3, false)
  const sum1 = [...uniqueTimes1.values()].reduce((acc, value) => acc + value, 0)
  console.log('Part One:', sum1)

  // FIXME: cannot brute force it with high depth
  const uniqueTimes2 = new Set<number>()
  recursiveHit(uniqueTimes2, [], 1, 7, true)
  const sum2 = [...uniqueTimes2.values()].reduce((acc, value) => acc + value, 0)
  console.log('Part Two:', sum2)
})

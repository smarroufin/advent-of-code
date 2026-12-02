import { run } from '../utils'

const pattern = 'roygbv'

function getWaypointsDistance(waypoints: string) {
  let index = 0
  let distance = 0

  for (let i = 0; i < waypoints.length; ++i) {
    const waypointIndex = pattern.indexOf(waypoints[i])
    if (waypointIndex === index) {
      distance += pattern.length
    } else if (waypointIndex > index) {
      distance += waypointIndex - index
      index = waypointIndex
    } else {
      distance += pattern.length - (index - waypointIndex)
      index = waypointIndex
    }
  }

  return distance
}

run((input: string) => {
  const waypoints = input.replace(/[^roygbv]/g, '')

  console.log('Part One:', getWaypointsDistance(waypoints))

  const reorderedPattern = 'rvbgyo'
  let reorderedWaypoints = ''
  for (const letter of reorderedPattern) {
    const count = waypoints.match(new RegExp(letter, "g"))?.length ?? 0
    reorderedWaypoints += letter.repeat(count)
  }

  console.log('Part Two:', getWaypointsDistance(reorderedWaypoints))
})

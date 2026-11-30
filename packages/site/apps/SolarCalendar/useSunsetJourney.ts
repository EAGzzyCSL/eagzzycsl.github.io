import { useLayoutEffect, useRef, RefObject } from 'react'

import { createDrivingMotion } from './drivingMotion'
import { SkySample, sampleAngle } from './layout'
import { HolidayPassage } from './useHolidayPassage'

const YEAR_TRAVEL_MS = 12750
const AUTO_START_DELAY_MS = 1800
const CAR_PARKING_OFFSET = -46

/** Own all timers, listeners and imperative animation writes for one mounted car. */
export function useSunsetJourney(
  samples: SkySample[],
  day: number,
  replay: number,
  passage?: RefObject<HolidayPassage | null>,
): {
  marker: RefObject<SVGGElement | null>
  car: RefObject<SVGGElement | null>
  departure: RefObject<SVGGElement | null>
} {
  const marker = useRef<SVGGElement>(null)
  const car = useRef<SVGGElement>(null)
  const departure = useRef<SVGGElement>(null)
  const lastReplay = useRef(0)
  const played = useRef(false)
  const target = samples.at(day)
  useLayoutEffect(() => {
    departure.current?.removeAttribute('data-phase')
    passage?.current?.reset()
    const requested = replay !== lastReplay.current
    lastReplay.current = replay
    const element = marker.current
    if (!element || target?.y == null) return undefined
    const targetY = target.y
    const angleAt = (index: number): number => sampleAngle(samples, index)
    const pose = (x: number, y: number, angle: number): void => {
      element.setAttribute('transform', `translate(${x}, ${y})`)
      car.current?.setAttribute(
        'transform',
        `rotate(${angle}) translate(${CAR_PARKING_OFFSET}, 0)`,
      )
    }
    const endAngle = angleAt(day)
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const route = samples.slice(0, day + 1)
    if (
      (played.current && !requested) ||
      motion.matches ||
      day < 1 ||
      route.some(point => point.y === null)
    ) {
      pose(target.x, targetY, endAngle)
      return undefined
    }
    const distances = [0]
    route.slice(1).forEach((point, index) => {
      const previous = route[index]
      distances.push(
        distances[index] +
          Math.hypot(point.x - previous.x, (point.y ?? 0) - (previous.y ?? 0)),
      )
    })
    const angles = route.map((_, index) => angleAt(index))
    const distanceAt = createDrivingMotion(distances, angles)
    const duration =
      Math.max(250, (day / 365) * YEAR_TRAVEL_MS) * distanceAt.durationScale
    let nextPassedDay = 0
    let segment = 0
    let frame = 0
    let timer: ReturnType<typeof setTimeout> | undefined
    let finished = false
    let start: number | null = null
    const finish = (completed = false): void => {
      if (finished) return
      finished = true
      departure.current?.removeAttribute('data-phase')
      if (!completed) passage?.current?.reset()
      clearTimeout(timer)
      cancelAnimationFrame(frame)
      pose(target.x, targetY, endAngle)
    }
    const stopWhenHidden = (): void => {
      if (document.hidden) {
        departure.current?.removeAttribute('data-phase')
        clearTimeout(timer)
        cancelAnimationFrame(frame)
        if (start !== null) finish()
      } else if (!finished && start === null) {
        scheduleStart()
      }
    }
    const stopForMotion = (): void => {
      if (motion.matches) finish()
    }
    const step = (now: number): void => {
      if (start === null) {
        start = now
        departure.current?.setAttribute('data-phase', 'launch')
        played.current = true
      }
      const progress = Math.min(1, (now - start) / duration)
      const distance = distanceAt(progress)
      while (segment < day - 1 && distances[segment + 1] < distance)
        segment += 1
      const left = route[segment]
      const right = route[segment + 1]
      const segmentLength = distances[segment + 1] - distances[segment]
      const fraction =
        segmentLength > 0 ? (distance - distances[segment]) / segmentLength : 1
      const x = left.x + (right.x - left.x) * fraction
      const y = (left.y ?? 0) + ((right.y ?? 0) - (left.y ?? 0)) * fraction
      const angle =
        angles[segment] + (angles[segment + 1] - angles[segment]) * fraction
      pose(x, y, angle)
      // The marker follows the car nose/parking point. Include skipped dates on long frames.
      while (nextPassedDay <= day && distances[nextPassedDay] <= distance) {
        passage?.current?.pass(route[nextPassedDay].date)
        nextPassedDay += 1
      }
      if (progress < 1) frame = requestAnimationFrame(step)
      else finish(true)
    }
    const scheduleStart = (): void => {
      clearTimeout(timer)
      if (document.hidden || finished) return
      departure.current?.style.setProperty(
        '--startup-duration',
        `${AUTO_START_DELAY_MS}ms`,
      )
      departure.current?.setAttribute('data-phase', 'startup')
      timer = setTimeout(() => {
        if (!document.hidden && !finished) frame = requestAnimationFrame(step)
      }, AUTO_START_DELAY_MS)
    }
    pose(route[0].x, route[0].y ?? 0, angleAt(0))
    scheduleStart()
    document.addEventListener('visibilitychange', stopWhenHidden)
    motion.addEventListener('change', stopForMotion)
    return () => {
      finish()
      passage?.current?.reset()
      document.removeEventListener('visibilitychange', stopWhenHidden)
      motion.removeEventListener('change', stopForMotion)
    }
  }, [samples, day, target, replay, passage])
  return { marker, car, departure }
}

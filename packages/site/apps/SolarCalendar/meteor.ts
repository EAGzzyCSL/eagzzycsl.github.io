import { SkySample } from './layout'

export interface MeteorFlight {
  x: number
  y: number
}

/** Fit the entire trail and travel corridor inside nighttime, above the month band. */
export function meteorFlights(
  samples: SkySample[],
  width: number,
  bottom: number,
  moon?: { x: number; y: number; radius: number },
): MeteorFlight[] {
  const count = Math.max(0, Math.ceil((width - 324) / 40))
  return Array.from({ length: count }, (_, index) => 170 + index * 40).flatMap(
    x => {
      const left = x - 50
      const right = x + 130
      const first = samples.findIndex(
        (sample, index) => sample.x <= left && samples[index + 1]?.x > left,
      )
      const last = samples.findIndex(sample => sample.x >= right)
      if (first < 0 || last < 0) return []
      const section = samples.slice(first, last + 1)
      if (section.some(sample => sample.y === null)) return []
      const horizon = Math.max(...section.map(sample => sample.y ?? bottom))
      const y = Math.max(110, horizon + 90)
      if (y + 60 > bottom - 120) return []
      if (
        moon &&
        right > moon.x - moon.radius &&
        left < moon.x + moon.radius &&
        y + 60 > moon.y - moon.radius &&
        y - 24 < moon.y + moon.radius
      )
        return []
      return [{ x, y }]
    },
  )
}

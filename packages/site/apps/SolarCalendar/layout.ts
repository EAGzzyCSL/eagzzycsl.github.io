export interface SkySample {
  x: number
  y: number | null
  date: string
}

export function curvePath(
  samples: SkySample[],
  from = 0,
  to = samples.length - 1,
): string {
  let connected = false
  return samples
    .slice(from, to + 1)
    .flatMap(sample => {
      if (sample.y === null) {
        connected = false
        return []
      }
      const command = `${connected ? 'L' : 'M'}${sample.x},${sample.y}`
      connected = true
      return [command]
    })
    .join(' ')
}

export function summaryCenter(
  samples: SkySample[],
  left: number,
  right: number,
  halfWidth: number,
  top: number,
): number {
  const half = Math.min(halfWidth, (right - left) / 2)
  const first = left + half
  const last = Math.max(first, right - half)
  let best = { center: (left + right) / 2, score: -Infinity }
  for (let index = 0; index <= 32; index += 1) {
    const center = first + ((last - first) * index) / 32
    const nearby = samples.filter(sample => Math.abs(sample.x - center) <= half)
    // A polar gap is not evidence of usable daylight space.
    if (nearby.length && nearby.every(sample => sample.y !== null)) {
      const depths = nearby.flatMap(sample =>
        sample.y === null ? [] : [Math.max(0, sample.y - top)],
      )
      const average =
        depths.reduce((sum, depth) => sum + depth, 0) / depths.length
      const score = Math.min(...depths) * 0.6 + average * 0.4
      if (score > best.score) best = { center, score }
    }
  }
  return best.center
}

export function extrapolatedSunset(
  samples: SkySample[],
  x: number,
  fallback: number,
): number {
  const first = samples.at(0)
  const next = samples.at(1)
  if (first?.y == null || next?.y == null || next.x === first.x) return fallback
  return first.y + ((x - first.x) * (next.y - first.y)) / (next.x - first.x)
}

export function sunsetY(
  minutes: number,
  minimum: number,
  maximum: number,
  top: number,
  bottom: number,
): number {
  if (minimum === maximum) return (top + bottom) / 2
  return top + ((minutes - minimum) / (maximum - minimum)) * (bottom - top)
}

/** Interpolate the sky on a CSS-pixel grid, independent of day spacing. */
export function pixelSkySamples(
  samples: SkySample[],
  width: number,
  stripWidth = 1,
): SkySample[] {
  if (
    samples.length < 2 ||
    !Number.isFinite(width) ||
    width <= 0 ||
    !Number.isFinite(stripWidth) ||
    stripWidth <= 0
  )
    return []
  let index = 0
  return Array.from(
    { length: Math.ceil(width / stripWidth) + 1 },
    (_, pixel) => {
      const x = Math.min(pixel * stripWidth, width)
      while (index < samples.length - 2 && samples[index + 1].x < x) index += 1
      const left = samples[index]
      const right = samples[index + 1]
      let y: number | null = null
      if (
        left.y !== null &&
        right.y !== null &&
        right.x > left.x &&
        x >= left.x &&
        x <= right.x
      ) {
        y = left.y + ((x - left.x) / (right.x - left.x)) * (right.y - left.y)
      }
      return { x, y, date: `pixel-${pixel}` }
    },
  )
}

/** Central tangent shared by the car and its parking marker. */
export const sampleAngle = (samples: SkySample[], index: number): number => {
  const center = samples[index]
  const before = samples.at(Math.max(0, index - 1))
  const after = samples.at(index + 1)
  const left = before?.y != null ? before : center
  const right = after?.y != null ? after : center
  return (
    (Math.atan2((right.y ?? 0) - (left.y ?? 0), right.x - left.x) * 180) /
    Math.PI
  )
}

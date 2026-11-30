export const MIN_SUNSET_AXIS_SPAN_MINUTES = 120

/** Pad narrow ranges symmetrically; retain actual extrema independently of axis bounds. */
export function sunsetAxis(
  values: number[],
  height: number,
): {
  minimum: number
  maximum: number
  ticks: number[]
  earliest: number | null
  latest: number | null
} {
  if (!values.length)
    return { minimum: 0, maximum: 0, ticks: [], earliest: null, latest: null }
  const earliest = Math.min(...values)
  const latest = Math.max(...values)
  const padding =
    Math.max(0, MIN_SUNSET_AXIS_SPAN_MINUTES - (latest - earliest)) / 2
  const minimum = earliest - padding
  const maximum = latest + padding
  const span = maximum - minimum
  const intervals = Math.max(2, Math.min(8, Math.floor(height / 70)))
  const desired = span / intervals
  const step =
    [1, 2, 5, 10, 15, 20, 30, 60, 90, 120, 180, 240, 360, 720, 1440].find(
      value => value >= desired,
    ) ?? 1440
  const gap = Math.max(1, span * Math.min(0.4, 40 / Math.max(1, height)))
  const ticks = [earliest]
  // Actual extremes take priority over padded bounds and rounded interior labels.
  ;[latest, minimum, maximum].forEach(tick => {
    if (ticks.every(value => Math.abs(tick - value) >= gap)) ticks.push(tick)
  })
  for (
    let tick = Math.ceil(minimum / step) * step;
    tick < maximum;
    tick += step
  ) {
    if (ticks.every(value => Math.abs(tick - value) >= gap)) ticks.push(tick)
  }
  ticks.sort((a, b) => a - b)
  return { minimum, maximum, ticks, earliest, latest }
}

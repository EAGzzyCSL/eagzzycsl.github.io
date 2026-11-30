const START_RAMP = 0.05
const BRAKE_RAMP = 0.06
const SLOPE_SPEED_INFLUENCE = 0.45
const DOWNHILL_SPEED_CAP = 1.02
const UPHILL_SLOWDOWN_SCALE = 0.8
// Preserve the accepted cruising speed when shortening the starting ramp.
const REFERENCE_CRUISE_AREA = 0.93
const CRUISE_AREA = 1 - (START_RAMP + BRAKE_RAMP) / 2

function adjustedSpeed(speed: number): number {
  return speed < 1
    ? 1 - (1 - speed) * UPHILL_SLOWDOWN_SCALE
    : Math.min(speed, DOWNHILL_SPEED_CAP)
}

/** Integrate cosine speed ramps: zero speed/acceleration at rest, smooth cruising. */
function cruiseProgress(progress: number): number {
  const t = Math.max(0, Math.min(1, progress))
  const area = CRUISE_AREA
  if (t < START_RAMP) {
    return (
      (t / 2 -
        (START_RAMP * Math.sin((Math.PI * t) / START_RAMP)) / (2 * Math.PI)) /
      area
    )
  }
  if (t > 1 - BRAKE_RAMP) {
    const remaining = 1 - t
    return (
      1 -
      (remaining / 2 -
        (BRAKE_RAMP * Math.sin((Math.PI * remaining) / BRAKE_RAMP)) /
          (2 * Math.PI)) /
        area
    )
  }
  return (t - START_RAMP / 2) / area
}

/** Precompute travel time, interpolating slope speeds to avoid daily speed jumps. */
export function createDrivingMotion(
  distances: number[],
  angles: number[],
): ((progress: number) => number) & { durationScale: number } {
  const points = [{ distance: 0, time: 0 }]
  let elapsed = 0
  let originalElapsed = 0
  distances.slice(1).forEach((end, index) => {
    const start = distances[index]
    const length = end - start
    // Keep the original profile as the time reference; only ease the uphill penalty.
    const leftSpeed =
      1 + SLOPE_SPEED_INFLUENCE * Math.sin((angles[index] * Math.PI) / 180)
    const rightSpeed =
      1 + SLOPE_SPEED_INFLUENCE * Math.sin((angles[index + 1] * Math.PI) / 180)
    for (let step = 1; step <= 8; step += 1) {
      const fraction = (step - 0.5) / 8
      const originalSpeed = leftSpeed + (rightSpeed - leftSpeed) * fraction
      // Interpolate capped endpoint speeds to keep slope transitions continuous.
      const cappedSpeed =
        adjustedSpeed(leftSpeed) +
        (adjustedSpeed(rightSpeed) - adjustedSpeed(leftSpeed)) * fraction
      originalElapsed += length / 8 / originalSpeed
      elapsed += length / 8 / cappedSpeed
      points.push({ distance: start + (length * step) / 8, time: elapsed })
    }
  })
  const totalDistance = distances[distances.length - 1] ?? 0
  const distanceAt = (progress: number): number => {
    if (progress <= 0) return 0
    if (progress >= 1) return totalDistance
    const targetTime = cruiseProgress(progress) * elapsed
    let low = 0
    let high = points.length - 1
    while (high - low > 1) {
      const middle = Math.floor((low + high) / 2)
      if (points[middle].time < targetTime) low = middle
      else high = middle
    }
    const left = points[low]
    const right = points[high]
    const fraction =
      right.time > left.time
        ? (targetTime - left.time) / (right.time - left.time)
        : 0
    return left.distance + (right.distance - left.distance) * fraction
  }
  // Account for both slope timing and ramp area without raising downhill cruise speed.
  return Object.assign(distanceAt, {
    durationScale:
      originalElapsed > 0
        ? ((elapsed / originalElapsed) * REFERENCE_CRUISE_AREA) / CRUISE_AREA
        : 1,
  })
}

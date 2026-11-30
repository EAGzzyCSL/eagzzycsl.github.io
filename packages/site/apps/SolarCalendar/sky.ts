export function stripedSkyStops(
  sunset: number,
  top: number,
  bottom: number,
): { y: number; color: string }[] {
  const fade = Math.max(18, Math.min(34, (bottom - top) * 0.075))
  const horizon = Math.max(top + fade, Math.min(bottom - fade, sunset))
  return [
    { y: top, color: '#fffefa' },
    {
      y: Math.min(top + (horizon - top) * 0.32, horizon - fade),
      color: '#fff9e5',
    },
    { y: horizon - fade, color: '#fff0b5' },
    { y: horizon, color: '#f5cfb5' },
    { y: horizon + fade, color: '#a9c5f4' },
    {
      y: Math.max(horizon + (bottom - horizon) * 0.58, horizon + fade),
      color: '#4965a1',
    },
    { y: bottom, color: '#172544' },
  ]
}

function rgb(color: string): number[] {
  return [1, 3, 5].map(start => parseInt(color.slice(start, start + 2), 16))
}
function luminance(channels: number[]): number {
  return channels.reduce((sum, channel, index) => {
    const value = channel / 255
    const linear =
      value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
    return sum + linear * [0.2126, 0.7152, 0.0722][index]
  }, 0)
}
function layerColor(
  stops: { at: number; color: string }[],
  position: number,
): number[] {
  const end = stops.findIndex(stop => stop.at > position)
  const right = stops[end < 0 ? stops.length - 1 : end]
  const left = stops[Math.max(0, end < 0 ? stops.length - 1 : end - 1)]
  const weight =
    right.at === left.at
      ? 0
      : Math.max(0, Math.min(1, (position - left.at) / (right.at - left.at)))
  const a = rgb(left.color)
  const b = rgb(right.color)
  return a.map((value, index) => value + (b[index] - value) * weight)
}

/** Choose text contrast from the same gradient stops as the sky background. */
export function timeLabelColor(
  sunset: number,
  y: number,
  height: number,
): string {
  const position = Math.max(0, Math.min(1, y / Math.max(1, height)))
  const background = luminance(
    layerColor(
      stripedSkyStops(sunset, 0, height).map(stop => ({
        at: stop.y / Math.max(1, height),
        color: stop.color,
      })),
      position,
    ),
  )
  const dark = '#384355'
  const light = '#fff8e9'
  const contrast = (color: string): number => {
    const foreground = luminance(rgb(color))
    return (
      (Math.max(background, foreground) + 0.05) /
      (Math.min(background, foreground) + 0.05)
    )
  }
  return contrast(dark) >= contrast(light) ? dark : light
}

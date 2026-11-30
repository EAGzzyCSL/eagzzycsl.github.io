import React from 'react'

import { SkySample, pixelSkySamples } from './layout'
import { stripedSkyStops } from './sky'

// Width of each background strip in CSS pixels; smaller values render more strips.
const SKY_STRIP_WIDTH_PX = 2

/** Fine SVG strips preserve the original palette without stretching with the viewport. */
const StripedSky = ({
  samples,
  top,
  bottom,
  width,
}: {
  samples: SkySample[]
  top: number
  bottom: number
  width: number
}): React.JSX.Element => {
  const pixels = pixelSkySamples(samples, width, SKY_STRIP_WIDTH_PX)
  const strips = pixels.slice(0, -1).flatMap((sample, index) => {
    const next = pixels[index + 1]
    if (sample.y === null || next.y === null) return []
    return [
      {
        x: sample.x,
        right: next.x,
        horizon: (sample.y + next.y) / 2,
        glowHeight: Math.max(0, Math.min(sample.y, next.y) - top - 40),
        gradient: `striped-sky-${index}`,
      },
    ]
  })
  return (
    <g>
      <defs>
        {strips.map(strip => (
          <linearGradient
            key={strip.gradient}
            id={strip.gradient}
            gradientUnits='userSpaceOnUse'
            x1='0'
            x2='0'
            y1={top}
            y2={bottom}
          >
            {stripedSkyStops(strip.horizon, top, bottom).map(stop => (
              <stop
                key={stop.color}
                offset={(stop.y - top) / (bottom - top)}
                stopColor={stop.color}
              />
            ))}
          </linearGradient>
        ))}
        <clipPath id='striped-glow-region'>
          {strips.map(strip => (
            <rect
              key={strip.gradient}
              x={strip.x}
              y={top}
              width={strip.right - strip.x + 0.7}
              height={strip.glowHeight}
            />
          ))}
        </clipPath>
      </defs>
      {strips.map(strip => (
        <path
          key={strip.gradient}
          d={`M${strip.x},${top} H${strip.right} V${bottom} H${strip.x} Z`}
          fill={`url(#${strip.gradient})`}
          stroke={`url(#${strip.gradient})`}
          strokeWidth='.7'
        />
      ))}
      <ellipse
        cx={width * 0.46}
        cy={top}
        rx={Math.min(360, width * 0.4)}
        ry='220'
        fill='url(#daylight-sun-glow)'
        clipPath='url(#striped-glow-region)'
      />
    </g>
  )
}

export default StripedSky

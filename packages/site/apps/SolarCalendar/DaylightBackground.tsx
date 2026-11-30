import React from 'react'

import { SkySample } from './layout'
import ShootingStar from './ShootingStar'
import StripedSky from './StripedSky'

/** Sunset-relative sky background with daytime and nighttime decorations. */
const DaylightBackground = React.memo(
  ({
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
    const edgeSamples = (
      left: SkySample,
      right: SkySample,
      from: number,
      to: number,
    ): SkySample[] => {
      if (left.y === null || right.y === null) return []
      const slope = (right.y - left.y) / (right.x - left.x)
      return Array.from({ length: Math.ceil((to - from) / 2) }, (_, index) => {
        const x = from + index * 2
        return { x, y: (left.y ?? 0) + (x - left.x) * slope, date: `edge-${x}` }
      })
    }
    const first = samples[0]
    const last = samples[samples.length - 1]
    const extended =
      samples.length < 2
        ? samples
        : [
            ...edgeSamples(first, samples[1], -200, first.x),
            ...samples,
            ...edgeSamples(
              samples[samples.length - 2],
              last,
              last.x + 2,
              width + 200,
            ),
          ]
    const moonScale = width < 640 ? 0.8 : 1
    const moon = [0.78, 0.3, 0.9, 0.5]
      .map(fraction => {
        const x = width * fraction
        const nearby = extended.filter(
          sample => Math.abs(sample.x - x) < 58 * moonScale,
        )
        if (!nearby.length || nearby.some(sample => sample.y === null))
          return null
        const horizon = Math.max(
          ...nearby.flatMap(sample => (sample.y === null ? [] : [sample.y])),
        )
        const room = bottom - 145 - horizon
        return room > 155 ? { x, y: horizon + room * 0.5 } : null
      })
      .find(candidate => candidate !== null)
    // Stable decorative stars: only below the sunset, away from axis controls.
    const noise = (seed: number): number => {
      const value = Math.sin(seed * 127.1 + 311.7) * 43758.5453
      return value - Math.floor(value)
    }
    const stars = Array.from(
      { length: Math.floor((width * (bottom - top)) / 6200) },
      (_, index) => {
        const x = 120 + noise(index + 1) * Math.max(0, width - 150)
        const y = top + noise(index + 401) * (bottom - top - 165)
        const sample = extended.find(
          (item, sampleIndex) =>
            item.x <= x && extended[sampleIndex + 1]?.x > x,
        )
        if (sample?.y == null || y < sample.y + 65) return null
        if (
          moon &&
          Math.abs(x - moon.x) < 62 * moonScale &&
          Math.abs(y - moon.y) < 62 * moonScale
        )
          return null
        const size = 1 + noise(index + 801) * 1.2
        const opacity = 0.35 + noise(index + 1201) * 0.45
        return { x, y, size, opacity, sparkle: index % 9 === 0 }
      },
    )
    const sunScale = width < 640 ? 0.65 : 1
    return (
      <g aria-hidden='true' pointerEvents='none'>
        <defs>
          <radialGradient id='daylight-sun-glow'>
            <stop offset='0%' stopColor='#fff' stopOpacity='.9' />
            <stop offset='45%' stopColor='#fffef7' stopOpacity='.5' />
            <stop offset='100%' stopColor='#fffef7' stopOpacity='0' />
          </radialGradient>
        </defs>
        <StripedSky
          samples={extended}
          top={top}
          bottom={bottom}
          width={width}
        />
        <g
          transform={`translate(${width * 0.46}, ${top - 26 * sunScale}) scale(${sunScale})`}
        >
          {[-55, -28, 0, 28, 55].map(angle => (
            <path
              key={angle}
              d='M-5 48 L0 59 L5 48 Z'
              transform={`rotate(${angle})`}
              fill='#f2bd57'
            />
          ))}
          <circle r='41' fill='#ffda79' />
        </g>
        {moon && (
          <g transform={`translate(${moon.x}, ${moon.y}) scale(${moonScale})`}>
            <path
              d='M12 -30 C43 -12 38 28 9 34 C-7 37 -25 28 -30 13 C-10 26 7 19 12 10 Q14 7 10 5 Q4 3 9 0 Q13 -2 12 -8 C12 -17 13 -23 12 -30 Z'
              fill='#e9eef7'
            />
            <path
              d='M18 -6 C19 0 26 1 29 -5'
              fill='none'
              stroke='#697893'
              strokeWidth='2'
              strokeLinecap='round'
            />
            <ellipse cx='27' cy='8' rx='4' ry='3' fill='#cbd7e9' />
            <path
              d='M14 13 Q18 17 22 12'
              fill='none'
              stroke='#697893'
              strokeWidth='1.6'
              strokeLinecap='round'
            />
            <path
              d='M9 -21 Q3 -29 -6 -26 Q-1 -43 13 -39 Q25 -34 30 -14 Z'
              fill='#98a4d1'
            />
            <path
              d='M9 -21 Q19 -21 30 -14'
              fill='none'
              stroke='#f5f5fb'
              strokeWidth='6'
              strokeLinecap='round'
            />
            <circle cx='-6' cy='-26' r='3.5' fill='#f5f5fb' />
            <g
              transform='translate(-7 0)'
              fill='none'
              stroke='#e9eef7'
              strokeWidth='2'
              strokeLinecap='round'
              strokeLinejoin='round'
            >
              <path d='M-7 -11 H0 L-7 -4 H0' />
              <path d='M-23 -27 H-13 L-23 -17 H-13' opacity='.85' />
              <path d='M-42 -45 H-29 L-42 -32 H-29' opacity='.65' />
            </g>
          </g>
        )}
        <defs>
          <linearGradient id='daylight-cloud' x1='0' y1='0' x2='0' y2='1'>
            <stop offset='0%' stopColor='#ffffff' />
            <stop offset='72%' stopColor='#fffdf6' />
            <stop offset='100%' stopColor='#f5e6cb' />
          </linearGradient>
        </defs>
        {[
          { x: width * 0.2, y: 84, scale: 1 },
          { x: width * 0.86, y: 139, scale: 0.78 },
        ].map(cloud => {
          const scale = Math.max(0.5, Math.min(1.2, width / 850)) * cloud.scale
          // Only show clouds where their full silhouette fits above the sunset.
          const underCloud = extended.filter(
            sample => Math.abs(sample.x - cloud.x) < 65 * scale,
          )
          if (
            !underCloud.length ||
            underCloud.some(
              sample =>
                sample.y === null || sample.y < cloud.y + 30 * scale + 25,
            )
          )
            return null
          return (
            <g
              key={`cloud-${cloud.x}`}
              transform={`translate(${cloud.x}, ${cloud.y}) scale(${scale})`}
            >
              <path
                d='M-44,18 C-68,18 -68,-10 -47,-13 C-43,-37 -8,-41 2,-18 C16,-29 39,-19 40,-4 C65,-5 69,25 44,26 L-40,26 Q-50,25 -44,18 Z'
                fill='#e8d6b6'
                opacity='.16'
                transform='translate(0 3)'
              />
              <path
                d='M-44,18 C-68,18 -68,-10 -47,-13 C-43,-37 -8,-41 2,-18 C16,-29 39,-19 40,-4 C65,-5 69,25 44,26 L-40,26 Q-50,25 -44,18 Z'
                fill='url(#daylight-cloud)'
                stroke='#eee0c8'
                strokeWidth='.8'
              />
            </g>
          )
        })}
        <ShootingStar
          samples={extended}
          width={width}
          bottom={bottom}
          moon={moon ? { ...moon, radius: 65 * moonScale } : undefined}
        />
        {stars.map(
          star =>
            star && (
              <g
                key={`star-${star.x}-${star.y}`}
                opacity={star.opacity}
                fill='#fff9df'
              >
                {star.sparkle ? (
                  <path
                    d={`M${star.x},${star.y - 4} q1,3 4,4 q-3,1 -4,4 q-1,-3 -4,-4 q3,-1 4,-4 Z`}
                  />
                ) : (
                  <circle cx={star.x} cy={star.y} r={star.size} />
                )}
              </g>
            ),
        )}
      </g>
    )
  },
)

DaylightBackground.displayName = 'DaylightBackground'

export default DaylightBackground

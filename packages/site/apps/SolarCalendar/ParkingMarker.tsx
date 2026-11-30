import React from 'react'

import { SkySample, sampleAngle } from './layout'

const ParkingMarker = ({
  samples,
  day,
}: {
  samples: SkySample[]
  day: number
}): React.JSX.Element | null => {
  const point = samples.at(day)
  if (point?.y == null) return null
  return (
    <g>
      <g
        transform={`translate(${point.x}, ${point.y})`}
        role='img'
        aria-label={`今天停车位置 ${point.date}`}
      >
        <title>{point.date} · 今天停车位置</title>
        <g
          transform={`rotate(${sampleAngle(samples, day)})`}
          strokeLinecap='round'
          strokeLinejoin='round'
        >
          <path
            d='M-5 1 L-3 -3 H3 L5 1 Z'
            fill='#667b8d'
            stroke='#f4f6ed'
            strokeWidth='1'
          />
          <path d='M0 -2 V-28' stroke='#fff' strokeWidth='3.5' />
          <path d='M0 -2 V-28' stroke='#52647c' strokeWidth='1.5' />
          <path
            d='M1 -28 L18 -21.5 L1 -15 Z'
            fill='#ef5350'
            stroke='#fff0e9'
            strokeWidth='1.2'
          />
        </g>
      </g>
    </g>
  )
}
export default ParkingMarker

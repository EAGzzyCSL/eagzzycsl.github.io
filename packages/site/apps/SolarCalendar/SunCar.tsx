import React from 'react'

const WHEEL_RADIUS = 5
const CAR_SCALE = 1.15

// Keep the body palette together so color trials do not change the drawing.
const CAR_COLORS = {
  body: '#ff9800',
  hood: '#ffb52e',
  side: '#ed7800',
  outline: '#a95519',
  cockpit: '#384958',
  glass: '#c3eaf0',
  tire: '#303d4b',
  hub: '#d9e4ea',
  sun: '#ffe577',
  rays: '#f5bd38',
}

/** Near-side tires touch y=0; shallow perspective keeps the route readable. */
const SunCar = (): React.JSX.Element => (
  <g
    aria-hidden='true'
    transform={`scale(${CAR_SCALE})`}
    strokeLinejoin='round'
    strokeLinecap='round'
  >
    <ellipse cx='29' cy='-10' rx='3.4' ry='4.5' fill={CAR_COLORS.tire} />
    {/* Rounded rear deck surrounds a recessed open cabin. */}
    <path
      d='M-30 -12 Q-30 -19 -20 -22 Q-11 -24 0 -20 L14 -16 L-8 -10 Z'
      fill={CAR_COLORS.body}
      stroke={CAR_COLORS.outline}
      strokeWidth='1.1'
    />
    <path
      d='M-23 -17 Q-16 -24 -7 -21 L9 -17 L2 -12 L-17 -11 Z'
      fill={CAR_COLORS.cockpit}
    />
    <path
      d='M-17 -17 L-18 -24 Q-17 -27 -14 -26 Q-11 -25 -11 -17 Z'
      fill='#657786'
    />
    {/* The door masks the driver's lower half instead of balancing a sun on top. */}
    <g transform='translate(-6 -19.5)'>
      <path
        d='M-0.60 -11.20 Q0.00 -12.00 0.60 -11.20 L2.12 -9.17 Q2.72 -8.37 3.67 -8.66 L6.10 -9.41 Q7.05 -9.71 7.07 -8.71 L7.10 -6.17 Q7.12 -5.17 8.06 -4.85 L10.47 -4.03 Q11.41 -3.71 10.84 -2.89 L9.37 -0.82 Q8.80 0.00 9.37 0.82 L10.84 2.89 Q11.41 3.71 10.47 4.03 L8.06 4.85 Q7.12 5.17 7.10 6.17 L7.07 8.71 Q7.05 9.71 6.10 9.41 L3.67 8.66 Q2.72 8.37 2.12 9.17 L0.60 11.20 Q0.00 12.00 -0.60 11.20 L-2.12 9.17 Q-2.72 8.37 -3.67 8.66 L-6.10 9.41 Q-7.05 9.71 -7.07 8.71 L-7.10 6.17 Q-7.12 5.17 -8.06 4.85 L-10.47 4.03 Q-11.41 3.71 -10.84 2.89 L-9.37 0.82 Q-8.80 0.00 -9.37 -0.82 L-10.84 -2.89 Q-11.41 -3.71 -10.47 -4.03 L-8.06 -4.85 Q-7.12 -5.17 -7.10 -6.17 L-7.07 -8.71 Q-7.05 -9.71 -6.10 -9.41 L-3.67 -8.66 Q-2.72 -8.37 -2.12 -9.17 Z'
        fill={CAR_COLORS.rays}
      />
      <circle r='8' fill={CAR_COLORS.sun} stroke='#dda33b' strokeWidth='1' />
      {/* Slightly crooked oversized glasses and a shallow symmetric smile: a child playing it cool. */}
      <g transform='rotate(-5 0 -1.5)'>
        <g fill='#40567e' stroke='#40567e' strokeWidth='.8'>
          <rect x='-7' y='-4.5' width='6.2' height='5.8' rx='2.6' />
          <rect x='.8' y='-4.5' width='6.2' height='5.8' rx='2.6' />
          <path
            d='M-8 -2.8 L-6.8 -2.4 M-.8 -2.2 Q0 -2.8 .8 -2.2 M6.8 -2.4 L8 -2.8'
            fill='none'
          />
        </g>
        <path
          d='M-5.3 -2.7 L-4 -3.1 M2.5 -2.7 L3.8 -3.1'
          fill='none'
          stroke='#a4cee8'
          strokeWidth='1'
        />
      </g>
      <path
        d='M-1.8 3.2 Q0 4.4 1.8 3.2'
        fill='none'
        stroke='#a86b43'
        strokeWidth='1.1'
      />
    </g>
    <ellipse
      cx='4'
      cy='-17'
      rx='2.8'
      ry='3.4'
      transform='rotate(-25 4 -17)'
      fill='none'
      stroke={CAR_COLORS.cockpit}
      strokeWidth='1.5'
    />
    <path
      d='M-1 -17 Q1 -14 3 -17'
      fill='none'
      stroke={CAR_COLORS.sun}
      strokeWidth='2.4'
    />
    {/* One broad pane, leaning back toward the driver; no tiny reflections. */}
    <path
      d='M4 -14 Q3 -14 2.6 -15 L-0.3 -22.4 Q-0.9 -24 0.8 -24.1 Q6 -24.6 11.8 -24.1 Q13 -24 13.6 -22.8 L17.3 -15.6 Q18.1 -14 16.4 -14 Z'
      fill={CAR_COLORS.glass}
      fillOpacity='.85'
      stroke='#607d89'
      strokeWidth='1.3'
    />
    {/* Continuous low silhouette with round fenders and a tapering nose. */}
    <path
      d='M-30 -14 Q-24 -18 -17 -15 Q-9 -12 1 -14 Q8 -17 15 -16 Q28 -16 35 -10 Q38 -5 31 -3 Q11 0 -26 -3 Q-31 -5 -30 -14 Z'
      fill={CAR_COLORS.body}
      stroke={CAR_COLORS.outline}
      strokeWidth='1.2'
    />
    <path
      d='M2 -14 L16 -18 Q27 -18 34 -11 Q29 -8 25 -7 Q19 -14 2 -14 Z'
      fill={CAR_COLORS.hood}
    />
    <path
      d='M-29 -8 Q-10 -4 10 -6 Q19 -7 25 -7 L35 -10 Q38 -5 31 -3 Q10 0 -26 -3 Q-30 -4 -29 -8 Z'
      fill={CAR_COLORS.side}
    />
    {/* Two simple lights are enough to describe the front plane. */}
    <ellipse
      cx='24'
      cy='-10'
      rx='3.3'
      ry='1.8'
      transform='rotate(-25 24 -10)'
      fill='#fff5d3'
    />
    <ellipse
      cx='32'
      cy='-12'
      rx='2.2'
      ry='1.3'
      transform='rotate(-25 32 -12)'
      fill='#fff5d3'
    />
    {[-17, 17].map(x => (
      <g key={x} transform={`translate(${x} -${WHEEL_RADIUS})`}>
        <path
          d='M-6 0 A6 6 0 0 1 6 0'
          fill='none'
          stroke={CAR_COLORS.outline}
          strokeWidth='1.2'
        />
        <circle r={WHEEL_RADIUS} fill={CAR_COLORS.tire} />
        <circle r='2.7' fill={CAR_COLORS.hub} />
      </g>
    ))}
  </g>
)

export default SunCar

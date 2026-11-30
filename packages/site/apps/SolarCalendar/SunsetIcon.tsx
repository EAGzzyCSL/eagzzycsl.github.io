import React from 'react'

const SunsetIcon = (): React.JSX.Element => (
  <g transform='scale(0.75)'>
    <defs>
      <linearGradient id='sunset-marker' x1='0' y1='0' x2='0' y2='1'>
        <stop offset='0%' stopColor='#ffce62' />
        <stop offset='100%' stopColor='#ee7655' />
      </linearGradient>
    </defs>
    <path
      d='M0 -23 V-27 M-16 -17 L-19 -20 M16 -17 L19 -20'
      fill='none'
      stroke='#e4a24e'
      strokeWidth='2'
      strokeLinecap='round'
    />
    <path
      d='M-11 1 A12 12 0 1 1 11 1 Z'
      fill='url(#sunset-marker)'
      stroke='#d7794e'
      strokeWidth='1.5'
      strokeLinejoin='round'
    />
    <path
      d='M-27 13 L-11 -5 Q-9 -7 -7 -5 L3 5 L12 -4 Q14 -6 16 -3 L29 13 Z'
      fill='#899e91'
      stroke='#6e887b'
      strokeWidth='1.5'
      strokeLinejoin='round'
    />
    <path
      d='M-27 13 L-11 1 Q-9 -1 -7 1 L5 13 L16 5 Q18 4 20 6 L29 13 Z'
      fill='#607d72'
    />
  </g>
)

export default SunsetIcon

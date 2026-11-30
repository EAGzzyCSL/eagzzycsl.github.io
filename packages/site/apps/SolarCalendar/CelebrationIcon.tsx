import React from 'react'

const CelebrationIcon = ({
  kind,
}: {
  kind: 'newYear' | 'yearEnd'
}): React.JSX.Element => (
  <svg
    width='24'
    height='24'
    viewBox='-12 -12 24 24'
    aria-hidden='true'
    style={{ flexShrink: 0, overflow: 'visible' }}
  >
    {kind === 'newYear' ? (
      <g
        transform='translate(0 1.5)'
        strokeLinecap='round'
        strokeLinejoin='round'
      >
        <path
          d='M-9 9 L-5 -3 L3 4 Z'
          fill='#ffc366'
          stroke='#b88045'
          strokeWidth='.8'
        />
        <path d='M-7 3 L-3 6 M-5 -1 L0 3' stroke='#ef7690' strokeWidth='1.8' />
        <path
          d='M-2 -4 Q-5 -10 -1 -10 M3 0 Q9 2 9 -2'
          fill='none'
          stroke='#9a7ddd'
          strokeWidth='1.5'
        />
        <path d='M2 -5 L5 -8 M7 -5 L9 -4' stroke='#ef7690' strokeWidth='1.8' />
        <circle cx='5' cy='-11' r='1.2' fill='#ffc366' />
      </g>
    ) : (
      <g
        transform='translate(0 1)'
        fill='none'
        strokeLinecap='round'
        strokeWidth='1.4'
      >
        <path
          d='M-2 -4 L-5 -9 M3 -3 L8 -7 M4 2 L9 5 M-2 4 L-5 9'
          stroke='#f16b99'
          strokeWidth='1.8'
        />
        <path
          d='M1 -5 L2 -11 M5 -1 L11 -2 M1 5 L2 10 M-5 0 L-10 -1'
          stroke='#f0bb3f'
          strokeWidth='1.6'
        />
        <path
          d='M-4 -3 L-8 -6 M3 4 L6 8 M-4 3 L-9 6'
          stroke='#ad7ce6'
          strokeWidth='1.6'
        />
        <circle cx='-7' cy='-12' r='1' fill='#f16b99' />
        <circle cx='11' cy='-8' r='1.1' fill='#ad7ce6' />
        <circle cx='-11' cy='9' r='1' fill='#f0bb3f' />
        <path
          d='M0 -3 L1 -1 L3 0 L1 1 L0 3 L-1 1 L-3 0 L-1 -1 Z'
          fill='#fff4eb'
          stroke='#f0bb3f'
          strokeWidth='.6'
        />
      </g>
    )}
  </svg>
)

export default CelebrationIcon

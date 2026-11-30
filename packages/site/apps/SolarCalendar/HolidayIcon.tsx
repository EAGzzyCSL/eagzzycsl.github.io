import React from 'react'

import CelebrationIcon from './CelebrationIcon'
import { HolidayKind } from './data/holidays'

const HolidayIcon = ({ kind }: { kind: HolidayKind }): React.JSX.Element => {
  if (kind === 'newYear' || kind === 'yearEnd')
    return <CelebrationIcon kind={kind} />
  const drawings: Record<
    Exclude<HolidayKind, 'newYear' | 'yearEnd'>,
    React.JSX.Element
  > = {
    valentine: (
      <>
        <path
          d='M16 27 C12 23 3 17 3 10 C3 3 12 2 16 9 C20 2 29 3 29 10 C29 17 20 23 16 27'
          fill='#f05d89'
        />
        <path d='M7 10 Q8 6 12 7' stroke='#ffdfdc' fill='none' />
      </>
    ),
    spring: (
      <>
        <path d='M16 2 V7 M16 23 V29 M13 29 H19' stroke='#eab33b' />
        <ellipse cx='16' cy='15' rx='13' ry='8' fill='#ef6158' />
        <ellipse cx='16' cy='15' rx='6' ry='8' fill='none' stroke='#ffd06a' />
        <path d='M11 7 H21 M11 23 H21' stroke='#eab33b' strokeWidth='3' />
      </>
    ),
    lantern: (
      <>
        <path d='M16 1 V5 M16 26 V31' stroke='#e9ac38' />
        <path d='M16 4 L27 12 L24 24 L8 24 L5 12 Z' fill='#ffc875' />
        <path d='M5 12 H27 M11 12 L13 24 M21 12 L19 24' stroke='#df668d' />
        <path d='M12 26 H20' stroke='#df668d' strokeWidth='3' />
        <circle cx='16' cy='16' r='3' fill='#fff4cd' />
      </>
    ),
    qingming: (
      <>
        <path d='M16 2 L27 12 L16 23 L5 12 Z' fill='#62c8a0' />
        <path d='M16 2 V23 M5 12 H27' stroke='#eff3d8' />
        <path
          d='M16 23 Q8 28 17 29 Q23 31 21 32'
          stroke='#62c8a0'
          fill='none'
        />
      </>
    ),
    easter: (
      <>
        <path
          d='M16 3 C8 3 3 17 5 23 C7 32 26 32 28 23 C30 17 24 3 16 3'
          fill='#b886e9'
        />
        <path
          d='M6 17 L11 14 L16 18 L21 14 L27 17 M6 24 Q16 20 27 24'
          stroke='#fff1c9'
          fill='none'
          strokeWidth='2.5'
        />
        <circle cx='15' cy='9' r='2' fill='#f174a4' />
      </>
    ),
    labour: (
      <>
        <g transform='rotate(38 16 17)'>
          <path
            d='M12 3 Q11 2 10 4 Q7 9 10 12 Q11 14 13.5 14.5 V28 Q13.5 31 16 31 Q18.5 31 18.5 28 V14.5 Q21 14 22 12 Q25 9 22 4 Q21 2 20 3 V8 L16 10 L12 8 Z'
            fill='#65bfe8'
          />
          <path d='M15 17 V26' stroke='#b9e8f8' strokeWidth='1.5' />
        </g>
        <g transform='rotate(-38 16 17)'>
          <rect x='13' y='9' width='6' height='22' rx='3' fill='#ffa648' />
          <rect x='7' y='4' width='18' height='8' rx='2.5' fill='#9e91d9' />
          <path d='M10 6.5 H21' stroke='#d9cdf5' strokeWidth='1.5' />
        </g>
      </>
    ),
    children: (
      <>
        <path
          d='M9 19 Q4 27 14 31 M23 16 Q29 25 17 31'
          fill='none'
          stroke='#d7c7b8'
        />
        <ellipse cx='9' cy='11' rx='7' ry='9' fill='#f4779d' />
        <ellipse cx='23' cy='9' rx='7' ry='8' fill='#65bfe8' />
        <path d='M6 7 L7 5 M20 5 L21 4' stroke='#fff6e9' />
        <path d='M8 20 H11 M22 17 H25' stroke='#d7c7b8' />
      </>
    ),
    dragonBoat: (
      <>
        <path
          d='M16 3 Q19 3 21 7 L29 25 Q30 28 25 29 H6 Q2 28 4 24 L12 7 Q14 3 16 3'
          fill='#9acb62'
        />
        <path d='M5 25 L24 13 L28 24 L13 29 Z' fill='#47a374' />
        <path d='M11 9 L23 28 M5 23 L25 17' stroke='#efe2ad' />
        <path
          d='M18 19 Q12 14 11 19 Q12 23 18 19 Q24 16 23 20 Q21 23 18 19'
          stroke='#f4e5b8'
          fill='none'
        />
      </>
    ),
    qixi: (
      <>
        <path
          d='M9 3 L12 9 L18 10 L13 15 L14 22 L9 18 L3 22 L4 15 L0 10 L6 9 Z'
          fill='#ffd264'
        />
        <path
          d='M24 12 L26 17 L31 18 L27 22 L28 28 L24 25 L19 28 L20 22 L16 18 L22 17 Z'
          fill='#b099ed'
        />
        <path d='M11 27 Q16 31 22 30' fill='none' stroke='#f1dcc4' />
      </>
    ),
    midAutumn: (
      <>
        <path
          d='M10 4 Q16 0 22 4 Q29 4 29 11 Q34 16 29 22 Q29 29 22 29 Q16 34 10 29 Q3 29 3 22 Q-2 16 3 11 Q3 4 10 4'
          fill='#efb55e'
          transform='translate(2 1) scale(.88)'
        />
        <circle cx='16' cy='16' r='10' fill='none' stroke='#f5d6a4' />
        <path
          d='M12 10 H20 V23 M12 10 V23 M12 15 H20 M12 19 H20'
          stroke='#a36735'
          fill='none'
        />
      </>
    ),
    national: (
      <>
        {[0, 1, 2].map(layer => (
          <g key={layer} transform={`translate(${layer * 4} ${layer * 6})`}>
            <path d='M18 2 V20' stroke='#c59251' strokeWidth='1.6' />
            <path
              d='M18 4 Q15 2 11.5 4 Q8.5 6 5 4 V13 Q8.5 15 11.5 13 Q15 11 18 13 Z'
              fill={['#d94f59', '#ed6265', '#ff7770'][layer]}
            />
          </g>
        ))}
      </>
    ),
    halloween: (
      <>
        <path
          d='M16 8 Q14 2 20 2'
          fill='none'
          stroke='#58a865'
          strokeWidth='3'
        />
        <ellipse cx='16' cy='20' rx='14' ry='11' fill='#ffa648' />
        <ellipse cx='16' cy='20' rx='7' ry='11' fill='none' stroke='#d78032' />
        <path
          d='M8 15 L12 19 H6 Z M24 15 L26 19 H20 Z M9 23 Q16 29 23 23'
          fill='#77503e'
          stroke='#77503e'
        />
      </>
    ),
    christmas: (
      <>
        <rect x='5' y='12' width='23' height='18' rx='2' fill='#61bb92' />
        <rect x='3' y='9' width='27' height='6' rx='2' fill='#91d1aa' />
        <path d='M16 10 V30' stroke='#ed7388' strokeWidth='4' />
        <path
          d='M16 9 C3 8 6 -2 12 3 Z M16 9 C29 8 27 -2 21 3 Z'
          fill='none'
          stroke='#ed7388'
          strokeWidth='2.5'
        />
      </>
    ),
  }
  return (
    <svg
      width='28'
      height='28'
      viewBox='0 0 32 34'
      aria-hidden='true'
      fill='none'
      strokeWidth='1.4'
      strokeLinecap='round'
      strokeLinejoin='round'
    >
      {drawings[kind]}
    </svg>
  )
}

export default HolidayIcon

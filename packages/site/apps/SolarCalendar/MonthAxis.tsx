import React from 'react'

import styles from './MonthAxis.module.scss'
import { DAY } from './solar'

const MonthAxis = ({
  year,
  day,
  today,
  left,
  right,
  width,
  height,
}: {
  year: number
  day: number
  today: string
  left: number
  right: number
  width: number
  height: number
}): React.JSX.Element => {
  const start = Date.UTC(year, 0, 1)
  const end = Date.UTC(year + 1, 3, 1)
  const count = (end - start) / DAY
  const x = (index: number, length: number): number =>
    left + (index / length) * (right - left)
  const yearStartX = left
  const yearEndX = x((Date.UTC(year + 1, 0, 1) - start) / DAY, count)
  return (
    <g>
      <rect
        x={left}
        y={height - 82}
        width={yearEndX - left}
        height='36'
        fill='#ffffff'
        fillOpacity='.1'
        rx='4'
      />
      <rect
        x={yearStartX}
        y={height - 82}
        width={yearEndX - yearStartX}
        height='36'
        fill='url(#solar-month-band)'
      />
      {Array.from({ length: 15 }, (_, month) => {
        const monthStart = x(
          (Math.max(start, Date.UTC(year, month, 1)) - start) / DAY,
          count,
        )
        const monthEnd = x(
          (Math.min(end, Date.UTC(year, month + 1, 1)) - start) / DAY,
          count,
        )
        return (
          <g key={month}>
            {month > 0 && month < 12 && (
              <line
                x1={monthStart}
                x2={monthStart}
                y1={height - 82}
                y2={height - 46}
                stroke='#fff'
                strokeOpacity={monthEnd <= x(day, count) ? 0.3 : 1}
                strokeWidth='1'
              />
            )}
            <text
              textAnchor='middle'
              className={month >= 12 ? styles.contextMonth : undefined}
              style={
                month < 12
                  ? {
                      fill: monthEnd <= x(day, count) ? '#e0d7c3' : '#455675',
                    }
                  : undefined
              }
              x={(monthStart + monthEnd) / 2}
              y={height - 60}
            >
              {(month % 12) + 1}
              {width >= 850 ? '月' : ''}
            </text>
          </g>
        )
      })}
      <path
        transform={`translate(${x(day, count)}, ${height - 91})`}
        d='M-3.2 0 H3.2 Q4.2 0 3.5 1 L0.7 4.5 Q0 5.3 -0.7 4.5 L-3.5 1 Q-4.2 0 -3.2 0 Z'
        fill='#e9eef7'
        aria-label={`今天 ${today}`}
      >
        <title>今天 {today}</title>
      </path>
      <text
        x={(yearStartX + yearEndX) / 2}
        y={height - 26}
        textAnchor='middle'
        className={styles.currentYear}
      >
        {year}
      </text>
      <text
        x={(yearEndX + right) / 2}
        y={height - 26}
        textAnchor='middle'
        className={styles.contextYear}
      >
        {year + 1}
      </text>
    </g>
  )
}
export default MonthAxis

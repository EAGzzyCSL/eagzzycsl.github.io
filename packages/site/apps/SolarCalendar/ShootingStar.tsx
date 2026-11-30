import React, { useEffect, useMemo, useState } from 'react'

import { SkySample } from './layout'
import { MeteorFlight, meteorFlights } from './meteor'
import styles from './ShootingStar.module.scss'

const FLIGHT_DURATION_MS = 1600
const MIN_INTERVAL_MS = 2 * 60 * 1000
const MAX_INTERVAL_MS = 5 * 60 * 1000

const ShootingStar = ({
  samples,
  width,
  bottom,
  moon,
}: {
  samples: SkySample[]
  width: number
  bottom: number
  moon?: { x: number; y: number; radius: number }
}): React.JSX.Element | null => {
  const [flight, setFlight] = useState<MeteorFlight | null>(null)
  const paths = useMemo(
    () => meteorFlights(samples, width, bottom, moon),
    [samples, width, bottom, moon],
  )
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined
    let finish: ReturnType<typeof setTimeout> | undefined
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const schedule = (): void => {
      if (document.hidden || reducedMotion.matches || !paths.length) return
      timer = setTimeout(
        () => {
          setFlight(paths[Math.floor(Math.random() * paths.length)])
          finish = setTimeout(() => {
            setFlight(null)
          }, FLIGHT_DURATION_MS)
          schedule()
        },
        MIN_INTERVAL_MS + Math.random() * (MAX_INTERVAL_MS - MIN_INTERVAL_MS),
      )
    }
    const restart = (): void => {
      clearTimeout(timer)
      clearTimeout(finish)
      setFlight(null)
      schedule()
    }
    restart()
    document.addEventListener('visibilitychange', restart)
    reducedMotion.addEventListener('change', restart)
    return () => {
      clearTimeout(timer)
      clearTimeout(finish)
      document.removeEventListener('visibilitychange', restart)
      reducedMotion.removeEventListener('change', restart)
    }
  }, [paths])
  if (!flight) return null
  return (
    <g
      transform={`translate(${flight.x}, ${flight.y})`}
      aria-hidden='true'
      pointerEvents='none'
    >
      <defs>
        <linearGradient id='meteor-tail' x1='0' y1='0' x2='1' y2='1'>
          <stop offset='0' stopColor='#e9eef7' stopOpacity='0' />
          <stop offset='1' stopColor='#fffefa' stopOpacity='.85' />
        </linearGradient>
      </defs>
      <g
        className={styles.shootingStar}
        style={{ animationDuration: `${FLIGHT_DURATION_MS}ms` }}
      >
        <path d='M-48 -22 L0 -1.5 Q3 0 0 1.5 Z' fill='url(#meteor-tail)' />
        <circle r='1.8' fill='#fffefa' />
      </g>
    </g>
  )
}

export default ShootingStar

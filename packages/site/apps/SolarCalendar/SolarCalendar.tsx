import React, { useEffect, useMemo, useRef, useState } from 'react'

import { GetStaticPropsResult } from 'next'
import dynamic from 'next/dynamic'

import { useMyRouter } from '@/router'
import AppPage from '@/shell/AppPage'
import SimpleAppBar from '@/shell/SimpleAppBar'
import { Button, Typography } from '@/ui/material'

import { sunsetAxis } from './axis'
import DaylightBackground from './DaylightBackground'
import HolidayOrnaments from './HolidayOrnaments'
import { sunsetY, curvePath, summaryCenter, extrapolatedSunset } from './layout'
import LocationSelect from './LocationSelect'
import MonthAxis from './MonthAxis'
import ParkingMarker from './ParkingMarker'
import { timeLabelColor } from './sky'
import {
  cities,
  DAY,
  Place,
  standardOffset,
  sunsetSeries,
  minuteLabel,
} from './solar'
import styles from './SolarCalendar.module.scss'
import SunsetIcon from './SunsetIcon'
import SunsetJourney from './SunsetJourney'
import theme from './theme'
import { HolidayPassage } from './useHolidayPassage'
import { useLocalClock } from './useLocalClock'

const DateDebug = dynamic(() => import('./DateDebug'), { ssr: false })

const SolarCalendar = (): React.JSX.Element => {
  const router = useMyRouter()
  const debug = router.getQuery<{ debug?: string | string[] }>().debug === '1'
  const [place, setPlace] = useState<Place>(cities[0])
  const { date: realDate, time: currentTime } = useLocalClock(place.timeZone)
  const [debugDate, setDebugDate] = useState('')
  const today = debug && debugDate ? debugDate : realDate
  const [replay, setReplay] = useState(0)
  const [status, setStatus] = useState('')
  const holidayPassage = useRef<HolidayPassage>(null)
  const container = useRef<HTMLElement>(null)
  const [chartSize, setChartSize] = useState<{
    width: number
    height: number
  } | null>(null)
  const chartWidth = chartSize?.width ?? 0
  const chartHeight = chartSize?.height ?? 0
  const ready = Boolean(today && chartSize)
  const LEFT = chartWidth < 600 ? 100 : 110
  const RIGHT = chartWidth - 24
  const chartTop = chartWidth < 640 ? 220 : 175
  const chartBottom = chartHeight - 150
  const x = (index: number, length: number): number =>
    LEFT + (index / length) * (RIGHT - LEFT)

  useEffect(() => {
    const element = container.current
    if (!element) return undefined
    const measure = (width: number, height: number): void => {
      if (width <= 0 || height <= 0) return
      setChartSize(previous =>
        previous?.width === width && previous.height === height
          ? previous
          : { width, height },
      )
    }
    // Measure the always-mounted container before rendering size-dependent content.
    const bounds = element.getBoundingClientRect()
    measure(bounds.width, bounds.height)
    const observer = new ResizeObserver(entries => {
      measure(entries[0].contentRect.width, entries[0].contentRect.height)
    })
    observer.observe(element)
    return () => {
      observer.disconnect()
    }
  }, [])

  // Anchor the range to the current year in the observation location.
  const year = Number(today.slice(0, 4)) || new Date().getFullYear()
  const start = Date.UTC(year, 0, 1)
  const end = Date.UTC(year + 1, 3, 1)
  const count = (end - start) / DAY
  const offset = useMemo(
    () => (ready ? standardOffset(place.timeZone, year) : 0),
    [ready, place.timeZone, year],
  )
  const points = useMemo(
    () => (ready ? sunsetSeries(start, count, place, offset) : []),
    [start, count, ready, place, offset],
  )
  const day = today
    ? Math.round((Date.parse(`${today}T00:00:00Z`) - start) / DAY)
    : 0
  const finalDay = (Date.UTC(year, 11, 31) - start) / DAY
  const yearBoundary = `${((finalDay + 1) / count) * 100}%`
  const progressBefore = `${Math.max(0, (day - 10) / count) * 100}%`
  const progressAfter = `${Math.min(finalDay / count, (day + 10) / count) * 100}%`
  const point = points.at(day)
  // The annual data and axis do not change when the clock advances a minute.
  const { minimum, maximum, ticks, earliest, latest } = useMemo(
    () =>
      sunsetAxis(
        points.flatMap(item => (item.minutes === null ? [] : [item.minutes])),
        chartBottom - chartTop,
      ),
    [points, chartBottom, chartTop],
  )
  const dateLabel = useMemo(() => {
    if (!today) return ''
    const instant = Date.parse(`${today}T12:00:00Z`)
    const date = new Intl.DateTimeFormat('zh-CN', {
      timeZone: 'UTC',
      month: 'long',
      day: 'numeric',
    }).format(instant)
    const weekday = new Intl.DateTimeFormat('zh-CN', {
      timeZone: 'UTC',
      weekday: 'long',
    }).format(instant)
    return `${date} · ${weekday}`
  }, [today])
  const y = (minutes: number): number =>
    sunsetY(minutes, minimum, maximum, chartTop, chartBottom)
  const daylightSamples = useMemo(
    () =>
      points.map((item, index) => ({
        x: LEFT + (index / count) * (RIGHT - LEFT),
        y:
          item.minutes === null
            ? null
            : sunsetY(item.minutes, minimum, maximum, chartTop, chartBottom),
        date: item.date,
      })),
    [points, LEFT, RIGHT, count, minimum, maximum, chartBottom, chartTop],
  )
  const labelCenterX = LEFT - 30 - (chartWidth < 640 ? 13 : 17)
  const labelSunsetY = extrapolatedSunset(
    daylightSamples,
    labelCenterX,
    chartHeight,
  )
  const axisSunsetY = extrapolatedSunset(
    daylightSamples,
    LEFT - 13,
    chartHeight,
  )
  const labelStyle = (minutes: number): React.CSSProperties => {
    const fill = timeLabelColor(labelSunsetY, y(minutes), chartHeight)
    return {
      fill,
      textShadow:
        fill === '#384355'
          ? '0 0 3px rgba(255,255,255,.5)'
          : '0 1px 3px rgba(23,37,68,.45)',
    }
  }
  const path = useMemo(() => curvePath(daylightSamples), [daylightSamples])
  const currentYearPath = useMemo(
    () => curvePath(daylightSamples, 0, finalDay),
    [daylightSamples, finalDay],
  )
  const remainingPath = useMemo(
    () => curvePath(daylightSamples, day, finalDay),
    [daylightSamples, day, finalDay],
  )
  const summaryTop = chartWidth < 640 ? 100 : 110
  const summaryX = useMemo(
    () =>
      summaryCenter(
        daylightSamples,
        LEFT,
        RIGHT,
        chartWidth < 640 ? 120 : 180,
        summaryTop,
      ),
    [daylightSamples, LEFT, RIGHT, chartWidth, summaryTop],
  )
  let sunsetLabel = '—'
  if (point?.minutes != null) sunsetLabel = minuteLabel(point.minutes)
  else if (point?.kind === 'polarDay') sunsetLabel = '极昼'
  else if (point?.kind === 'polarNight') sunsetLabel = '极夜'
  const tickTitle = (minutes: number): string => {
    if (minutes === earliest) return '此范围内最早日落时间'
    if (minutes === latest) return '此范围内最晚日落时间'
    return '日落时间'
  }

  return (
    <AppPage title='日光年历' theme={theme}>
      <section ref={container} className={styles.solarCalendar}>
        <SimpleAppBar title='日光年历' inverse>
          <div className={styles.controls}>
            <LocationSelect
              place={place}
              onChange={setPlace}
              onStatus={setStatus}
            />
          </div>
        </SimpleAppBar>
        {debug && ready && (
          <Button
            size='small'
            variant='text'
            onClick={() => {
              setReplay(value => value + 1)
            }}
            disabled={
              day < 1 ||
              daylightSamples
                .slice(0, day + 1)
                .some(sample => sample.y === null)
            }
            sx={{
              position: 'absolute',
              top: 72,
              right: 20,
              zIndex: 3,
              backgroundColor: 'rgba(255,255,255,.6)',
            }}
          >
            重播动画
          </Button>
        )}
        {debug && ready && (
          <DateDebug
            realDate={realDate}
            value={debugDate}
            onChange={setDebugDate}
          />
        )}
        <div className={styles.content}>
          {status && (
            <Typography
              variant='caption'
              className={styles.status}
              role='status'
            >
              {status}
            </Typography>
          )}
          {ready && (
            <>
              <div
                className={styles.summary}
                style={{
                  left: summaryX,
                  top: summaryTop,
                }}
              >
                <Typography
                  variant={chartWidth < 640 ? 'h2' : 'h1'}
                  component='time'
                  dateTime={`${realDate}T${currentTime}`}
                  aria-label={`${place.name}当前时间 ${currentTime}`}
                  sx={{ fontVariantNumeric: 'tabular-nums' }}
                >
                  {currentTime}
                </Typography>
                <div className={styles.summaryDetails}>
                  <Typography
                    variant={chartWidth < 640 ? 'h6' : 'h4'}
                    component='div'
                  >
                    {dateLabel}
                  </Typography>
                  <Typography variant='body2' component='span'>
                    {place.name} · 预计日落 {sunsetLabel}
                  </Typography>
                </div>
              </div>
              <div className={styles.chartStage}>
                <svg
                  className={styles.chart}
                  style={{
                    fontSize: theme.typography.caption.fontSize,
                    fontWeight: theme.typography.fontWeightRegular,
                    letterSpacing: theme.typography.caption.letterSpacing,
                  }}
                  viewBox={`0 0 ${chartWidth} ${chartHeight}`}
                  role='group'
                  aria-label={`${year} 年 1 月至 ${year + 1} 年 3 月日落时间曲线，当前${today}`}
                >
                  <defs>
                    <linearGradient
                      id='solar-time-band'
                      x1='0'
                      y1='0'
                      x2='0'
                      y2='1'
                    >
                      {[0, 0.25, 0.5, 0.75, 1].map(position => (
                        <stop
                          key={position}
                          offset={`${position * 100}%`}
                          stopColor={
                            timeLabelColor(
                              axisSunsetY,
                              chartTop + position * (chartBottom - chartTop),
                              chartHeight,
                            ) === '#384355'
                              ? '#9aaac0'
                              : '#ece5d7'
                          }
                        />
                      ))}
                    </linearGradient>
                    <linearGradient
                      id='solar-journey'
                      gradientUnits='userSpaceOnUse'
                      x1={LEFT}
                      x2={RIGHT}
                      y1='0'
                      y2='0'
                    >
                      <stop offset='0%' stopColor='#bdafa0' stopOpacity='.45' />
                      <stop
                        offset={progressBefore}
                        stopColor='#bdafa0'
                        stopOpacity='.45'
                      />
                      <stop offset={progressAfter} stopColor='#a5b6db' />
                      <stop offset={yearBoundary} stopColor='#a5b6db' />
                      <stop
                        offset={yearBoundary}
                        stopColor='#e4e0df'
                        stopOpacity='.3'
                      />
                      <stop
                        offset='100%'
                        stopColor='#e4e0df'
                        stopOpacity='.3'
                      />
                    </linearGradient>
                    <linearGradient
                      id='solar-month-band'
                      gradientUnits='userSpaceOnUse'
                      x1={LEFT}
                      x2={RIGHT}
                      y1='0'
                      y2='0'
                    >
                      <stop offset='0%' stopColor='#fff5df' stopOpacity='.22' />
                      <stop
                        offset={progressBefore}
                        stopColor='#fff5df'
                        stopOpacity='.22'
                      />
                      <stop offset={progressAfter} stopColor='#e4eaf7' />
                      <stop offset='100%' stopColor='#e4eaf7' />
                    </linearGradient>
                  </defs>
                  <DaylightBackground
                    samples={daylightSamples}
                    top={0}
                    bottom={chartHeight}
                    width={chartWidth}
                  />
                  <rect
                    x={LEFT - 18}
                    y={chartTop}
                    width='10'
                    height={Math.max(0, chartBottom - chartTop)}
                    rx='5'
                    fill='url(#solar-time-band)'
                    opacity='.45'
                    aria-hidden='true'
                    pointerEvents='none'
                  />
                  {ticks.map(minutes => (
                    <g key={minutes}>
                      <text
                        x={LEFT - 30}
                        y={y(minutes) + 4}
                        textAnchor='end'
                        className={styles.timeLabel}
                        style={labelStyle(minutes)}
                      >
                        <title>{tickTitle(minutes)}</title>
                        {minuteLabel(minutes)}
                      </text>
                    </g>
                  ))}
                  <MonthAxis
                    year={year}
                    day={day}
                    today={today}
                    left={LEFT}
                    right={RIGHT}
                    width={chartWidth}
                    height={chartHeight}
                  />
                  <g
                    fill='none'
                    stroke='#fff8e9'
                    strokeLinecap='round'
                    strokeLinejoin='round'
                    pointerEvents='none'
                    aria-hidden='true'
                  >
                    <path
                      d={currentYearPath}
                      strokeWidth='3.4'
                      strokeOpacity='.2'
                    />
                    <path
                      d={remainingPath}
                      strokeWidth='4.6'
                      strokeOpacity='.16'
                    />
                  </g>
                  <path
                    d={path}
                    fill='none'
                    stroke='url(#solar-journey)'
                    strokeWidth='1'
                  />
                  <path
                    d={currentYearPath}
                    fill='none'
                    stroke='url(#solar-journey)'
                    strokeWidth='2'
                    strokeLinecap='round'
                    strokeLinejoin='round'
                  />
                  <path
                    d={remainingPath}
                    fill='none'
                    stroke='url(#solar-journey)'
                    strokeWidth='3.2'
                    strokeLinecap='round'
                    strokeLinejoin='round'
                  />
                  {point?.minutes != null && (
                    <ParkingMarker samples={daylightSamples} day={day} />
                  )}
                  <g
                    transform={
                      point?.minutes == null
                        ? `translate(${x(day, count)}, ${chartBottom + 25})`
                        : undefined
                    }
                    role='img'
                    aria-label={`今天 ${today}，日落 ${sunsetLabel}`}
                  >
                    {point?.minutes == null && (
                      <text
                        x='0'
                        y='-32'
                        textAnchor='middle'
                        className={styles.chartLabel}
                      >
                        {sunsetLabel}
                      </text>
                    )}
                    {point?.minutes != null ? (
                      <SunsetJourney
                        samples={daylightSamples}
                        day={day}
                        replay={replay}
                        passage={holidayPassage}
                      />
                    ) : (
                      <SunsetIcon />
                    )}
                  </g>
                  {point?.minutes != null && (
                    <g aria-label={`今日日落时间 ${sunsetLabel}`}>
                      <circle
                        cx={LEFT - 13}
                        cy={y(point.minutes)}
                        r='5'
                        fill='#eab0a1'
                        stroke='#fff'
                        strokeWidth='2'
                      />
                    </g>
                  )}
                </svg>
                <HolidayOrnaments
                  passage={holidayPassage}
                  samples={daylightSamples}
                  height={chartHeight}
                />
              </div>
            </>
          )}
        </div>
      </section>
    </AppPage>
  )
}

export default SolarCalendar
export const getStaticProps = (): GetStaticPropsResult<unknown> => ({
  props: {},
})

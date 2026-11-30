// NOAA / Meeus solar geometry, evaluated at the event time.
// https://gml.noaa.gov/grad/solcalc/calcdetails.html
const RAD = Math.PI / 180
export const DAY = 86400000
const sin = (degrees: number): number => Math.sin(degrees * RAD)
const cos = (degrees: number): number => Math.cos(degrees * RAD)

export interface Place {
  name: string
  latitude: number
  longitude: number
  timeZone: string
}

export const cities: Place[] = [
  {
    name: '上海',
    latitude: 31.2304,
    longitude: 121.4737,
    timeZone: 'Asia/Shanghai',
  },
  {
    name: '北京',
    latitude: 39.9042,
    longitude: 116.4074,
    timeZone: 'Asia/Shanghai',
  },
  {
    name: '广州',
    latitude: 23.1291,
    longitude: 113.2644,
    timeZone: 'Asia/Shanghai',
  },
  {
    name: '成都',
    latitude: 30.5728,
    longitude: 104.0668,
    timeZone: 'Asia/Shanghai',
  },
  {
    name: '新加坡',
    latitude: 1.3521,
    longitude: 103.8198,
    timeZone: 'Asia/Singapore',
  },
  {
    name: '东京',
    latitude: 35.6762,
    longitude: 139.6503,
    timeZone: 'Asia/Tokyo',
  },
  {
    name: '伦敦',
    latitude: 51.5074,
    longitude: -0.1278,
    timeZone: 'Europe/London',
  },
  {
    name: '纽约',
    latitude: 40.7128,
    longitude: -74.006,
    timeZone: 'America/New_York',
  },
  {
    name: '悉尼',
    latitude: -33.8688,
    longitude: 151.2093,
    timeZone: 'Australia/Sydney',
  },
]

export function solarPosition(timestamp: number): {
  declination: number
  equation: number
} {
  const t = (timestamp / DAY + 2440587.5 - 2451545) / 36525
  const longitude = (280.46646 + t * (36000.76983 + 0.0003032 * t)) % 360
  const anomaly = 357.52911 + t * (35999.05029 - 0.0001537 * t)
  const eccentricity = 0.016708634 - t * (0.000042037 + 0.0000001267 * t)
  const center =
    sin(anomaly) * (1.914602 - t * (0.004817 + 0.000014 * t)) +
    sin(2 * anomaly) * (0.019993 - 0.000101 * t) +
    sin(3 * anomaly) * 0.000289
  const omega = 125.04 - 1934.136 * t
  const apparent = longitude + center - 0.00569 - 0.00478 * sin(omega)
  const obliquity =
    23 +
    (26 + (21.448 - t * (46.815 + t * (0.00059 - t * 0.001813))) / 60) / 60 +
    0.00256 * cos(omega)
  const y = Math.tan((obliquity * RAD) / 2) ** 2
  const equation =
    (4 / RAD) *
    (y * sin(2 * longitude) -
      2 * eccentricity * sin(anomaly) +
      4 * eccentricity * y * sin(anomaly) * cos(2 * longitude) -
      0.5 * y * y * sin(4 * longitude) -
      1.25 * eccentricity ** 2 * sin(2 * anomaly))
  return {
    declination: Math.asin(sin(obliquity) * sin(apparent)) / RAD,
    equation,
  }
}

export type Sunset =
  { kind: 'sunset'; timestamp: number } | { kind: 'polarDay' | 'polarNight' }

export function sunset(
  date: string,
  place: Place,
  offset = standardOffset(place.timeZone, Number(date.slice(0, 4))),
): Sunset {
  // Civil time zones may cross the geographic date line (e.g. Samoa).
  // Anchor solar noon to the requested local date before finding sunset.
  const noonDayShift = Math.floor((720 - place.longitude * 4 + offset) / 1440)
  const midnight = Date.parse(`${date}T00:00:00Z`) - noonDayShift * DAY
  let minutes = 1080 - place.longitude * 4
  for (let iteration = 0; iteration < 4; iteration += 1) {
    const { declination, equation } = solarPosition(midnight + minutes * 60000)
    const hourCos =
      (cos(90.833) - sin(place.latitude) * sin(declination)) /
      (cos(place.latitude) * cos(declination))
    if (hourCos > 1) return { kind: 'polarNight' }
    if (hourCos < -1) return { kind: 'polarDay' }
    minutes =
      720 - 4 * place.longitude - equation + (4 * Math.acos(hourCos)) / RAD
  }
  return { kind: 'sunset', timestamp: midnight + minutes * 60000 }
}

// Fixed standard offsets for the built-in cities. Never use the current
// seasonal offset, which would shift the entire graph when DST starts.
const standardOffsets: Record<string, number> = {
  'Asia/Shanghai': 480,
  'Asia/Singapore': 480,
  'Asia/Tokyo': 540,
  'Europe/London': 0,
  'America/New_York': -300,
  'Australia/Sydney': 600,
}

export function standardOffset(timeZone: string, year: number): number {
  if (timeZone in standardOffsets) return standardOffsets[timeZone]
  // Geolocation supplies a device zone, not standard-time metadata. Use the
  // lowest monthly UTC offset of the focus year, fixed across the whole plot.
  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  })
  return Math.min(
    ...Array.from({ length: 12 }, (_, month) => {
      const instant = Date.UTC(year, month, 15, 12)
      const parts = formatter.formatToParts(instant)
      const value = (key: string): number =>
        Number(parts.find(part => part.type === key)?.value)
      const local = Date.UTC(
        value('year'),
        value('month') - 1,
        value('day'),
        value('hour'),
        value('minute'),
      )
      return (local - instant) / 60000
    }),
  )
}

export function minuteLabel(minutes: number): string {
  const rounded = Math.round(minutes)
  const normalized = ((rounded % 1440) + 1440) % 1440
  let prefix = ''
  if (rounded >= 1440) prefix = '次日 '
  else if (rounded < 0) prefix = '前日 '
  return `${prefix}${String(Math.floor(normalized / 60)).padStart(2, '0')}:${String(normalized % 60).padStart(2, '0')}`
}

export interface SunsetPoint {
  date: string
  minutes: number | null
  kind: Sunset['kind']
}

export function sunsetSeries(
  start: number,
  count: number,
  place: Place,
  offset: number,
): SunsetPoint[] {
  return Array.from({ length: count }, (_, index) => {
    const midnight = start + index * DAY
    const date = new Date(midnight).toISOString().slice(0, 10)
    const result = sunset(date, place, offset)
    return {
      date,
      minutes:
        result.kind === 'sunset'
          ? (result.timestamp - midnight) / 60000 + offset
          : null,
      kind: result.kind,
    }
  })
}

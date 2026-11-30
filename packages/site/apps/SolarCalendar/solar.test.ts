import { describe, expect, it } from 'vitest'

import { createClockReader } from './clock'
import {
  cities,
  solarPosition,
  sunset,
  minuteLabel,
  standardOffset,
  sunsetSeries,
  DAY,
} from './solar'

function required<T>(value: T | null | undefined): T {
  if (value == null) throw new Error('Expected test fixture value')
  return value
}

describe('太阳年历计算', () => {
  it('分至日的直射纬度落在赤道或回归线附近', () => {
    expect(
      solarPosition(Date.parse('2026-03-20T15:00:00Z')).declination,
    ).toBeCloseTo(0, 1)
    expect(
      solarPosition(Date.parse('2026-06-21T09:00:00Z')).declination,
    ).toBeCloseTo(23.44, 1)
    expect(
      solarPosition(Date.parse('2026-09-23T00:00:00Z')).declination,
    ).toBeCloseTo(0, 1)
    expect(
      solarPosition(Date.parse('2026-12-21T21:00:00Z')).declination,
    ).toBeCloseTo(-23.44, 1)
  })

  it('上海夏至和冬至日落处于合理的五分钟窗口', () => {
    const cases = [
      ['2026-06-21', 19 * 60 + 1],
      ['2026-12-21', 16 * 60 + 55],
    ] as const
    cases.forEach(([date, expected]) => {
      const [point] = sunsetSeries(
        Date.parse(`${date}T00:00:00Z`),
        1,
        cities[0],
        480,
      )
      const label = minuteLabel(required(point.minutes))
      const [hours, minutes] = label.split(':').map(Number)
      expect(Math.abs(hours * 60 + minutes - expected)).toBeLessThan(5)
    })
  })

  it('高纬度的极昼和极夜不产生无效时间', () => {
    const tromso = {
      name: 'Tromsø',
      latitude: 69.6492,
      longitude: 18.9553,
      timeZone: 'Europe/Oslo',
    }
    expect(sunset('2026-06-21', tromso).kind).toBe('polarDay')
    expect(sunset('2026-12-21', tromso).kind).toBe('polarNight')
  })

  it('日期按地点时区确定，包括闰日及日期变更线', () => {
    const instant = Date.parse('2024-02-29T23:30:00Z')
    expect(createClockReader('Asia/Shanghai')(instant).date).toBe('2024-03-01')
    expect(createClockReader('America/New_York')(instant).date).toBe(
      '2024-02-29',
    )
    const fiji = {
      name: 'Fiji',
      latitude: -18.14,
      longitude: 178.44,
      timeZone: 'Pacific/Fiji',
    }
    const result = sunset('2026-01-01', fiji)
    expect(result.kind).toBe('sunset')
    if (result.kind !== 'sunset') throw new Error('Expected a sunset in Fiji')
    expect(createClockReader(fiji.timeZone)(result.timestamp).date).toBe(
      '2026-01-01',
    )
  })
})

describe('固定标准时间的日落曲线', () => {
  it('内置城市采用固定标准偏移，定位时区也忽略季节性调钟', () => {
    expect(standardOffset('Europe/London', 2026)).toBe(0)
    expect(standardOffset('America/New_York', 2026)).toBe(-300)
    expect(standardOffset('Australia/Sydney', 2026)).toBe(600)
    expect(standardOffset('Europe/Berlin', 2026)).toBe(60)
    expect(standardOffset('Australia/Adelaide', 2026)).toBe(570)
  })

  it.each(['伦敦', '纽约', '悉尼'])(
    '%s 全年逐日日落没有调钟引起的一小时跳变',
    name => {
      const place = required(cities.find(city => city.name === name))
      const series = sunsetSeries(
        Date.UTC(2026, 0, 1),
        365,
        place,
        standardOffset(place.timeZone, 2026),
      )
      for (let day = 1; day < series.length; day += 1) {
        expect(
          Math.abs(
            required(series[day].minutes) - required(series[day - 1].minutes),
          ),
        ).toBeLessThan(5)
      }
    },
  )

  it('伦敦夏至按标准时间显示约 20:22，悉尼夏季不额外增加一小时', () => {
    const london = required(cities.find(city => city.name === '伦敦'))
    const sydney = required(cities.find(city => city.name === '悉尼'))
    const [uk] = sunsetSeries(Date.UTC(2026, 5, 21), 1, london, 0)
    const [au] = sunsetSeries(Date.UTC(2026, 0, 1), 1, sydney, 600)
    expect(Math.abs(required(uk.minutes) - 1222)).toBeLessThan(5)
    expect(Math.abs(required(au.minutes) - 1149)).toBeLessThan(5)
  })

  it('上海年度最早日落在冬至前，最晚日落在夏至后', () => {
    const series = sunsetSeries(Date.UTC(2026, 0, 1), 365, cities[0], 480)
    const sorted = [...series].sort(
      (a, b) => required(a.minutes) - required(b.minutes),
    )
    expect(sorted[0].date).toMatch(/^2026-12-0/)
    expect(sorted[sorted.length - 1].date).toMatch(/^2026-0[67]-/)
    expect(sorted[sorted.length - 1].date > '2026-06-21').toBe(true)
  })

  it('跨年序列包含闰日，极昼极夜以空值保留缺口', () => {
    const place = {
      name: 'Tromsø',
      latitude: 69.6492,
      longitude: 18.9553,
      timeZone: 'Europe/Oslo',
    }
    const start = Date.UTC(2023, 9, 1)
    const series = sunsetSeries(
      start,
      (Date.UTC(2025, 4, 1) - start) / DAY,
      place,
      60,
    )
    expect(series.some(item => item.date === '2024-02-29')).toBe(true)
    expect(series.find(item => item.date === '2024-06-21')?.minutes).toBeNull()
    expect(series.find(item => item.date === '2024-12-21')?.kind).toBe(
      'polarNight',
    )
  })
})

describe('跨日期变更线的标准时间', () => {
  it('萨摩亚负经度、正时区的日落仍属于指定日期', () => {
    const apia = {
      name: 'Apia',
      latitude: -13.83,
      longitude: -171.75,
      timeZone: 'Pacific/Apia',
    }
    const result = sunset('2026-01-01', apia)
    expect(result.kind).toBe('sunset')
    if (result.kind !== 'sunset') throw new Error('Expected a sunset in Apia')
    expect(createClockReader(apia.timeZone)(result.timestamp).date).toBe(
      '2026-01-01',
    )
    const [point] = sunsetSeries(Date.UTC(2026, 0, 1), 1, apia, 780)
    expect(point.minutes).toBeGreaterThan(18 * 60)
    expect(point.minutes).toBeLessThan(21 * 60)
  })
})

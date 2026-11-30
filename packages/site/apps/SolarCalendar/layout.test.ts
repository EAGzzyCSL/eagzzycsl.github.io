import { describe, expect, it } from 'vitest'

import {
  pixelSkySamples,
  curvePath,
  summaryCenter,
  SkySample,
  extrapolatedSunset,
} from './layout'
import { cities, sunsetSeries, standardOffset } from './solar'

const samples = (values: (number | null)[]): SkySample[] =>
  values.map((y, x) => ({ x, y, date: String(x) }))

describe('曲线与信息区布局', () => {
  it('首次加载及极地缺口时，轴背景取色使用安全回退', () => {
    expect(extrapolatedSunset([], 30, 850)).toBe(850)
    expect(extrapolatedSunset(samples([null, 100]), 30, 850)).toBe(850)
    expect(extrapolatedSunset(samples([100, 110]), -1, 850)).toBe(90)
  })
  it('极昼极夜缺口不连接，剩余曲线保留原始横坐标', () => {
    const points = samples([100, 110, null, 130, 140])
    expect(curvePath(points)).toBe('M0,100 L1,110 M3,130 L4,140')
    expect(curvePath(points, 3, 4)).toBe('M3,130 L4,140')
    expect(curvePath([])).toBe('')
  })
  it('没有可用留白时回退到中心，避免贴住时间轴', () => {
    expect(summaryCenter(samples([null, null]), 100, 900, 180, 110)).toBe(500)
  })
  it('同一页面宽度下，上海选中部白天区域，悉尼选右侧区域', () => {
    const positions = ['上海', '悉尼'].map(name => {
      const place = cities.find(city => city.name === name)
      if (!place) throw new Error('Missing fixture city')
      const series = sunsetSeries(
        Date.UTC(2026, 0, 1),
        455,
        place,
        standardOffset(place.timeZone, 2026),
      )
      const minutes = series.flatMap(point =>
        point.minutes === null ? [] : [point.minutes],
      )
      const min = Math.min(...minutes)
      const max = Math.max(...minutes)
      const points = series.map((point, index) => ({
        date: point.date,
        x: 110 + (index / 455) * 914,
        y:
          point.minutes === null
            ? null
            : 175 + ((point.minutes - min) / (max - min)) * 528,
      }))
      return summaryCenter(points, 110, 1024, 180, 110)
    })
    expect(positions[0]).toBeGreaterThan(350)
    expect(positions[0]).toBeLessThan(600)
    expect(positions[1]).toBeGreaterThan(750)
    expect(positions[1]).toBeLessThanOrEqual(844)
  })
})

describe('逐像素背景插值', () => {
  it.each([0, -1, Infinity, NaN])('无效的竖条宽度 %s 不生成样本', width => {
    expect(pixelSkySamples(samples([100, 110]), 1, width)).toEqual([])
  })
  it('按两像素细分日间距，保留线性插值和不足两像素的尾段', () => {
    const points = pixelSkySamples(
      [
        { x: 0, y: 100, date: 'a' },
        { x: 10, y: 200, date: 'b' },
      ],
      9.5,
      2,
    )
    expect(points).toHaveLength(6)
    expect(points[2].y).toBe(140)
    expect(points.at(-1)?.x).toBe(9.5)
    expect(points.at(-1)?.y).toBe(195)
    expect(
      points.every(
        (point, index) => !index || point.x - points[index - 1].x <= 2,
      ),
    ).toBe(true)
  })
  it('不对无日落区间插值', () => {
    expect(
      pixelSkySamples(
        [
          { x: 0, y: 100, date: 'a' },
          { x: 10, y: null, date: 'b' },
        ],
        10,
      ).every(point => point.y === null),
    ).toBe(true)
    expect(pixelSkySamples([], 10)).toEqual([])
  })
})

import { describe, expect, it } from 'vitest'

import { SkySample } from './layout'
import { meteorFlights } from './meteor'

const samples: SkySample[] = Array.from({ length: 101 }, (_, index) => ({
  x: index * 10,
  y: 300,
  date: String(index),
}))

describe('流星留白', () => {
  it('完整轨迹留在夜空内，与轴和月份带保持距离', () => {
    const flights = meteorFlights(samples, 1000, 850)
    expect(flights.length).toBeGreaterThan(0)
    expect(
      flights.every(
        flight =>
          flight.x - 50 >= 120 &&
          flight.x + 130 < 976 &&
          flight.y - 24 > 300 &&
          flight.y + 60 <= 730,
      ),
    ).toBe(true)
  })
  it('空间不足或极地缺口时不生成流星', () => {
    expect(
      meteorFlights(
        samples.map(sample => ({ ...sample, y: 700 })),
        1000,
        850,
      ),
    ).toEqual([])
    expect(
      meteorFlights(
        samples.map(sample => ({ ...sample, y: null })),
        1000,
        850,
      ),
    ).toEqual([])
    expect(meteorFlights([], 1000, 850)).toEqual([])
  })
  it('避开月亮和睡觉装饰的范围', () => {
    const moon = { x: 500, y: 420, radius: 65 }
    const flights = meteorFlights(samples, 1000, 850, moon)
    expect(
      flights.every(flight => flight.x + 130 <= 435 || flight.x - 50 >= 565),
    ).toBe(true)
  })
})

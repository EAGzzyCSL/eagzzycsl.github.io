import { describe, expect, it } from 'vitest'

import { sunsetAxis } from './axis'

describe('日落时间纵轴', () => {
  it('保留实际极值，中间刻度采用整分钟间隔', () => {
    const axis = sunsetAxis([1011.3, 1060, 1142.1], 500)
    expect(axis.minimum).toBe(1011.3)
    expect(axis.maximum).toBe(1142.1)
    expect(axis.ticks[0]).toBe(axis.minimum)
    expect(axis.ticks.at(-1)).toBe(axis.maximum)
    expect(axis.ticks.slice(1, -1).every(tick => tick % 20 === 0)).toBe(true)
  })
  it('窄小绘图区减少刻度，避免端点标签拥挤', () => {
    const small = sunsetAxis([1011.3, 1142.1], 160)
    const large = sunsetAxis([1011.3, 1142.1], 600)
    expect(small.ticks.length).toBeLessThan(large.ticks.length)
    expect(
      small.ticks.every(tick => tick >= small.minimum && tick <= small.maximum),
    ).toBe(true)
  })
  it('变化不足两小时就对称留白，实际极值仍单独保留', () => {
    const axis = sunsetAxis([1100, 1130], 500)
    expect(axis.minimum).toBe(1055)
    expect(axis.maximum).toBe(1175)
    expect(axis.earliest).toBe(1100)
    expect(axis.latest).toBe(1130)
    expect(axis.ticks).toContain(1100)
    expect(axis.ticks).toContain(1130)
  })
  it('跨度接近两小时或极小时，边界和极值标签不会重叠', () => {
    ;[
      [1000, 1119],
      [1080, 1081],
    ].forEach(values => {
      const axis = sunsetAxis(values, 500)
      expect(axis.ticks).toContain(values[0])
      expect(
        axis.ticks
          .slice(1)
          .every((tick, index) => tick - axis.ticks[index] >= 9.6),
      ).toBe(true)
    })
  })
  it('无日落不生成刻度，时间恒定时也提供两小时展示范围', () => {
    expect(sunsetAxis([], 300).ticks).toEqual([])
    const axis = sunsetAxis([1081, 1081], 300)
    expect(axis.minimum).toBe(1021)
    expect(axis.maximum).toBe(1141)
    expect(axis.earliest).toBe(1081)
    expect(axis.latest).toBe(1081)
    expect(axis.ticks.filter(tick => tick === 1081)).toHaveLength(1)
  })
})

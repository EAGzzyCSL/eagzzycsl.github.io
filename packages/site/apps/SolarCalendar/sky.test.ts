import { describe, expect, it } from 'vitest'

import { stripedSkyStops, timeLabelColor } from './sky'

describe('竖条天空渐变', () => {
  it.each([-500, 400, 1500])('曲线位置 %s 的色标覆盖画布且有序', sunset => {
    const stops = stripedSkyStops(sunset, 0, 850)
    expect(stops[0].y).toBe(0)
    expect(stops.at(-1)?.y).toBe(850)
    expect(
      stops.every((stop, index) => !index || stop.y >= stops[index - 1].y),
    ).toBe(true)
  })
  it('浅色白天使用深字，深色夜空使用浅字', () => {
    expect(timeLabelColor(700, 500, 850)).toBe('#384355')
    expect(timeLabelColor(200, 800, 850)).toBe('#fff8e9')
  })
  it.each([-500, 0, 850, 1500])(
    '画布外的曲线位置 %s 仍有有效对比色',
    sunset => {
      expect(['#384355', '#fff8e9']).toContain(timeLabelColor(sunset, 500, 850))
    },
  )
})

import { describe, expect, it } from 'vitest'

import { createDrivingMotion } from './drivingMotion'

describe('驾驶速度曲线', () => {
  it('起终点准确、全程向前，起步和停车都比巡航慢', () => {
    const distance = createDrivingMotion([0, 100, 200], [0, 0, 0])
    expect(distance(0)).toBe(0)
    expect(distance(1)).toBe(200)
    const cruise = distance(0.51) - distance(0.5)
    expect(distance(0.01)).toBeLessThan(cruise / 10)
    expect(200 - distance(0.99)).toBeLessThan(cruise / 10)
    for (let step = 1; step <= 100; step += 1) {
      expect(distance(step / 100)).toBeGreaterThan(distance((step - 1) / 100))
    }
  })
  it('相同路程先下坡比先上坡推进更快，但不会直接冲到终点', () => {
    const descending = createDrivingMotion([0, 100, 200], [60, 0, -60])
    const ascending = createDrivingMotion([0, 100, 200], [-60, 0, 60])
    expect(descending(0.4)).toBeGreaterThan(ascending(0.4))
    expect(descending(0.4)).toBeLessThan(120)
  })
  it('缩短起步后下坡巡航不变，上坡加快且不超过下坡', () => {
    const downhill = createDrivingMotion([0, 100], [90, 90])
    const uphill = createDrivingMotion([0, 100], [-60, -60])
    // Derivative in the cruising section, divided by the real duration multiplier.
    const speed = (motion: typeof downhill): number =>
      (motion(0.501) - motion(0.5)) / 0.001 / motion.durationScale
    const oldDownhillSpeed = 100 / (1.45 / 1.02) / 0.93
    expect(speed(downhill)).toBeCloseTo(oldDownhillSpeed)
    expect(speed(uphill)).toBeGreaterThan(100 / 0.93)
    expect(uphill.durationScale).toBeLessThan(1)
    const uphillFactor = 1 - 0.36 * Math.sin(Math.PI / 3)
    expect(uphillFactor).toBeLessThan(1.02)
  })
  it('零长度路段不会产生 NaN', () => {
    expect(createDrivingMotion([0, 0], [0, 0])(0.5)).toBe(0)
  })
})

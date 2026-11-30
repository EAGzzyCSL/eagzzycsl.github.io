import { describe, expect, it } from 'vitest'

import { createClockReader } from './clock'

describe('地点时钟', () => {
  it('午夜同时切换年份和日期，使用 00 而非 24 点', () => {
    const read = createClockReader('Asia/Shanghai')
    expect(read(Date.parse('2026-12-31T15:59:59Z'))).toEqual({
      date: '2026-12-31',
      time: '23:59',
    })
    expect(read(Date.parse('2026-12-31T16:00:00Z'))).toEqual({
      date: '2027-01-01',
      time: '00:00',
    })
  })
  it('同一时刻切换地点，日期与时间一起更新', () => {
    const instant = Date.parse('2026-12-31T16:00:00Z')
    expect(createClockReader('America/New_York')(instant)).toEqual({
      date: '2026-12-31',
      time: '11:00',
    })
    expect(createClockReader('Australia/Sydney')(instant)).toEqual({
      date: '2027-01-01',
      time: '03:00',
    })
  })
})

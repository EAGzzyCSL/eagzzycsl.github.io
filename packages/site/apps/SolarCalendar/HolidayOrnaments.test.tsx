import React, { createRef } from 'react'

import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { holidays } from './data/holidays'
import HolidayOrnaments from './HolidayOrnaments'
import { HolidayPassage } from './useHolidayPassage'

afterEach(cleanup)

describe('手工维护的节日挂饰', () => {
  it('显示全部15个节日，同日的清明和复活节各自保留', () => {
    const dates = [
      ...new Set(
        holidays
          .filter(holiday => holiday.date.startsWith('2026-'))
          .map(holiday => holiday.date),
      ),
    ]
    render(
      <HolidayOrnaments
        height={850}
        samples={dates.map((date, index) => ({
          date,
          x: 100 + index * 50,
          y: 400,
        }))}
      />,
    )
    expect(screen.getAllByRole('button')).toHaveLength(15)
    expect(
      screen.getByRole('button', { name: '清明 · 2026/04/05' }),
    ).toBeTruthy()
    expect(
      screen.getByRole('button', { name: '复活节 · 2026/04/05' }),
    ).toBeTruthy()
    const qingming = screen.getByRole('button', { name: '清明 · 2026/04/05' })
    const easter = screen.getByRole('button', { name: '复活节 · 2026/04/05' })
    const left = getComputedStyle(qingming)
    const right = getComputedStyle(easter)
    expect(left.top).toBe(right.top)
    expect(parseFloat(left.left) + 32).toBeLessThan(parseFloat(right.left))
    expect(qingming.parentElement?.style.left).toBe(
      easter.parentElement?.style.left,
    )
    holidays.forEach(holiday => {
      expect(
        new Date(`${holiday.date}T00:00:00Z`).toISOString().slice(0, 10),
      ).toBe(holiday.date)
    })
  })
  it('不推算未维护的年份，也不在无日落的曲线缺口挂饰', () => {
    render(
      <HolidayOrnaments
        height={850}
        samples={[
          { date: '2029-01-01', x: 100, y: 400 },
          { date: '2026-06-01', x: 200, y: null },
        ]}
      />,
    )
    expect(screen.queryAllByRole('button')).toHaveLength(0)
  })
})

it('经过同日挂饰时同时亮起，重置和卸载取消残留动画', () => {
  const animations: {
    cancel: ReturnType<typeof vi.fn>
    addEventListener: ReturnType<typeof vi.fn>
  }[] = []
  const animate = vi.fn(() => {
    const animation = { cancel: vi.fn(), addEventListener: vi.fn() }
    animations.push(animation)
    return animation
  })
  const original = Object.getOwnPropertyDescriptor(Element.prototype, 'animate')
  Object.defineProperty(Element.prototype, 'animate', {
    configurable: true,
    value: animate,
  })
  try {
    const passage = createRef<HolidayPassage>()
    const view = render(
      <HolidayOrnaments
        passage={passage}
        height={850}
        samples={[{ date: '2026-04-05', x: 200, y: 400 }]}
      />,
    )
    passage.current?.pass('2026-04-04')
    expect(animate).not.toHaveBeenCalled()
    passage.current?.pass('2026-04-05')
    expect(animate).toHaveBeenCalledTimes(4)
    passage.current?.reset()
    expect(
      animations.every(animation => animation.cancel.mock.calls.length === 1),
    ).toBe(true)
    passage.current?.pass('2026-04-05')
    view.unmount()
    expect(
      animations.every(animation => animation.cancel.mock.calls.length === 1),
    ).toBe(true)
  } finally {
    if (original) Object.defineProperty(Element.prototype, 'animate', original)
    else Reflect.deleteProperty(Element.prototype, 'animate')
  }
})

it.each([2026, 2027, 2028])(
  '维护 %i 年完整的15个节日，日期合法且按时间排序',
  year => {
    const entries = holidays.filter(holiday =>
      holiday.date.startsWith(`${year}-`),
    )
    expect(entries).toHaveLength(15)
    expect(new Set(entries.map(entry => entry.id)).size).toBe(15)
    const dates = entries.map(entry => entry.date)
    expect(dates).toEqual([...dates].sort())
  },
)

it('2027年曲线末尾展示2028年前三个月节日，不混入四月复活节', () => {
  const dates = holidays.filter(
    holiday => holiday.date >= '2028-01-01' && holiday.date < '2028-04-01',
  )
  render(
    <HolidayOrnaments
      height={850}
      samples={dates.map((holiday, index) => ({
        date: holiday.date,
        x: 100 + index * 50,
        y: 400,
      }))}
    />,
  )
  expect(screen.getAllByRole('button')).toHaveLength(4)
  expect(screen.getByRole('button', { name: '春节 · 2028/01/26' })).toBeTruthy()
  expect(
    screen.getByRole('button', { name: '元宵节 · 2028/02/09' }),
  ).toBeTruthy()
  expect(screen.queryByRole('button', { name: /复活节/ })).toBeNull()
})

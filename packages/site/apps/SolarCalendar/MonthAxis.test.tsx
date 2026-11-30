import React from 'react'

import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, expect, it } from 'vitest'

import MonthAxis from './MonthAxis'

afterEach(cleanup)

it('进入二月第一天时，一月立即使用已过去月份的文字颜色', () => {
  const view = render(
    <svg>
      <defs>
        <linearGradient id='solar-month-band' />
      </defs>
      <MonthAxis
        year={2026}
        day={30}
        today='2026-01-31'
        left={100}
        right={1000}
        width={1100}
        height={850}
      />
    </svg>,
  )
  expect(screen.getAllByText('1月')[0].style.fill).toBe('rgb(69, 86, 117)')
  view.rerender(
    <svg>
      <MonthAxis
        year={2026}
        day={31}
        today='2026-02-01'
        left={100}
        right={1000}
        width={1100}
        height={850}
      />
    </svg>,
  )
  expect(screen.getAllByText('1月')[0].style.fill).toBe('rgb(224, 215, 195)')
  expect(screen.getAllByText('2月')[0].style.fill).toBe('rgb(69, 86, 117)')
})

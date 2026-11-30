import React from 'react'

import { act, cleanup, render } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import ShootingStar from './ShootingStar'

const samples = [
  { x: 0, y: 200, date: 'a' },
  { x: 1000, y: 200, date: 'b' },
]
let hidden = false
let reduced = false

beforeEach(() => {
  hidden = false
  reduced = false
  vi.useFakeTimers()
  vi.spyOn(Math, 'random').mockReturnValue(0)
  vi.spyOn(document, 'hidden', 'get').mockImplementation(() => hidden)
  vi.stubGlobal('matchMedia', () => ({
    get matches() {
      return reduced
    },
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }))
})
afterEach(() => {
  cleanup()
  vi.useRealTimers()
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

describe('偶发流星', () => {
  it('不在加载时出现，等待后播放，动画结束移除并清理定时器', () => {
    const view = render(
      <svg>
        <ShootingStar samples={samples} width={1000} bottom={850} />
      </svg>,
    )
    expect(view.container.querySelector('circle')).toBeNull()
    act(() => {
      vi.advanceTimersByTime(120000)
    })
    const star = view.container.querySelector('circle')
    expect(star).not.toBeNull()
    act(() => {
      vi.advanceTimersByTime(1600)
    })
    expect(view.container.querySelector('circle')).toBeNull()
    view.unmount()
    expect(vi.getTimerCount()).toBe(0)
  })
  it('后台暂停，返回时重新等待，不补播积压的流星', () => {
    const view = render(
      <svg>
        <ShootingStar samples={samples} width={1000} bottom={850} />
      </svg>,
    )
    act(() => {
      hidden = true
      document.dispatchEvent(new Event('visibilitychange'))
      vi.advanceTimersByTime(600000)
    })
    expect(view.container.querySelector('circle')).toBeNull()
    act(() => {
      hidden = false
      document.dispatchEvent(new Event('visibilitychange'))
    })
    expect(view.container.querySelector('circle')).toBeNull()
    act(() => {
      vi.advanceTimersByTime(120000)
    })
    expect(view.container.querySelector('circle')).not.toBeNull()
  })
  it('减少动态效果时不启动定时器', () => {
    reduced = true
    render(
      <svg>
        <ShootingStar samples={samples} width={1000} bottom={850} />
      </svg>,
    )
    expect(vi.getTimerCount()).toBe(0)
  })
})

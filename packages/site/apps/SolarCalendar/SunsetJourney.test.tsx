import React from 'react'

import { act, cleanup, render } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

let frame: FrameRequestCallback | undefined
let reduced = false
const samples = [
  { x: 0, y: 100, date: 'a' },
  { x: 100, y: 200, date: 'b' },
  { x: 200, y: 100, date: 'c' },
]

beforeEach(() => {
  vi.useFakeTimers()
  vi.resetModules()
  sessionStorage.clear()
  frame = undefined
  reduced = false
  vi.spyOn(document, 'hidden', 'get').mockReturnValue(false)
  vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
    frame = callback
    return 1
  })
  vi.stubGlobal('cancelAnimationFrame', () => {
    frame = undefined
  })
  vi.stubGlobal('matchMedia', () => ({
    matches: reduced,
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

const advance = (time: number): void => {
  act(() => {
    frame?.(time)
  })
}

describe('落日开场滑行', () => {
  it('按路程行进，车身随坡度转向，到今天停车', async () => {
    const { default: Journey } = await import('./SunsetJourney')
    const route = [
      { x: 0, y: 0, date: 'a' },
      { x: 100, y: 0, date: 'b' },
      { x: 100, y: 300, date: 'c' },
    ]
    const view = render(
      <svg>
        <Journey samples={route} day={2} />
      </svg>,
    )
    const marker = view.container.querySelector(
      '[data-testid="sun-car-position"]',
    )
    const car = marker?.children[0]
    expect(car?.getAttribute('transform')).toBe('rotate(0) translate(-46, 0)')
    act(() => {
      vi.advanceTimersByTime(1800)
    })
    advance(0)
    advance(125)
    expect(marker?.getAttribute('transform')).toMatch(/^translate\(100, /)
    advance(1000)
    expect(marker?.getAttribute('transform')).toBe('translate(100, 300)')
    expect(car?.getAttribute('transform')).toBe('rotate(90) translate(-46, 0)')
    expect(frame).toBeUndefined()
    view.rerender(
      <svg>
        <Journey samples={route} day={2} replay={1} />
      </svg>,
    )
    expect(marker?.getAttribute('transform')).toBe('translate(0, 0)')
    expect(car?.getAttribute('transform')).toBe('rotate(0) translate(-46, 0)')
  })
  it('沿曲线经过中间点，结束后停在今天，重新进入页面再次自动播放', async () => {
    const { default: Journey } = await import('./SunsetJourney')
    const view = render(
      <svg>
        <Journey samples={samples} day={2} />
      </svg>,
    )
    const marker = view.container.querySelector(
      '[data-testid="sun-car-position"]',
    )
    expect(marker?.getAttribute('transform')).toBe('translate(0, 100)')
    act(() => {
      vi.advanceTimersByTime(1800)
    })
    advance(0)
    advance(125)
    expect(marker?.getAttribute('transform')).not.toBe('translate(0, 100)')
    expect(marker?.getAttribute('transform')).not.toBe('translate(200, 100)')
    advance(1000)
    expect(marker?.getAttribute('transform')).toBe('translate(200, 100)')
    view.unmount()
    const again = render(
      <svg>
        <Journey samples={samples} day={2} />
      </svg>,
    )
    expect(
      again.container
        .querySelector('[data-testid="sun-car-position"]')
        ?.getAttribute('transform'),
    ).toBe('translate(0, 100)')
    act(() => {
      vi.advanceTimersByTime(1800)
    })
    expect(frame).toBeDefined()
  })
  it('减少动态效果时直接显示今天', async () => {
    reduced = true
    const { default: Journey } = await import('./SunsetJourney')
    const view = render(
      <svg>
        <Journey samples={samples} day={2} />
      </svg>,
    )
    expect(
      view.container
        .querySelector('[data-testid="sun-car-position"]')
        ?.getAttribute('transform'),
    ).toBe('translate(200, 100)')
    expect(frame).toBeUndefined()
  })
  it('切换城市或尺寸时取消旧动画并落到新曲线的今天', async () => {
    const { default: Journey } = await import('./SunsetJourney')
    const view = render(
      <svg>
        <Journey samples={samples} day={2} />
      </svg>,
    )
    act(() => {
      vi.advanceTimersByTime(1800)
    })
    advance(0)
    view.rerender(
      <svg>
        <Journey
          samples={samples.map(point => ({ ...point, y: point.y + 50 }))}
          day={2}
        />
      </svg>,
    )
    expect(
      view.container
        .querySelector('[data-testid="sun-car-position"]')
        ?.getAttribute('transform'),
    ).toBe('translate(200, 150)')
    expect(frame).toBeUndefined()
  })
  it('元旦保持裁切露头，年初短路程仍播放驶入', async () => {
    const { default: Journey } = await import('./SunsetJourney')
    const view = render(
      <svg>
        <Journey samples={samples} day={0} />
      </svg>,
    )
    const marker = view.getByTestId('sun-car-position')
    expect(marker.getAttribute('transform')).toBe('translate(0, 100)')
    expect(marker.children[0].getAttribute('transform')).toBe(
      'rotate(45) translate(-46, 0)',
    )
    expect(marker.parentElement?.getAttribute('clip-path')).toMatch(/^url\(#/)
    expect(frame).toBeUndefined()
    view.rerender(
      <svg>
        <Journey samples={[samples[0], { x: 10, y: 110, date: 'b' }]} day={1} />
      </svg>,
    )
    expect(marker.getAttribute('transform')).toBe('translate(0, 100)')
    act(() => {
      vi.advanceTimersByTime(1800)
    })
    expect(frame).toBeDefined()
    act(() => {
      vi.advanceTimersByTime(1800)
    })
    advance(0)
    advance(1000)
    expect(marker.getAttribute('transform')).toBe('translate(10, 110)')
  })
  it('启动动作占用1800毫秒等待，重播也从启动开始并清除旧计时器', async () => {
    const { default: Journey } = await import('./SunsetJourney')
    const view = render(
      <svg>
        <Journey samples={samples} day={2} />
      </svg>,
    )
    expect(frame).toBeUndefined()
    act(() => {
      vi.advanceTimersByTime(1799)
    })
    expect(frame).toBeUndefined()
    act(() => {
      vi.advanceTimersByTime(1)
    })
    expect(frame).toBeDefined()
    view.rerender(
      <svg>
        <Journey samples={samples} day={2} replay={1} />
      </svg>,
    )
    expect(frame).toBeUndefined()
    expect(view.getByTestId('car-departure').getAttribute('data-phase')).toBe(
      'startup',
    )
    expect(vi.getTimerCount()).toBe(1)
    act(() => {
      vi.advanceTimersByTime(1800)
    })
    advance(0)
    expect(view.getByTestId('car-departure').getAttribute('data-phase')).toBe(
      'launch',
    )
    advance(1000)
    expect(view.getByTestId('car-departure').hasAttribute('data-phase')).toBe(
      false,
    )
    expect(vi.getTimerCount()).toBe(0)
  })
  it('后台加载不倒计时，等待中隐藏会重新计满1800毫秒，卸载清理', async () => {
    let hidden = true
    vi.spyOn(document, 'hidden', 'get').mockImplementation(() => hidden)
    const { default: Journey } = await import('./SunsetJourney')
    const view = render(
      <svg>
        <Journey samples={samples} day={2} />
      </svg>,
    )
    act(() => {
      vi.advanceTimersByTime(1000)
    })
    expect(frame).toBeUndefined()
    act(() => {
      hidden = false
      document.dispatchEvent(new Event('visibilitychange'))
      vi.advanceTimersByTime(500)
    })
    act(() => {
      hidden = true
      document.dispatchEvent(new Event('visibilitychange'))
      vi.advanceTimersByTime(1000)
    })
    expect(frame).toBeUndefined()
    act(() => {
      hidden = false
      document.dispatchEvent(new Event('visibilitychange'))
      vi.advanceTimersByTime(1799)
    })
    expect(frame).toBeUndefined()
    act(() => {
      vi.advanceTimersByTime(1)
    })
    expect(frame).toBeDefined()
    view.unmount()
    expect(frame).toBeUndefined()
    expect(vi.getTimerCount()).toBe(0)
  })
  it('不越过极昼极夜导致的曲线缺口', async () => {
    const { default: Journey } = await import('./SunsetJourney')
    render(
      <svg>
        <Journey
          samples={[samples[0], { ...samples[1], y: null }, samples[2]]}
          day={2}
        />
      </svg>,
    )
    expect(frame).toBeUndefined()
  })
})

it('逐个触发经过的日期，长帧不漏日期，重播重新触发', async () => {
  const { default: Journey } = await import('./SunsetJourney')
  const pass = vi.fn<(date: string) => void>()
  const passage = { current: { pass, reset: vi.fn() } }
  const view = render(
    <svg>
      <Journey samples={samples} day={2} passage={passage} />
    </svg>,
  )
  act(() => {
    vi.advanceTimersByTime(1800)
  })
  advance(0)
  advance(10)
  advance(1000)
  expect(pass.mock.calls.map(call => call[0])).toEqual(['a', 'b', 'c'])
  pass.mockClear()
  view.rerender(
    <svg>
      <Journey samples={samples} day={2} passage={passage} replay={1} />
    </svg>,
  )
  act(() => {
    vi.advanceTimersByTime(1800)
  })
  advance(2000)
  advance(3000)
  expect(pass.mock.calls.map(call => call[0])).toEqual(['a', 'b', 'c'])
})

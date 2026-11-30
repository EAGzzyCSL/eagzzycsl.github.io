import { Ref, useImperativeHandle, useLayoutEffect, useRef } from 'react'

export interface HolidayPassage {
  pass: (date: string) => void
  reset: () => void
}

/** Only animate the ornaments crossed by the car; no per-frame React updates. */
export function useHolidayPassage(ref: Ref<HolidayPassage> | undefined) {
  const root = useRef<HTMLDivElement>(null)
  const animations = useRef(new Set<Animation>())
  const reset = (): void => {
    animations.current.forEach(animation => {
      animation.cancel()
    })
    animations.current.clear()
  }
  useImperativeHandle(ref, () => ({
    reset,
    pass(date) {
      root.current
        ?.querySelectorAll<HTMLElement>('[data-holiday-date]')
        .forEach(ornament => {
          if (ornament.dataset.holidayDate !== date) return
          const icon = ornament.querySelector('button')
          if (!icon) return
          const effects = [
            ornament.animate(
              [
                { transform: 'rotate(0deg)' },
                { transform: 'rotate(-7deg)', offset: 0.2 },
                { transform: 'rotate(4deg)', offset: 0.48 },
                { transform: 'rotate(-2deg)', offset: 0.72 },
                { transform: 'rotate(0deg)' },
              ],
              { duration: 1100, easing: 'ease-in-out' },
            ),
            icon.animate(
              [
                { filter: 'brightness(1) drop-shadow(0 0 0px #ffe49c)' },
                {
                  filter: 'brightness(1.25) drop-shadow(0 0 7px #ffe49c)',
                  offset: 0.2,
                },
                {
                  filter: 'brightness(1.12) drop-shadow(0 0 4px #ffe49c)',
                  offset: 0.6,
                },
                { filter: 'brightness(1) drop-shadow(0 0 0px #ffe49c)' },
              ],
              { duration: 1100, easing: 'ease-out' },
            ),
          ]
          effects.forEach(animation => {
            animations.current.add(animation)
            animation.addEventListener(
              'finish',
              () => {
                animations.current.delete(animation)
              },
              { once: true },
            )
          })
        })
    },
  }))
  useLayoutEffect(() => reset, [])
  return root
}

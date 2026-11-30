import React, { Ref, useMemo, useState } from 'react'

import { ButtonBase, Tooltip } from '@/ui/material'

import { holidays } from './data/holidays'
import HolidayIcon from './HolidayIcon'
import styles from './HolidayOrnaments.module.scss'
import { SkySample } from './layout'
import { HolidayPassage, useHolidayPassage } from './useHolidayPassage'

// Build the same-date groups once; adding another year does not add per-render scans.
const holidayGroups = new Map<string, (typeof holidays)[number][]>()
holidays.forEach(holiday => {
  const group = holidayGroups.get(holiday.date) ?? []
  group.push(holiday)
  holidayGroups.set(holiday.date, group)
})

const HolidayOrnaments = ({
  samples,
  height,
  passage,
}: {
  samples: SkySample[]
  height: number
  passage?: Ref<HolidayPassage>
}): React.JSX.Element => {
  const root = useHolidayPassage(passage)
  const [active, setActive] = useState<string | null>(null)
  const byDate = useMemo(
    () => new Map(samples.map(sample => [sample.date, sample])),
    [samples],
  )
  let previousX = -Infinity
  let tier = 0
  return (
    <div ref={root}>
      {holidays.map(holiday => {
        const sample = byDate.get(holiday.date)
        if (sample?.y == null) return null
        const siblings = holidayGroups.get(holiday.date) ?? [holiday]
        const siblingIndex = siblings.indexOf(holiday)
        // Same-day ornaments share one anchor and fan sideways at the same height.
        if (siblingIndex === 0) {
          tier = sample.x - previousX < 36 ? (tier + 1) % 3 : 0
          previousX = sample.x
        }
        const length = Math.max(
          10,
          Math.min(
            (siblings.length > 1 ? 38 : 20) + tier * 34,
            height - 120 - sample.y,
          ),
        )
        const angle =
          siblings.length > 1
            ? (siblingIndex / (siblings.length - 1) - 0.5) * 50
            : 0
        const offsetX = Math.tan((angle * Math.PI) / 180) * length
        const key = `${holiday.date}-${holiday.id}`
        const label = `${holiday.name} · ${holiday.date.replaceAll('-', '/')}`
        return (
          <div
            key={key}
            data-holiday-date={holiday.date}
            className={styles.ornament}
            style={{ left: sample.x, top: sample.y }}
          >
            <span
              className={styles.string}
              style={{
                height: Math.hypot(length, offsetX),
                transform: `rotate(${-Math.atan2(offsetX, length)}rad)`,
              }}
              aria-hidden='true'
            />
            <span className={styles.anchor} aria-hidden='true' />
            <Tooltip
              title={label}
              open={active === key}
              onOpen={() => {
                setActive(key)
              }}
              onClose={() => {
                setActive(null)
              }}
              placement='bottom'
              arrow
            >
              <ButtonBase
                aria-label={label}
                onClick={() => {
                  setActive(active === key ? null : key)
                }}
                onBlur={() => {
                  setActive(null)
                }}
                onKeyDown={event => {
                  if (event.key === 'Escape') setActive(null)
                }}
                sx={{
                  position: 'absolute',
                  top: length,
                  left: offsetX - 16,
                  width: 32,
                  height: 32,
                  borderRadius: '50%',
                  filter: 'drop-shadow(0 1px 1px rgba(34, 46, 73, .25))',
                  '&.Mui-focusVisible': {
                    outline: '2px solid #fff8e9',
                    outlineOffset: 2,
                  },
                }}
              >
                <HolidayIcon kind={holiday.id} />
              </ButtonBase>
            </Tooltip>
          </div>
        )
      })}
    </div>
  )
}

export default HolidayOrnaments

import React, { RefObject, useId } from 'react'

import { SkySample } from './layout'
import SunCar from './SunCar'
import styles from './SunsetJourney.module.scss'
import { HolidayPassage } from './useHolidayPassage'
import { useSunsetJourney } from './useSunsetJourney'

/** Animate only this SVG transform; the sky and clock never rerender per frame. */
const SunsetJourney = ({
  samples,
  day,
  replay = 0,
  passage,
}: {
  samples: SkySample[]
  day: number
  replay?: number
  passage?: RefObject<HolidayPassage | null>
}): React.JSX.Element => {
  const clipId = useId()
  const { marker, car, departure } = useSunsetJourney(
    samples,
    day,
    replay,
    passage,
  )
  const target = samples.at(day)
  return (
    <>
      <defs>
        <clipPath id={clipId} clipPathUnits='userSpaceOnUse'>
          <rect
            x={(samples[0]?.x ?? 0) - 13}
            y='-10000'
            width='20000'
            height='20000'
          />
        </clipPath>
      </defs>
      <g clipPath={`url(#${clipId})`}>
        <g
          ref={marker}
          data-testid='sun-car-position'
          transform={`translate(${target?.x ?? 0}, ${target?.y ?? 0})`}
        >
          <g ref={car}>
            <g
              ref={departure}
              className={styles.departure}
              data-testid='car-departure'
            >
              <SunCar />
            </g>
          </g>
        </g>
      </g>
    </>
  )
}

export default SunsetJourney

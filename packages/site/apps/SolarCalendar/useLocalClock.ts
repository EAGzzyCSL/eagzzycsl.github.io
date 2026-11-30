import { useEffect, useMemo, useState } from 'react'

import { createClockReader } from './clock'

/** Minute precision; refresh on visibility changes after a suspended tab. */
export function useLocalClock(timeZone: string): {
  date: string
  time: string
} {
  const read = useMemo(() => createClockReader(timeZone), [timeZone])
  const [instant, setInstant] = useState<number | null>(null)
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>
    const update = (): void => {
      clearTimeout(timer)
      const now = Date.now()
      setInstant(now)
      timer = setTimeout(update, 60000 - (now % 60000))
    }
    update()
    document.addEventListener('visibilitychange', update)
    return () => {
      clearTimeout(timer)
      document.removeEventListener('visibilitychange', update)
    }
  }, [])
  return instant === null ? { date: '', time: '' } : read(instant)
}

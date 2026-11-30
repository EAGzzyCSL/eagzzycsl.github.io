/** Keep the visible clock and its civil date on the same instant and time zone. */
export function createClockReader(
  timeZone: string,
): (instant: number) => { date: string; time: string } {
  const formatter = new Intl.DateTimeFormat('en-GB', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  })
  return instant => {
    const parts = formatter.formatToParts(instant)
    const value = (type: string): string =>
      parts.find(part => part.type === type)?.value ?? ''
    return {
      date: `${value('year')}-${value('month')}-${value('day')}`,
      time: `${value('hour')}:${value('minute')}`,
    }
  }
}

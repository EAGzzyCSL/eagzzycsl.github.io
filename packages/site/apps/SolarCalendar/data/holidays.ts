/** Manually maintained Gregorian dates. Add each year's verified dates here; never infer missing years.
 * Lunar dates / Qingming: https://www.hko.gov.hk/tc/gts/time/calendar/pdf/files/2026.pdf
 * 2027: https://www.hko.gov.hk/tc/gts/time/calendar/text/files/T2027c.txt
 * 2028: https://www.hko.gov.hk/tc/gts/time/calendar/text/files/T2028c.txt
 * Easter 2027/2028: https://www.timeanddate.com/holidays/us/easter-sunday?starty=2027
 * Western Easter: https://www.fairwork.gov.au/newsroom/news/easter-public-holidays
 */
export const holidays = [
  { id: 'newYear', name: '新年', date: '2026-01-01' },
  { id: 'valentine', name: '情人节', date: '2026-02-14' },
  { id: 'spring', name: '春节', date: '2026-02-17' },
  { id: 'lantern', name: '元宵节', date: '2026-03-03' },
  { id: 'qingming', name: '清明', date: '2026-04-05' },
  { id: 'easter', name: '复活节', date: '2026-04-05' },
  { id: 'labour', name: '劳动节', date: '2026-05-01' },
  { id: 'children', name: '儿童节', date: '2026-06-01' },
  { id: 'dragonBoat', name: '端午节', date: '2026-06-19' },
  { id: 'qixi', name: '七夕', date: '2026-08-19' },
  { id: 'midAutumn', name: '中秋节', date: '2026-09-25' },
  { id: 'national', name: '国庆节', date: '2026-10-01' },
  { id: 'halloween', name: '万圣夜', date: '2026-10-31' },
  { id: 'christmas', name: '圣诞节', date: '2026-12-25' },
  { id: 'yearEnd', name: '跨年夜', date: '2026-12-31' },

  // 2027
  { id: 'newYear', name: '新年', date: '2027-01-01' },
  { id: 'spring', name: '春节', date: '2027-02-06' },
  { id: 'valentine', name: '情人节', date: '2027-02-14' },
  { id: 'lantern', name: '元宵节', date: '2027-02-20' },
  { id: 'easter', name: '复活节', date: '2027-03-28' },
  { id: 'qingming', name: '清明', date: '2027-04-05' },
  { id: 'labour', name: '劳动节', date: '2027-05-01' },
  { id: 'children', name: '儿童节', date: '2027-06-01' },
  { id: 'dragonBoat', name: '端午节', date: '2027-06-09' },
  { id: 'qixi', name: '七夕', date: '2027-08-08' },
  { id: 'midAutumn', name: '中秋节', date: '2027-09-15' },
  { id: 'national', name: '国庆节', date: '2027-10-01' },
  { id: 'halloween', name: '万圣夜', date: '2027-10-31' },
  { id: 'christmas', name: '圣诞节', date: '2027-12-25' },
  { id: 'yearEnd', name: '跨年夜', date: '2027-12-31' },

  // 2028
  { id: 'newYear', name: '新年', date: '2028-01-01' },
  { id: 'spring', name: '春节', date: '2028-01-26' },
  { id: 'lantern', name: '元宵节', date: '2028-02-09' },
  { id: 'valentine', name: '情人节', date: '2028-02-14' },
  { id: 'qingming', name: '清明', date: '2028-04-04' },
  { id: 'easter', name: '复活节', date: '2028-04-16' },
  { id: 'labour', name: '劳动节', date: '2028-05-01' },
  { id: 'dragonBoat', name: '端午节', date: '2028-05-28' },
  { id: 'children', name: '儿童节', date: '2028-06-01' },
  { id: 'qixi', name: '七夕', date: '2028-08-26' },
  { id: 'national', name: '国庆节', date: '2028-10-01' },
  { id: 'midAutumn', name: '中秋节', date: '2028-10-03' },
  { id: 'halloween', name: '万圣夜', date: '2028-10-31' },
  { id: 'christmas', name: '圣诞节', date: '2028-12-25' },
  { id: 'yearEnd', name: '跨年夜', date: '2028-12-31' },
] as const

export type HolidayKind = (typeof holidays)[number]['id']

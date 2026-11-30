import { Manifest } from '@/utils/app'

import icon from './icon.svg'

export default Manifest.create({
  icon,
  title: '日光年历',
  router: {
    '/': 'SolarCalendar.tsx',
  },
  shortId: 'solar',
  tableIndex: 0,
  changelog: [
    {
      date: '2026-11-30',
      content: '冬月将近创建「日光年历」',
    },
  ],
  acknowledgements: [
    {
      type: 'project',
      title: 'NOAA Solar Calculator',
      url: 'https://gml.noaa.gov/grad/solcalc/calcdetails.html',
      brief: '太阳位置与日落计算公式参考',
    },
  ],
})

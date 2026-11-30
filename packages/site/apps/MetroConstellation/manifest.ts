import { Manifest } from '@/utils/app'

import icon from './icon.svg'

export default Manifest.create({
  icon,
  title: '地铁星座',
  router: {
    '/': 'MetroConstellation.tsx',
  },
  shortId: 'metro',
  tableIndex: 1,
  changelog: [
    {
      date: '2022-12-11',
      content: '大雪后，创建「地铁星座」',
    },
  ],
})

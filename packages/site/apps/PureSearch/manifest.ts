import { Manifest } from '@/utils/app'

import icon from './icon.svg'

export default Manifest.create({
  icon,
  title: '纯粹搜索',
  router: {
    '/': 'PureSearch.tsx',
  },
  shortId: 'search',
  tableIndex: 1,
  changelog: [
    {
      date: '2022-10-14',
      content: '寒露后，创建「纯粹搜索」',
    },
  ],
})

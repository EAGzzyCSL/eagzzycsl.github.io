import { Manifest } from '@/utils/app'

import icon from './icon.svg'

export default Manifest.create({
  icon,
  title: '更新记录',
  router: {
    '/': 'Changelog.tsx',
  },
  tableIndex: 1,
})

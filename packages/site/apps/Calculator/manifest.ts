import { Manifest } from '@/utils/app'

import icon from './icon.svg'

export default Manifest.create({
  icon,
  title: '计算器',
  router: {
    '/': 'Calculator.tsx',
  },
  shortId: 'calc',
  tableIndex: 1,
})

import { Manifest } from '@/utils/app'

import icon from './icon.svg'

export default Manifest.create({
  icon,
  title: '关于',
  router: {
    '/': 'About.tsx',
  },
  tableIndex: 0,
})

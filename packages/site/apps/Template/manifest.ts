import { Manifest } from '@/utils/app'

import icon from './icon.svg'

export default Manifest.create({
  icon,
  title: '模板',
  router: {
    '/': 'Template.tsx',
  },
  shortId: 'template',
  tableIndex: 1,
})

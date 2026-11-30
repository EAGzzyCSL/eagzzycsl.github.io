import { Manifest } from '@/utils/app'

import icon from './icon.svg'

export default Manifest.create({
  icon,
  title: '致谢',
  shortId: 'ack',
  router: {
    '/': 'Acknowledgements.tsx',
  },
  tableIndex: 0,
})

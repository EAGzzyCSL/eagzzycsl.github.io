import { Manifest } from '@/utils/app'

import icon from './icon.svg'

export default Manifest.create({
  icon,
  title: '他说破了事实',
  shortId: 'lcstt',
  router: {
    '/': 'LittleCousinSpeakTheTruth.tsx',
  },
  tableIndex: 1,
})

import { Manifest } from '@/utils/app'

import icon from './icon.svg'
import coolhueImage from './images/coolhue.png'

export default Manifest.create({
  icon,
  title: '弹幕 demo',
  router: {
    '/': 'BulletChat.tsx',
  },
  shortId: 'bullet',
  tableIndex: 1,
  acknowledgements: [
    {
      title: 'coolhue',
      url: 'https://github.com/webkul/coolhue',
      image: coolhueImage,
      type: 'openSource',
      brief:
        'Coolest handpicked Gradient Hues and Swatches for your next super ⚡ amazing stuff',
    },
  ],
})

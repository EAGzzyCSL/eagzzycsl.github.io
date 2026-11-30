import React from 'react'

import { Card, CardContent, Typography } from '@/ui/material'

import styles from './AboutCard.module.scss'

const AboutCard = (): React.JSX.Element => (
  <Card className={styles.aboutCard}>
    <CardContent>
      <Typography
        className={styles.paragraph}
        variant='body2'
        color='textSecondary'
        component='p'
      >
        👶是我表弟，我上大学时他在上小学，2016年年初，我还在学校，他已经放寒假在家。
      </Typography>
      <Typography
        className={styles.paragraph}
        variant='body2'
        color='textSecondary'
        component='p'
      >
        一天我正在完成期末作业时，他用我妈手机找我微信聊天。我俩对话中他用小学的经验来理解大学生活，殊为真实有趣。
      </Typography>
      <p className={styles.source}>
        微信语音处理 ·{' '}
        <a
          className={styles.sourceLink}
          href='https://www.v2ex.com/t/171735'
          target='_blank'
          rel='noreferrer'
        >
          silk v3 编码转换 · V2EX
        </a>
      </p>
    </CardContent>
  </Card>
)

export default AboutCard

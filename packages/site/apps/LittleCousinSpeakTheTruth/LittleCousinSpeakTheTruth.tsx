import React, { useState } from 'react'

import { grey as colorGrey } from '@mui/material/colors'
import { createTheme } from '@mui/material/styles'
import { GetStaticPropsResult } from 'next'

import AppBarHomeButton from '@/shell/AppBarHomeButton'
import AppPage from '@/shell/AppPage'
import { ArrowBackRoundedIcon, MoreVertRoundedIcon } from '@/ui/icons'
import {
  AppBar,
  Drawer,
  IconButton,
  Menu,
  MenuItem,
  Paper,
  Toolbar,
  Typography,
} from '@/ui/material'

import courtyard from './assets/courtyard.png'
import library from './assets/library.png'
import dataOfChats from './data/chats'
import styles from './LittleCousinSpeakTheTruth.module.scss'
import AboutCard from './parts/AboutCard'
import WeChatShell from './parts/WeChatShell'
import { Chats } from './type'

const theme = createTheme({
  palette: {
    primary: {
      main: colorGrey[700],
      contrastText: '#fff',
    },
  },
})

interface CenterContentProps {
  chats: Chats
  onTapAbout: () => void
}

const CenterContent = ({
  chats,
  onTapAbout,
}: CenterContentProps): React.JSX.Element => {
  const [menuAnchorEl, setMenuAnchorEl] = React.useState<null | HTMLElement>(
    null,
  )

  const handleTapMore = (event: React.MouseEvent<HTMLButtonElement>): void => {
    setMenuAnchorEl(event.currentTarget)
  }

  const handleCloseMenu = (): void => {
    setMenuAnchorEl(null)
  }

  return (
    <div className={styles.contentCenter}>
      <AppBar position='static'>
        <Toolbar>
          <AppBarHomeButton />
          <Typography component='h1' variant='h6' className={styles.chatTitle}>
            {chats.leftName}
          </Typography>
          <span className={styles.desktopMore} aria-hidden='true'>
            <MoreVertRoundedIcon fontSize='large' />
          </span>
          <IconButton
            className={styles.mobileMore}
            color='inherit'
            aria-label='菜单'
            onClick={handleTapMore}
          >
            <MoreVertRoundedIcon fontSize='large' />
          </IconButton>
        </Toolbar>
      </AppBar>
      <Menu
        anchorEl={menuAnchorEl}
        keepMounted
        open={!!menuAnchorEl}
        onClose={handleCloseMenu}
      >
        <MenuItem
          onClick={() => {
            handleCloseMenu()
            onTapAbout()
          }}
        >
          关于
        </MenuItem>
      </Menu>
      <div className={styles.containerWeChat}>
        <WeChatShell chats={chats} />
      </div>
    </div>
  )
}

interface LittleCousinSpeakTheTruthProps {
  chats?: Chats
}

const LittleCousinSpeakTheTruth = ({
  chats = dataOfChats,
}: LittleCousinSpeakTheTruthProps): React.JSX.Element => {
  const [aboutVisible, setAboutVisible] = useState(false)

  return (
    <AppPage title='他说破了事实' theme={theme} fullHeight>
      <section className={styles.littleCousinSpeakTheTruth}>
        <div className={styles.leftPanel}>
          <div className={styles.pageHeading}>
            <AppBarHomeButton />
            <Typography component='h1' variant='h6'>
              他说破了事实
            </Typography>
          </div>
          <div className={styles.scene}>
            <img
              className={styles.illustration}
              src={courtyard}
              alt='小表弟在冬日院子里拿手机说话'
            />
          </div>
        </div>
        <div className={styles.centerPanel}>
          <Paper
            elevation={2}
            style={{
              height: '100%',
            }}
          >
            <CenterContent
              chats={chats}
              onTapAbout={() => {
                setAboutVisible(true)
              }}
            />
          </Paper>
        </div>
        <div className={styles.rightPanel}>
          <div className={styles.scene}>
            <img
              className={styles.illustration}
              src={library}
              alt='大学生在图书馆用电脑完成作业'
            />
          </div>
          <AboutCard />
        </div>
        <Drawer
          anchor='right'
          open={aboutVisible}
          onClose={() => {
            setAboutVisible(false)
          }}
        >
          <div className={styles.drawerContent}>
            <AppBar position='static'>
              <Toolbar>
                <IconButton
                  edge='start'
                  color='inherit'
                  aria-label='关闭关于'
                  onClick={() => {
                    setAboutVisible(false)
                  }}
                >
                  <ArrowBackRoundedIcon />
                </IconButton>
                <Typography variant='h6'>关于</Typography>
              </Toolbar>
            </AppBar>
            <div className={styles.drawerScenes}>
              <img
                className={styles.drawerIllustration}
                src={courtyard}
                alt='小表弟在冬日院子里拿手机说话'
              />
              <img
                className={styles.drawerIllustration}
                src={library}
                alt='大学生在图书馆用电脑完成作业'
              />
            </div>
            <AboutCard />
          </div>
        </Drawer>
      </section>
    </AppPage>
  )
}
export default LittleCousinSpeakTheTruth

export const getStaticProps =
  (): GetStaticPropsResult<LittleCousinSpeakTheTruthProps> => ({
    props: {},
  })

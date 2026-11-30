import React, { useState } from 'react'

import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs'
import { DatePicker } from '@mui/x-date-pickers/DatePicker'
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider'

import { Button, Paper, Typography } from '@/ui/material'
import { dayjs } from '@/utils/date'

const DateDebug = ({
  realDate,
  value,
  onChange,
}: {
  realDate: string
  value: string
  onChange: (date: string) => void
}): React.JSX.Element => {
  const [open, setOpen] = useState(false)
  const year = realDate.slice(0, 4)
  return (
    <div style={{ position: 'absolute', top: 112, right: 20, zIndex: 4 }}>
      <Button
        size='small'
        onClick={() => {
          setOpen(!open)
        }}
        sx={{ backgroundColor: 'rgba(255,255,255,.8)' }}
      >
        {value ? `调试日期：${value}` : '日期调试'}
      </Button>
      {open && (
        <Paper
          sx={{
            p: 2,
            mt: 1,
            width: 260,
            display: 'flex',
            flexDirection: 'column',
            gap: 1,
          }}
        >
          <Typography variant='caption'>
            调试预览：模拟日期，时钟仍为真实时间。
          </Typography>
          <LocalizationProvider
            dateAdapter={AdapterDayjs}
            adapterLocale='zh-cn'
          >
            <DatePicker
              label='模拟日期'
              format='YYYY-MM-DD'
              value={dayjs(value || realDate)}
              onChange={(date, context) => {
                if (date?.isValid() && !context.validationError)
                  onChange(date.format('YYYY-MM-DD'))
              }}
              slotProps={{ textField: { size: 'small' } }}
            />
          </LocalizationProvider>
          <div>
            <Button
              size='small'
              onClick={() => {
                onChange(`${year}-01-01`)
              }}
            >
              1 月 1 日
            </Button>
            <Button
              size='small'
              onClick={() => {
                onChange(`${year}-01-07`)
              }}
            >
              1 月 7 日
            </Button>
            <Button
              size='small'
              onClick={() => {
                onChange('')
              }}
            >
              恢复今天
            </Button>
          </div>
        </Paper>
      )}
    </div>
  )
}
export default DateDebug

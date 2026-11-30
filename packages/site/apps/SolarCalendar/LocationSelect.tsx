import React, { useEffect, useRef, useState } from 'react'

import { ExpandMoreRoundedIcon, LocationOnRoundedIcon } from '@/ui/icons'
import {
  Select,
  MenuItem,
  Typography,
  Divider,
  ListItemIcon,
} from '@/ui/material'

import { cities, Place } from './solar'

const LocationSelect = ({
  place,
  onChange,
  onStatus,
}: {
  place: Place
  onChange: (place: Place) => void
  onStatus: (message: string) => void
}): React.JSX.Element => {
  const [locating, setLocating] = useState(false)
  const [located, setLocated] = useState<Place | null>(null)
  const locationRequest = useRef(0)
  useEffect(
    () => () => {
      locationRequest.current += 1
    },
    [],
  )

  const locate = (): void => {
    if (!('geolocation' in navigator) || !window.isSecureContext) {
      onStatus('此环境无法定位，请在 HTTPS 页面中使用，或手动选择城市。')
      return
    }
    locationRequest.current += 1
    const request = locationRequest.current
    setLocating(true)
    onStatus('正在获取位置，请在浏览器提示中允许定位…')
    navigator.geolocation.getCurrentPosition(
      position => {
        if (request !== locationRequest.current) return
        const next = {
          name: '我的位置',
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        }
        setLocated(next)
        onChange(next)
        setLocating(false)
        onStatus('')
      },
      error => {
        if (request !== locationRequest.current) return
        setLocating(false)
        onStatus(
          error.code === 1
            ? '未获得定位权限，仍可使用城市选择。'
            : '暂时无法获取位置，请重试或选择城市。',
        )
      },
      { timeout: 12000, maximumAge: 300000, enableHighAccuracy: false },
    )
  }

  return (
    <Select
      variant='standard'
      disableUnderline
      size='small'
      IconComponent={ExpandMoreRoundedIcon}
      sx={{
        color: 'primary.main',
        typography: 'button',
        height: 36,
        '& .MuiSelect-select': {
          display: 'flex',
          alignItems: 'center',
          height: 36,
          minHeight: '0 !important',
          boxSizing: 'border-box',
          py: 0,
          pr: '28px !important',
        },
        '& .MuiSelect-icon': {
          color: 'primary.main',
          top: 'calc(50% - 12px)',
          right: 0,
        },
      }}
      inputProps={{ 'aria-label': '观测地点' }}
      value={place.name === '我的位置' ? '__location' : place.name}
      renderValue={() => (locating ? '定位中…' : place.name)}
      onChange={event => {
        if (event.target.value === '__location') return
        locationRequest.current += 1
        setLocating(false)
        const next = cities.find(item => item.name === event.target.value)
        if (next) {
          onChange(next)
          onStatus('')
        }
      }}
    >
      <MenuItem
        value='__location'
        onClick={locate}
        disabled={locating}
        sx={{
          display: 'grid',
          gridTemplateColumns: '20px 1fr',
          columnGap: '6px',
          alignItems: 'center',
          '& .MuiListItemIcon-root': { minWidth: 0 },
        }}
      >
        <ListItemIcon sx={{ color: 'primary.main' }}>
          <LocationOnRoundedIcon fontSize='small' />
        </ListItemIcon>
        <Typography variant='body1'>
          {locating ? '定位中…' : '我的位置'}
        </Typography>
        {located && (
          <Typography
            variant='caption'
            color='text.secondary'
            component='div'
            sx={{ fontSize: 10, lineHeight: 1.5, gridColumn: '1 / -1' }}
          >
            {`${Math.abs(located.longitude).toFixed(2)}°${located.longitude < 0 ? 'W' : 'E'} · ${Math.abs(located.latitude).toFixed(2)}°${located.latitude < 0 ? 'S' : 'N'}`}
          </Typography>
        )}
      </MenuItem>
      <Divider />
      {cities.map(city => (
        <MenuItem key={city.name} value={city.name}>
          {city.name}
        </MenuItem>
      ))}
    </Select>
  )
}

export default LocationSelect

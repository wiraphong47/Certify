import { useEffect } from 'react'
import CheckCircleIcon from '@mui/icons-material/CheckCircle'
import EditOutlinedIcon from '@mui/icons-material/EditOutlined'
import { Box, Button, Stack, Typography } from '@mui/material'
import { CARRIER_LIST, CARRIER_SPEECH } from '../../utils/thaiSpeech'

const QUAD_CONFIG = [
  {
    corner: 'ซ้ายบน',
    lightBase: '#EAF5DD',
    darkBase: 'rgba(104, 179, 28, 0.24)',
    active: '#3B7A0A',
    accent: '#3B7A0A',
    pt: '108px',
    pb: '14px',
    hasRightBorder: true,
    hasBottomBorder: true,
  },
  {
    corner: 'ขวาบน',
    lightBase: '#FCE5E5',
    darkBase: 'rgba(224, 52, 52, 0.24)',
    active: '#C62828',
    accent: '#C62828',
    pt: '108px',
    pb: '14px',
    hasRightBorder: false,
    hasBottomBorder: true,
  },
  {
    corner: 'ซ้ายล่าง',
    lightBase: '#DFF2FC',
    darkBase: 'rgba(0, 152, 214, 0.24)',
    active: '#006EA8',
    accent: '#006EA8',
    pt: '14px',
    pb: '28px',
    hasRightBorder: true,
    hasBottomBorder: false,
  },
  {
    corner: 'ขวาล่าง',
    lightBase: '#EEEAF9',
    darkBase: 'rgba(138, 108, 212, 0.24)',
    active: '#52408A',
    accent: '#52408A',
    pt: '14px',
    pb: '28px',
    hasRightBorder: false,
    hasBottomBorder: false,
  },
]

export default function CarrierQuadrantStep({
  phone,
  carrier,
  statusMsg,
  onPickCarrier,
  onEditPhone,
}) {
  // Keyboard shortcuts for desktop / switch-control accessibility: 1-4 pick carrier, Escape edits phone
  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return
      const tag = event.target?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA') return
      const idx = Number(event.key) - 1
      if (idx >= 0 && idx < CARRIER_LIST.length) {
        event.preventDefault()
        onPickCarrier?.(CARRIER_LIST[idx])
      } else if (event.key === 'Escape' && onEditPhone) {
        event.preventDefault()
        onEditPhone()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onEditPhone, onPickCarrier])

  return (
    <Box
      sx={{
        position: 'relative',
        flex: 1,
        mx: { xs: -2, sm: -2.5 },
        my: { xs: -2, sm: -2.5 },
        pt: 1.5,
        minHeight: 520,
      }}
    >
      <Box
        role="group"
        aria-label="เลือกเครือข่ายมือถือ 4 มุม"
        sx={{
          position: 'absolute',
          inset: 0,
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gridTemplateRows: '1fr 1fr',
          zIndex: 1,
        }}
      >
        {CARRIER_LIST.map((name, idx) => {
          const isSelected = carrier === name
          const cfg = QUAD_CONFIG[idx]
          return (
            <Box
              key={name}
              component="button"
              type="button"
              onClick={() => onPickCarrier(name)}
              aria-pressed={isSelected}
              aria-label={
                isSelected
                  ? `${cfg.corner} ${CARRIER_SPEECH[name]} เลือกแล้ว แตะอีกครั้งเพื่อยืนยันและรับเน็ตฟรี`
                  : `${cfg.corner} ${CARRIER_SPEECH[name]}`
              }
              sx={(theme) => ({
                border: 0,
                borderRight: cfg.hasRightBorder ? `1.5px solid ${theme.palette.divider}` : 0,
                borderBottom: cfg.hasBottomBorder ? `1.5px solid ${theme.palette.divider}` : 0,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 0.65,
                fontFamily: 'inherit',
                fontWeight: 800,
                color: isSelected ? '#FFFFFF' : 'text.primary',
                cursor: 'pointer',
                px: 1.25,
                pt: cfg.pt,
                pb: cfg.pb,
                bgcolor: isSelected
                  ? cfg.active
                  : theme.palette.mode === 'dark'
                    ? cfg.darkBase
                    : cfg.lightBase,
                outline: isSelected ? `4px solid ${theme.palette.certify.sun}` : 'none',
                outlineOffset: '-4px',
                transition: 'background-color 0.15s ease',
              })}
            >
              <Typography
                component="span"
                sx={(theme) => ({
                  fontSize: 12,
                  fontWeight: 700,
                  px: 1,
                  py: 0.2,
                  borderRadius: '99px',
                  bgcolor: isSelected
                    ? 'rgba(12, 47, 83, 0.45)'
                    : theme.palette.mode === 'dark'
                      ? 'rgba(255, 255, 255, 0.10)'
                      : 'rgba(12, 47, 83, 0.08)',
                  color: isSelected ? '#FFF200' : 'text.secondary',
                  lineHeight: 1.3,
                })}
              >
                {cfg.corner}
              </Typography>

              <Typography
                component="span"
                sx={{
                  fontSize: { xs: 28, sm: 32 },
                  fontWeight: 800,
                  lineHeight: 1.15,
                  color: 'inherit',
                }}
              >
                {name}
              </Typography>

              {isSelected ? (
                <Stack
                  direction="row"
                  spacing={0.5}
                  sx={{
                    alignItems: 'center',
                    bgcolor: '#0C2F53',
                    color: '#FFF200',
                    border: '1.5px solid #FFF200',
                    px: 1.25,
                    py: 0.4,
                    borderRadius: '99px',
                    fontSize: 12.5,
                    fontWeight: 800,
                    lineHeight: 1.2,
                  }}
                >
                  <CheckCircleIcon sx={{ fontSize: 15 }} />
                  <span>แตะซ้ำเพื่อยืนยัน</span>
                </Stack>
              ) : (
                <Typography
                  component="span"
                  sx={{
                    fontSize: 12,
                    fontWeight: 600,
                    color: 'text.secondary',
                    lineHeight: 1.2,
                  }}
                >
                  แตะเพื่อเลือก
                </Typography>
              )}
            </Box>
          )
        })}
      </Box>

      {/* High-contrast flat header card with phone number + back-to-edit action */}
     
    </Box>
  )
}

import { Fragment } from 'react'
import ArrowForwardIcon from '@mui/icons-material/ArrowForward'
import BackspaceOutlinedIcon from '@mui/icons-material/BackspaceOutlined'
import CheckCircleIcon from '@mui/icons-material/CheckCircle'
import CloseIcon from '@mui/icons-material/Close'
import GraphicEqIcon from '@mui/icons-material/GraphicEq'
import MicIcon from '@mui/icons-material/Mic'
import RecordVoiceOverIcon from '@mui/icons-material/RecordVoiceOver'
import VolumeUpIcon from '@mui/icons-material/VolumeUp'
import { Box, Button, Chip, Divider, Stack, TextField, Typography } from '@mui/material'
import { formatPhone, isValidThaiPhone } from '../../utils/formatters'

const PHONE_GROUPS = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8, 9],
]

const SUB_STEPS = ['1. เบอร์โทร', '2. ยืนยัน', '3. เครือข่าย']

export default function PhoneStep({
  digits,
  interimDigits = '',
  errorMsg = '',
  statusMsg = '',
  listening = false,
  autoVoice = true,
  onTypedPhoneChange,
  onListenPhone,
  onReplayDigits,
  onBackspaceDigit,
  onClearDigits,
  onSimulatePhoneSpeech,
  onSubmitTypedPhone,
}) {
  const digitsCount = digits.length
  const isComplete = digitsCount === 10
  const isValid = isValidThaiPhone(digits)
  const hasDigits = digitsCount > 0

  // Preview combines confirmed digits + live interim speech digits while listening
  const previewCombined =
    listening && interimDigits
      ? interimDigits.length >= 10 || digitsCount >= 10
        ? interimDigits.slice(0, 10)
        : `${digits}${interimDigits}`.slice(0, 10)
      : digits

  const handleFormSubmit = (e) => {
    e.preventDefault()
    onSubmitTypedPhone()
  }

  const micLabel = listening
    ? 'กำลังฟัง... แตะอีกครั้งเพื่อหยุด'
    : hasDigits && !isComplete
      ? `แตะเพื่อพูดต่อ (อีก ${10 - digitsCount} หลัก)`
      : isComplete
        ? 'แตะเพื่อพูดเบอร์ใหม่'
        : 'แตะเพื่อพูดเบอร์มือถือ'

  const micHint = listening
    ? 'พูดทีละชุดได้เลย หรือพูด "ลบ" / "ล้าง"'
    : hasDigits && !isComplete
      ? 'พูดตัวเลขที่เหลือต่อจากเดิมได้ทันที'
      : 'พูดแบ่งทีละชุดได้ เช่น 081 — 234 — 5678'

  const submitLabel = errorMsg && isComplete
    ? 'เบอร์ต้องขึ้นต้นด้วยเลข 0'
    : isValid
      ? 'ตรวจสอบและยืนยันเบอร์'
      : `กรอกให้ครบ 10 หลัก (${digitsCount}/10)`

  return (
    <Stack useFlexGap spacing={1.5} sx={{ flex: 1 }}>
      {/* Header + Compact 3-Step Mini Progress */}
      <Box sx={{ textAlign: 'center' }}>
        <Stack
          direction="row"
          spacing={0.6}
          useFlexGap
          aria-label="ขั้นตอนย่อยในหน้าเบอร์โทร"
          sx={{ justifyContent: 'center', mb: 0.75, flexWrap: 'wrap' }}
        >
          {SUB_STEPS.map((label, idx) => {
            const isActive = idx === 0
            return (
              <Box
                key={label}
                sx={(theme) => ({
                  px: 1,
                  py: 0.25,
                  borderRadius: '99px',
                  fontSize: 11.5,
                  fontWeight: isActive ? 800 : 600,
                  border: '1px solid',
                  borderColor: isActive
                    ? theme.palette.mode === 'dark'
                      ? '#FFF200'
                      : '#0C2F53'
                    : 'divider',
                  bgcolor: isActive
                    ? theme.palette.mode === 'dark'
                      ? 'rgba(255, 242, 0, 0.14)'
                      : 'rgba(12, 47, 83, 0.08)'
                    : 'transparent',
                  color: isActive ? 'text.primary' : 'text.secondary',
                })}
              >
                {label}
              </Box>
            )
          })}
        </Stack>

        <Typography variant="h1" sx={{ fontSize: 21, fontWeight: 800, lineHeight: 1.25 }}>
          บอกเบอร์โทรศัพท์รับเน็ตฟรี
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.25, fontSize: 13 }}>
          พูดทีละชุดได้เลย หรือพิมพ์เบอร์ 10 หลักด้านล่าง
        </Typography>
      </Box>

      {/* Live 3-3-4 Grouped Phone Display (Unified for Voice & Typing) */}
      <Box
        sx={(theme) => ({
          bgcolor: 'background.default',
          border: '2px solid',
          borderColor: errorMsg
            ? 'error.main'
            : isValid
              ? 'success.main'
              : listening
                ? 'success.main'
                : hasDigits
                  ? '#FFC600'
                  : 'divider',
          borderRadius: '14px',
          px: 1.25,
          py: 1.15,
          transition: 'border-color 0.15s ease',
          ...(isValid && {
            bgcolor:
              theme.palette.mode === 'dark'
                ? 'rgba(94, 212, 160, 0.08)'
                : 'rgba(18, 114, 74, 0.05)',
          }),
        })}
      >
        <Stack
          direction="row"
          spacing={1}
          sx={{ alignItems: 'center', justifyContent: 'space-between', mb: 0.85 }}
        >
          <Typography
            variant="caption"
            color={errorMsg ? 'error.main' : 'text.secondary'}
            sx={{ fontWeight: 700, fontSize: 12 }}
          >
            {listening ? 'กำลังรับฟังตัวเลข...' : 'เบอร์มือถือที่รับได้'}
          </Typography>
          <Chip
            size="small"
            icon={isValid ? <CheckCircleIcon sx={{ fontSize: '15px !important' }} /> : undefined}
            label={`${digitsCount}/10 หลัก`}
            color={errorMsg ? 'error' : isValid ? 'success' : 'default'}
            variant={isValid ? 'filled' : 'outlined'}
            sx={{
              height: 22,
              fontSize: 11.5,
              fontWeight: 800,
              fontVariantNumeric: 'tabular-nums',
            }}
          />
        </Stack>

        {/* 10-Digit Grouped Visual Slots: XXX - XXX - XXXX */}
        <Box
          role="img"
          aria-label={
            hasDigits
              ? `เบอร์มือถือปัจจุบัน ${formatPhone(digits)} ครบ ${digitsCount} จาก 10 หลัก`
              : 'ยังไม่ได้กรอกเบอร์มือถือ 0 จาก 10 หลัก'
          }
          sx={{
            display: 'grid',
            gridTemplateColumns:
              'repeat(3, minmax(0, 1fr)) auto repeat(3, minmax(0, 1fr)) auto repeat(4, minmax(0, 1fr))',
            alignItems: 'center',
            gap: { xs: '3px', sm: '5px' },
            maxWidth: 344,
            mx: 'auto',
            py: 0.25,
          }}
        >
          {PHONE_GROUPS.map((group, gIdx) => (
            <Fragment key={gIdx}>
              {gIdx > 0 && (
                <Typography
                  aria-hidden="true"
                  sx={{
                    fontWeight: 800,
                    fontSize: { xs: 15, sm: 18 },
                    color: 'text.secondary',
                    textAlign: 'center',
                    px: '1px',
                    userSelect: 'none',
                  }}
                >
                  -
                </Typography>
              )}
              {group.map((slotIdx) => {
                const confirmedChar = digits[slotIdx] || ''
                const previewChar = previewCombined[slotIdx] || ''
                const isConfirmed = Boolean(confirmedChar)
                const isInterim = !isConfirmed && Boolean(previewChar)
                const isCurrent = slotIdx === digitsCount && digitsCount < 10

                return (
                  <Box
                    key={slotIdx}
                    sx={(theme) => ({
                      minWidth: 0,
                      height: { xs: 36, sm: 42 },
                      borderRadius: '8px',
                      border: '1.5px solid',
                      borderColor:
                        errorMsg && slotIdx === 0
                          ? 'error.main'
                          : isConfirmed
                            ? isValid
                              ? 'success.main'
                              : 'primary.main'
                            : isInterim
                              ? 'success.main'
                              : isCurrent
                                ? '#FFC600'
                                : 'divider',
                      bgcolor: isConfirmed
                        ? theme.palette.mode === 'dark'
                          ? 'rgba(255, 242, 0, 0.14)'
                          : 'rgba(12, 47, 83, 0.07)'
                        : 'background.paper',
                      display: 'grid',
                      placeItems: 'center',
                      fontSize: { xs: 17, sm: 21 },
                      fontWeight: 800,
                      color: isInterim ? 'success.main' : 'text.primary',
                      opacity: isInterim ? 0.85 : 1,
                      fontVariantNumeric: 'tabular-nums',
                      transition: 'border-color 0.12s, background-color 0.12s',
                    })}
                  >
                    {confirmedChar || previewChar || (
                      <Box
                        component="span"
                        sx={{
                          width: 5,
                          height: 5,
                          borderRadius: '50%',
                          bgcolor: isCurrent ? '#FFC600' : 'divider',
                        }}
                      />
                    )}
                  </Box>
                )
              })}
            </Fragment>
          ))}
        </Box>

        {/* Quick Voice Replay / Backspace / Clear Bar when digits exist */}
        {hasDigits && (
          <Stack
            direction="row"
            spacing={0.75}
            sx={{
              mt: 1,
              pt: 0.85,
              borderTop: '1px solid',
              borderColor: 'divider',
              justifyContent: 'space-between',
            }}
          >
            <Button
              size="small"
              variant="outlined"
              startIcon={<VolumeUpIcon fontSize="small" />}
              onClick={onReplayDigits}
              aria-label="ฟังทวนเบอร์มือถือที่กรอกไว้"
              sx={{
                flex: 1,
                minHeight: 34,
                py: 0.35,
                px: 1,
                fontSize: 12.5,
                whiteSpace: 'nowrap',
                borderRadius: '8px',
                borderColor: 'divider',
                color: autoVoice ? 'text.primary' : 'text.secondary',
              }}
            >
              ฟังทวน
            </Button>
            <Button
              size="small"
              variant="outlined"
              startIcon={<BackspaceOutlinedIcon fontSize="small" />}
              onClick={onBackspaceDigit}
              aria-label="ลบตัวเลขล่าสุด 1 หลัก"
              sx={{
                flex: 1,
                minHeight: 34,
                py: 0.35,
                px: 1,
                fontSize: 12.5,
                whiteSpace: 'nowrap',
                borderRadius: '8px',
                borderColor: 'divider',
                color: 'text.primary',
              }}
            >
              ลบ
            </Button>
            <Button
              size="small"
              variant="outlined"
              startIcon={<CloseIcon fontSize="small" />}
              onClick={onClearDigits}
              aria-label="ล้างเบอร์มือถือทั้งหมด"
              sx={{
                flex: 1,
                minHeight: 34,
                py: 0.35,
                px: 1,
                fontSize: 12.5,
                whiteSpace: 'nowrap',
                borderRadius: '8px',
                borderColor: 'divider',
                color: 'text.secondary',
              }}
            >
              ล้าง
            </Button>
          </Stack>
        )}
      </Box>

      {/* Primary Hero Voice Action Card (Voice-First) */}
      <Box>
        <Button
          variant="contained"
          fullWidth
          onClick={onListenPhone}
          aria-label={micLabel}
          aria-pressed={listening}
          sx={(theme) => ({
            minHeight: 112,
            px: 2,
            py: 1.5,
            borderRadius: '14px',
            border: '2px solid',
            borderColor: listening
              ? 'success.main'
              : theme.palette.mode === 'dark'
                ? '#FFF200'
                : '#0C2F53',
            flexDirection: 'column',
            gap: 0.65,
            bgcolor: listening ? 'success.main' : 'primary.main',
            color: listening
              ? theme.palette.success.contrastText
              : theme.palette.primary.contrastText,
            '&:hover': {
              bgcolor: listening ? 'success.main' : 'primary.dark',
            },
          })}
        >
          <Box
            sx={(theme) => ({
              width: 44,
              height: 44,
              borderRadius: '50%',
              bgcolor:
                !listening && theme.palette.mode === 'dark'
                  ? 'rgba(12, 47, 83, 0.16)'
                  : 'rgba(255, 255, 255, 0.2)',
              display: 'grid',
              placeItems: 'center',
            })}
          >
            {listening ? <GraphicEqIcon sx={{ fontSize: 26 }} /> : <MicIcon sx={{ fontSize: 26 }} />}
          </Box>
          <Typography component="span" sx={{ fontSize: 18, fontWeight: 800, lineHeight: 1.25 }}>
            {micLabel}
          </Typography>
          <Typography
            component="span"
            sx={{
              fontSize: 12.5,
              fontWeight: 600,
              opacity: 0.9,
              lineHeight: 1.25,
            }}
          >
            {micHint}
          </Typography>
        </Button>

        {/* Unified Error / Voice Status Feedback */}
        <Box sx={{ minHeight: 22, mt: 0.75, textAlign: 'center' }}>
          {errorMsg ? (
            <Typography
              role="alert"
              sx={{ color: 'error.main', fontWeight: 700, fontSize: 13 }}
            >
              {errorMsg}
            </Typography>
          ) : (
            <Typography
              role="status"
              aria-live="polite"
              variant="caption"
              color={listening ? 'success.main' : 'text.secondary'}
              sx={{
                display: 'block',
                fontSize: 12.5,
                fontWeight: listening ? 700 : 500,
              }}
            >
              {statusMsg || 'เมื่อครบ 10 หลักจากการพูด ระบบจะพาไปหน้ายืนยันให้อัตโนมัติ'}
            </Typography>
          )}
        </Box>
      </Box>

      <Divider sx={{ my: -0.25 }}>
        <Typography variant="caption" color="text.secondary" sx={{ fontSize: 12 }}>
          หรือพิมพ์เบอร์มือถือ
        </Typography>
      </Divider>

      {/* Secondary Fallback: Auto-Formatted Typed Phone Form */}
      <Stack component="form" onSubmit={handleFormSubmit} noValidate spacing={1}>
        <TextField
          label="เบอร์มือถือ 10 หลัก"
          placeholder="081-234-5678"
          size="small"
          value={formatPhone(digits)}
          onChange={(e) => onTypedPhoneChange(e.target.value)}
          error={Boolean(errorMsg)}
          slotProps={{
            htmlInput: {
              inputMode: 'tel',
              autoComplete: 'tel',
              maxLength: 12,
              'aria-label': 'พิมพ์เบอร์มือถือ 10 หลัก',
              style: {
                fontSize: 19,
                fontWeight: 700,
                letterSpacing: 1.5,
                fontVariantNumeric: 'tabular-nums',
              },
            },
          }}
          fullWidth
        />

        <Button
          type="submit"
          variant={isValid ? 'contained' : 'outlined'}
          fullWidth
          disabled={!isValid}
          endIcon={<ArrowForwardIcon />}
          sx={{
            minHeight: 48,
            fontSize: 15.5,
            fontWeight: 800,
            borderRadius: '12px',
            borderWidth: 1.5,
          }}
        >
          {submitLabel}
        </Button>
      </Stack>

      {/* Subtle Demo Utility Strip */}
      <Stack
        sx={{
          mt: 'auto',
          pt: 0.75,
          borderTop: '1px dashed',
          borderColor: 'divider',
          alignItems: 'center',
        }}
      >
        <Button
          variant="text"
          size="small"
          startIcon={<RecordVoiceOverIcon fontSize="small" />}
          onClick={onSimulatePhoneSpeech}
          sx={{ fontSize: 13, py: 0.25, borderRadius: '8px' }}
        >
          ทดลองจำลองการพูดเบอร์ (081-234-5678)
        </Button>
      </Stack>
    </Stack>
  )
}

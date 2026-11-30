import ArrowBackIcon from '@mui/icons-material/ArrowBack'
import ArrowForwardIcon from '@mui/icons-material/ArrowForward'
import CheckCircleIcon from '@mui/icons-material/CheckCircle'
import EditNoteIcon from '@mui/icons-material/EditNote'
import PersonOutlineIcon from '@mui/icons-material/PersonOutlined'
import RefreshIcon from '@mui/icons-material/Refresh'
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Divider,
  IconButton,
  LinearProgress,
  Stack,
  TextField,
  Typography,
} from '@mui/material'

const THAID_COLORS = {
  headerBg: '#15397F',
  cardBg: '#2558B3',
  cardBorder: '#3B6FD0',
  deepNavy: '#0B2454',
  goldAccent: '#FFD43B',
  textDark: '#0F254A',
}

function ThaidEmblem({ size = 40 }) {
  return (
    <Box
      aria-hidden="true"
      sx={{
        width: size,
        height: size,
        borderRadius: `${Math.round(size * 0.24)}px`,
        bgcolor: THAID_COLORS.deepNavy,
        border: '2px solid #FFFFFF',
        display: 'grid',
        placeItems: 'center',
        flexShrink: 0,
      }}
    >
      <svg
        width={Math.round(size * 0.78)}
        height={Math.round(size * 0.78)}
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <rect
          x="3"
          y="4"
          width="30"
          height="28"
          rx="6"
          stroke="#FFD43B"
          strokeWidth="2.2"
          fill="#15397F"
        />
        {/* Thai flag tricolor accent bar */}
        <rect x="6" y="7" width="24" height="2.2" rx="1" fill="#E53935" />
        <rect x="6" y="9.6" width="24" height="2.2" rx="1" fill="#FFFFFF" />
        <rect x="6" y="12.2" width="24" height="2.8" rx="1" fill="#0B2454" />
        <text
          x="18"
          y="26.5"
          textAnchor="middle"
          fill="#FFFFFF"
          fontSize="9.8"
          fontWeight="800"
          fontFamily='"IBM Plex Sans Thai", system-ui, sans-serif'
          letterSpacing="-0.3"
        >
          Tha
          <tspan fill="#FFD43B">ID</tspan>
        </text>
      </svg>
    </Box>
  )
}

export default function ThaidStep({
  isCheckinMode,
  viewMode = 'intro', // 'intro' | 'qr' | 'manual'
  qrDataUrl = '',
  mockRefCode = 'PLGR83',
  mockRemainSec = 60,
  mockTotalSec = 60,
  mockRemainText = '01:00',
  mockExpired = false,
  verifying = false,
  fullName = '',
  nameError = '',
  onOpenThaidQr,
  onCompleteThaid,
  onRefreshThaid,
  onBackToIntro,
  onOpenManual,
  onFullNameChange,
  onSubmitManual,
}) {
  // 1. Official ThaID QR Code Screen (imauth.bora.dopa.go.th style)
  if (viewMode === 'qr') {
    const timerPct = Math.max(0, Math.min(100, (mockRemainSec / mockTotalSec) * 100))
    const isUrgent = mockRemainSec > 0 && mockRemainSec <= 15

    return (
      <Stack useFlexGap sx={{ flex: 1 }} spacing={1.25}>
        <Box
          sx={{
            bgcolor: THAID_COLORS.cardBg,
            color: '#FFFFFF',
            borderRadius: '16px',
            border: `1.5px solid ${THAID_COLORS.cardBorder}`,
            overflow: 'hidden',
          }}
        >
          {/* Top Official DOPA / ThaID Header Bar */}
          <Box
            sx={{
              bgcolor: THAID_COLORS.headerBg,
              px: 2,
              py: 1.25,
              borderBottom: `2px solid ${THAID_COLORS.goldAccent}`,
            }}
          >
            <Stack
              direction="row"
              spacing={1.25}
              sx={{ alignItems: 'center', justifyContent: 'center' }}
            >
              <ThaidEmblem size={42} />
              <Box sx={{ textAlign: 'left' }}>
                <Stack direction="row" spacing={0.65} sx={{ alignItems: 'baseline' }}>
                  <Typography
                    component="h1"
                    sx={{
                      fontSize: 22,
                      fontWeight: 800,
                      lineHeight: 1.15,
                      color: '#FFFFFF',
                    }}
                  >
                    เข้าสู่ระบบ
                  </Typography>
                  <Typography
                    component="span"
                    sx={{
                      fontSize: 15,
                      fontWeight: 800,
                      color: THAID_COLORS.goldAccent,
                      lineHeight: 1.2,
                    }}
                  >
                    ด้วย ThaID
                  </Typography>
                </Stack>
                <Typography
                  sx={{
                    fontSize: 12,
                    fontWeight: 600,
                    color: 'rgba(255, 255, 255, 0.88)',
                    lineHeight: 1.25,
                  }}
                >
                  ระบบยืนยันตัวตนแบบรวมศูนย์ · กรมการปกครอง
                </Typography>
              </Box>
            </Stack>
          </Box>

          {/* Center QR Area + Countdown Timer */}
          <Box sx={{ px: 2, pt: 1.35, pb: 1.5, textAlign: 'center' }}>
            <Typography
              role="timer"
              aria-live="off"
              sx={{
                fontSize: 14,
                fontWeight: 800,
                color: mockExpired || isUrgent ? THAID_COLORS.goldAccent : '#FFFFFF',
                fontVariantNumeric: 'tabular-nums',
                mb: 0.6,
              }}
            >
              {mockExpired ? 'คิวอาร์โค้ดหมดเวลาแล้ว' : `หมดเวลาใน : ${mockRemainText}`}
            </Typography>

            <LinearProgress
              variant="determinate"
              value={timerPct}
              aria-hidden="true"
              sx={{
                width: 196,
                mx: 'auto',
                height: 4,
                borderRadius: '99px',
                mb: 1.25,
                bgcolor: 'rgba(255, 255, 255, 0.24)',
                '& .MuiLinearProgress-bar': {
                  borderRadius: '99px',
                  bgcolor: isUrgent ? THAID_COLORS.goldAccent : '#FFFFFF',
                },
              }}
            />

            {/* White QR Frame with Real Dynamic QR + Centered ThaID Emblem */}
            <Box
              aria-label={`คิวอาร์โค้ดยืนยันตัวตน ThaID หมายเลขอ้างอิง ${mockRefCode}`}
              sx={{
                position: 'relative',
                width: 196,
                height: 196,
                mx: 'auto',
                p: '8px',
                bgcolor: '#FFFFFF',
                borderRadius: '12px',
                border: '2px solid #FFFFFF',
                display: 'grid',
                placeItems: 'center',
                overflow: 'hidden',
              }}
            >
              {qrDataUrl ? (
                <Box
                  component="img"
                  src={qrDataUrl}
                  alt={`QR Code ThaID หมายเลขอ้างอิง ${mockRefCode}`}
                  sx={{
                    width: '100%',
                    height: '100%',
                    display: 'block',
                    opacity: mockExpired ? 0.18 : 1,
                  }}
                />
              ) : (
                <CircularProgress size={30} sx={{ color: THAID_COLORS.headerBg }} />
              )}

              {qrDataUrl && !mockExpired && (
                <Box
                  aria-hidden="true"
                  sx={{
                    position: 'absolute',
                    width: 40,
                    height: 40,
                    borderRadius: '9px',
                    bgcolor: '#FFFFFF',
                    p: '3px',
                    display: 'grid',
                    placeItems: 'center',
                  }}
                >
                  <ThaidEmblem size={34} />
                </Box>
              )}

              {mockExpired && (
                <Stack
                  spacing={0.75}
                  sx={{
                    position: 'absolute',
                    inset: 0,
                    bgcolor: 'rgba(255, 255, 255, 0.92)',
                    alignItems: 'center',
                    justifyContent: 'center',
                    p: 1.5,
                  }}
                >
                  <Typography sx={{ fontSize: 13, fontWeight: 800, color: THAID_COLORS.textDark }}>
                    QR หมดอายุแล้ว
                  </Typography>
                  <Button
                    variant="contained"
                    size="small"
                    startIcon={<RefreshIcon />}
                    onClick={onRefreshThaid}
                    sx={{
                      borderRadius: '10px',
                      bgcolor: THAID_COLORS.headerBg,
                      color: '#FFFFFF',
                      fontWeight: 800,
                      '&:hover': { bgcolor: THAID_COLORS.deepNavy },
                    }}
                  >
                    สร้าง QR ใหม่
                  </Button>
                </Stack>
              )}
            </Box>

            <Typography
              sx={{
                fontSize: 12.5,
                fontWeight: 600,
                color: 'rgba(255, 255, 255, 0.92)',
                mt: 1,
              }}
            >
              เปิดแอป ThaID แล้วสแกน QR Code ด้านบนเพื่อยืนยันตัวตน
            </Typography>
          </Box>

          {/* Reference Code Bar & Official DOPA Footer */}
          <Box
            sx={{
              borderTop: '1px solid rgba(255, 255, 255, 0.28)',
              bgcolor: 'rgba(11, 36, 84, 0.24)',
              px: 1.75,
              py: 1,
            }}
          >
            <Stack
              direction="row"
              spacing={0.5}
              sx={{ alignItems: 'center', justifyContent: 'space-between', mb: 0.65 }}
            >
              <Typography sx={{ fontSize: 12.5, fontWeight: 700, color: 'rgba(255,255,255,0.9)' }}>
                หมายเลขอ้างอิง :
              </Typography>
              <Stack direction="row" spacing={0.5} sx={{ alignItems: 'center' }}>
                <Box
                  component="code"
                  sx={{
                    px: 1,
                    py: 0.2,
                    borderRadius: '6px',
                    bgcolor: 'rgba(255, 255, 255, 0.16)',
                    color: THAID_COLORS.goldAccent,
                    fontSize: 13.5,
                    fontWeight: 800,
                    letterSpacing: 1.2,
                  }}
                >
                  {mockRefCode}
                </Box>
                <IconButton
                  size="small"
                  onClick={onRefreshThaid}
                  aria-label="สร้างคิวอาร์โค้ดและหมายเลขอ้างอิงใหม่"
                  title="สร้าง QR ใหม่"
                  sx={{ color: '#FFFFFF', p: 0.4 }}
                >
                  <RefreshIcon sx={{ fontSize: 17 }} />
                </IconButton>
              </Stack>
            </Stack>

            <Typography
              sx={{
                fontSize: 11.5,
                fontWeight: 600,
                textAlign: 'center',
                color: 'rgba(255, 255, 255, 0.9)',
                lineHeight: 1.5,
              }}
            >
              คิวอาร์โค้ดนี้เป็นสิ่งยืนยันตัวตนทางดิจิทัล ออกให้โดย
              <br />
              กรมการปกครอง กระทรวงมหาดไทย
            </Typography>

            <Stack
              direction="row"
              sx={{ justifyContent: 'space-between', alignItems: 'center', mt: 0.45 }}
            >
              <Typography sx={{ fontSize: 10.5, color: 'rgba(255, 255, 255, 0.68)' }}>
                imauth.bora.dopa.go.th
              </Typography>
              <Typography sx={{ fontSize: 10.5, color: 'rgba(255, 255, 255, 0.68)' }}>
                v.1.5.2
              </Typography>
            </Stack>
          </Box>
        </Box>

        <Stack useFlexGap spacing={1} sx={{ mt: 'auto' }}>
          <Button
            variant="contained"
            fullWidth
            disabled={verifying}
            startIcon={
              verifying ? (
                <CircularProgress size={18} color="inherit" />
              ) : (
                <CheckCircleIcon />
              )
            }
            onClick={onCompleteThaid}
            sx={{
              minHeight: 54,
              fontSize: 17,
              fontWeight: 800,
              borderRadius: '14px',
              bgcolor: '#12724A',
              color: '#FFFFFF',
              '&:hover': { bgcolor: '#0D5A39' },
            }}
          >
            {verifying ? 'กำลังยืนยันตัวตน...' : 'สแกนเสร็จแล้ว'}
          </Button>

          <Button
            variant="outlined"
            fullWidth
            disabled={verifying}
            startIcon={<ArrowBackIcon />}
            onClick={onBackToIntro}
            sx={{
              minHeight: 46,
              fontSize: 15,
              fontWeight: 700,
              borderWidth: 1.5,
              borderRadius: '12px',
            }}
          >
            ย้อนกลับ
          </Button>
        </Stack>
      </Stack>
    )
  }

  // 2. Manual Full Name Fallback (No ThaID)
  if (viewMode === 'manual') {
    const trimmedPreview = fullName.trim().replace(/\s+/g, ' ')

    return (
      <Stack
        component="form"
        onSubmit={onSubmitManual}
        noValidate
        useFlexGap
        sx={{ flex: 1 }}
        spacing={1.75}
      >
        <Box sx={{ textAlign: 'center', pt: 0.5 }}>
          <Box
            sx={(theme) => ({
              width: 56,
              height: 56,
              borderRadius: '14px',
              mx: 'auto',
              mb: 1,
              display: 'grid',
              placeItems: 'center',
              bgcolor:
                theme.palette.mode === 'dark'
                  ? 'rgba(255, 242, 0, 0.14)'
                  : 'rgba(12, 47, 83, 0.08)',
              color: 'primary.main',
            })}
          >
            <PersonOutlineIcon sx={{ fontSize: 32 }} aria-hidden="true" />
          </Box>
          <Typography variant="h1" sx={{ fontSize: 21, fontWeight: 800, mb: 0.35 }}>
            กรอกชื่อ-นามสกุล
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ fontSize: 13.5 }}>
            สำหรับผู้ที่ยังไม่มีแอป ThaID ชื่อนี้จะแสดงบนใบเกียรติบัตรของคุณ
          </Typography>
        </Box>

        <Box
          sx={{
            bgcolor: 'background.default',
            border: '1.5px solid',
            borderColor: 'divider',
            borderRadius: '16px',
            p: 2,
          }}
        >
          <TextField
            label="ชื่อ-นามสกุล (ภาษาไทย)"
            placeholder="เช่น สมชาย ใจดี"
            helperText="กรุณาเว้นวรรคระหว่างชื่อและนามสกุล"
            value={fullName}
            onChange={(e) => onFullNameChange(e.target.value)}
            autoComplete="name"
            autoFocus
            required
            fullWidth
            slotProps={{
              htmlInput: {
                style: { fontSize: 18, fontWeight: 600 },
              },
            }}
          />

          {trimmedPreview && (
            <Box
              sx={{
                mt: 1.25,
                px: 1.25,
                py: 0.85,
                borderRadius: '10px',
                bgcolor: 'background.paper',
                border: '1px solid',
                borderColor: 'divider',
              }}
            >
              <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                ตัวอย่างชื่อที่จะพิมพ์บนใบเกียรติบัตร
              </Typography>
              <Typography sx={{ fontSize: 16, fontWeight: 800, mt: 0.15 }}>
                {trimmedPreview}
              </Typography>
            </Box>
          )}

          {nameError && (
            <Alert severity="warning" sx={{ mt: 1.5, borderRadius: '12px' }}>
              {nameError}
            </Alert>
          )}
        </Box>

        <Stack useFlexGap spacing={1} sx={{ mt: 'auto' }}>
          <Button
            type="submit"
            variant="contained"
            fullWidth
            endIcon={<ArrowForwardIcon />}
            sx={{ minHeight: 54, fontSize: 17, fontWeight: 800, borderRadius: '14px' }}
          >
            ยืนยันชื่อและดำเนินการต่อ
          </Button>

          <Button
            type="button"
            variant="outlined"
            fullWidth
            startIcon={<ArrowBackIcon />}
            onClick={onBackToIntro}
            sx={{
              minHeight: 46,
              fontSize: 15,
              fontWeight: 700,
              borderWidth: 1.5,
              borderRadius: '12px',
            }}
          >
            กลับไปหน้า ThaID
          </Button>
        </Stack>
      </Stack>
    )
  }

  // 0. Intro Screen: Clean Minimal Gateway (Heading + 2 Centered Buttons)
  return (
    <Stack
      useFlexGap
      spacing={2.5}
      sx={{
        flex: 1,
        justifyContent: 'center',
        py: 2,
      }}
    >
      {/* Page Title */}
      <Box sx={{ textAlign: 'center' }}>
        <Typography variant="h1" sx={{ fontSize: 23, fontWeight: 800, lineHeight: 1.3 }}>
          ยืนยันตัวตนด้วย ThaID
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5, fontSize: 14 }}>
          {isCheckinMode
            ? 'เพื่อยืนยันสิทธิ์ Check-in และออกใบเกียรติบัตร'
            : 'เพื่อดึงชื่อ-นามสกุลลงใบเกียรติบัตรอัตโนมัติ'}
        </Typography>
      </Box>

      {/* 2 Centered Action Buttons */}
      <Stack useFlexGap spacing={1.5}>
        <Button
          variant="contained"
          fullWidth
          onClick={onOpenThaidQr}
          aria-label="เข้าสู่ระบบด้วย ThaID เพื่อเปิดหน้าสแกนคิวอาร์โค้ด"
          sx={(theme) => ({
            minHeight: 62,
            px: 2.25,
            borderRadius: '14px',
            bgcolor: THAID_COLORS.headerBg,
            color: '#FFFFFF',
            border: '2px solid',
            borderColor:
              theme.palette.mode === 'dark' ? THAID_COLORS.goldAccent : THAID_COLORS.headerBg,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            fontSize: 17.5,
            fontWeight: 800,
            '&:hover': {
              bgcolor: THAID_COLORS.cardBg,
            },
          })}
        >
          <ThaidEmblem size={34} />
          <span>เข้าสู่ระบบด้วย ThaID</span>
          <ArrowForwardIcon />
        </Button>

        <Divider>
          <Typography variant="caption" color="text.secondary" sx={{ fontSize: 12.5 }}>
            หรือ
          </Typography>
        </Divider>

        <Button
          variant="outlined"
          fullWidth
          startIcon={<EditNoteIcon />}
          onClick={onOpenManual}
          sx={{
            minHeight: 52,
            fontSize: 15.5,
            fontWeight: 700,
            borderWidth: 1.5,
            borderRadius: '14px',
            borderColor: 'divider',
            color: 'text.primary',
            bgcolor: 'background.default',
            '&:hover': {
              borderWidth: 1.5,
              borderColor: 'primary.main',
            },
          }}
        >
          ยังไม่มี ThaID · กรอกชื่อ-นามสกุลแทน
        </Button>
      </Stack>
    </Stack>
  )
}

import { useCallback, useEffect, useRef, useState } from 'react'
import { useLocation, useOutletContext } from 'react-router-dom'
import QRCode from 'qrcode'
import ThaidStep from '../../components/student/ThaidStep'
import { authenticateWithThaid } from '../../services/authService'
import { fmtMMSS } from '../../utils/formatters'

const THAID_MOCK_TTL_SEC = 60

function generateRefCode() {
  const letters = 'ABCDEFGHJKLMNPQRSTUVWXYZ'
  const digits = '0123456789'
  let out = ''
  for (let i = 0; i < 4; i += 1) {
    out += letters[Math.floor(Math.random() * letters.length)]
  }
  for (let i = 0; i < 2; i += 1) {
    out += digits[Math.floor(Math.random() * digits.length)]
  }
  return out
}

export default function StudentThaidPage() {
  const { isCheckinMode, voice, setStudentName, goToStep } = useOutletContext()
  const location = useLocation()

  // 'intro' (button to start ThaID) | 'qr' (imauth ThaID QR) | 'manual' (no ThaID)
  const [viewMode, setViewMode] = useState('intro')
  const [mockRefCode, setMockRefCode] = useState(() => generateRefCode())
  const [mockRemainSec, setMockRemainSec] = useState(THAID_MOCK_TTL_SEC)
  const [qrDataUrl, setQrDataUrl] = useState('')
  const [verifying, setVerifying] = useState(false)

  const [fullName, setFullName] = useState('')
  const [nameError, setNameError] = useState('')

  const initialLocationKeyRef = useRef(location.key)

  const startThaidSession = useCallback(() => {
    setMockRefCode(generateRefCode())
    setMockRemainSec(THAID_MOCK_TTL_SEC)
    setVerifying(false)
  }, [])

  // Reset back to ThaID intro screen if user taps the top "2. ThaID" step pill again
  useEffect(() => {
    if (location.key !== initialLocationKeyRef.current) {
      initialLocationKeyRef.current = location.key
      setViewMode('intro')
      setNameError('')
      setVerifying(false)
    }
  }, [location.key])

  // Generate a genuine high-ECC QR code whenever on QR view / ref code refreshes
  useEffect(() => {
    if (viewMode !== 'qr') return undefined
    let active = true
    const payload = `https://imauth.bora.dopa.go.th/api/v2/oauth2/auth/?ref=${mockRefCode}&service=certify`
    QRCode.toDataURL(payload, {
      width: 240,
      margin: 1,
      errorCorrectionLevel: 'H',
      color: {
        dark: '#0B2454',
        light: '#FFFFFF',
      },
    })
      .then((url) => {
        if (active) setQrDataUrl(url)
      })
      .catch(() => {
        if (active) setQrDataUrl('')
      })
    return () => {
      active = false
    }
  }, [mockRefCode, viewMode])

  // Live 1-second countdown timer on ThaID QR screen
  useEffect(() => {
    if (viewMode !== 'qr' || mockRemainSec <= 0) return undefined
    const timer = setInterval(() => {
      setMockRemainSec((prev) => Math.max(0, prev - 1))
    }, 1000)
    return () => clearInterval(timer)
  }, [mockRemainSec, viewMode])

  const handleOpenThaidQr = () => {
    startThaidSession()
    setViewMode('qr')
    if (voice.autoVoice) {
      voice.speak(
        'กรุณาสแกนคิวอาร์โค้ดด้วยแอป ไทยไอดี เมื่อสแกนเสร็จแล้ว กดปุ่ม สแกนเสร็จแล้ว ด้านล่าง',
      )
    }
  }

  const handleCompleteThaid = async () => {
    if (verifying) return
    setVerifying(true)
    try {
      const res = await authenticateWithThaid()
      if (res.ok && res.user?.fullName) {
        setStudentName(res.user.fullName)
      }
      goToStep(2)
    } finally {
      setVerifying(false)
    }
  }

  const handleOpenManual = () => {
    setViewMode('manual')
    setNameError('')
    if (voice.autoVoice) {
      voice.speak('กรุณากรอกชื่อและนามสกุล เพื่อดำเนินการต่อ')
    }
  }

  const handleBackToIntro = () => {
    setViewMode('intro')
    setNameError('')
    setVerifying(false)
  }

  const handleFullNameChange = (value) => {
    setFullName(value)
    if (nameError) setNameError('')
  }

  const handleSubmitManual = (e) => {
    e.preventDefault()
    const normalized = fullName.trim().replace(/\s+/g, ' ')
    if (!normalized) {
      const msg = 'กรุณากรอกชื่อ-นามสกุลก่อนดำเนินการต่อ'
      setNameError(msg)
      if (voice.autoVoice) voice.speak(msg)
      return
    }
    if (normalized.split(' ').length < 2) {
      const msg = 'กรุณากรอกทั้งชื่อและนามสกุล (เว้นวรรคระหว่างชื่อกับนามสกุล)'
      setNameError(msg)
      if (voice.autoVoice) voice.speak(msg)
      return
    }

    setNameError('')
    setStudentName(normalized)
    goToStep(2)
  }

  return (
    <ThaidStep
      isCheckinMode={isCheckinMode}
      viewMode={viewMode}
      qrDataUrl={qrDataUrl}
      mockRefCode={mockRefCode}
      mockRemainSec={mockRemainSec}
      mockTotalSec={THAID_MOCK_TTL_SEC}
      mockRemainText={fmtMMSS(mockRemainSec)}
      mockExpired={mockRemainSec <= 0}
      verifying={verifying}
      fullName={fullName}
      nameError={nameError}
      onOpenThaidQr={handleOpenThaidQr}
      onCompleteThaid={handleCompleteThaid}
      onRefreshThaid={startThaidSession}
      onBackToIntro={handleBackToIntro}
      onOpenManual={handleOpenManual}
      onFullNameChange={handleFullNameChange}
      onSubmitManual={handleSubmitManual}
    />
  )
}

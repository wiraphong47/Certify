import { useCallback, useEffect, useRef, useState } from 'react'
import { useLocation, useOutletContext } from 'react-router-dom'
import CarrierQuadrantStep from '../../components/student/CarrierQuadrantStep'
import PhoneStep from '../../components/student/PhoneStep'
import SwipeConfirmStep from '../../components/student/SwipeConfirmStep'
import { useSwipe } from '../../hooks/useSwipe'
import { formatPhone, isValidThaiPhone } from '../../utils/formatters'
import { CARRIER_SPEECH, digitsOf, spellPhoneDigits } from '../../utils/thaiSpeech'

const CLEAR_CMD_RE = /ล้าง|เริ่มใหม่|เอาใหม่|เคลียร์/
const BACKSPACE_CMD_RE = /ลบ|ถอย|ย้อน/

export default function StudentPhonePage() {
  const {
    steps,
    currentStep,
    voice,
    phone,
    setPhone,
    carrier,
    setCarrier,
    setSkippedNet,
    goToStep,
  } = useOutletContext()

  const location = useLocation()

  const [phoneSubStep, setPhoneSubStep] = useState('say') // 'say' | 'conf' | 'car'
  const [digits, setDigits] = useState(() => String(phone || '').replace(/\D/g, '').slice(0, 10))
  const [interimDigits, setInterimDigits] = useState('')
  const [errorMsg, setErrorMsg] = useState('')
  const [statusMsg, setStatusMsg] = useState('')
  const [micPrompting, setMicPrompting] = useState(false)

  const swipeHeadingRef = useRef(null)
  const lastAnnouncedTokenRef = useRef(null)
  const mountedRef = useRef(true)
  const micPendingRef = useRef(false)
  const micPromptTimerRef = useRef(null)
  const confirmTimerRef = useRef(null)
  const onSpokenPhoneRef = useRef(null)
  const inputMethodRef = useRef('voice') // 'voice' | 'typing'
  const noDigitRetriesRef = useRef(0)

  const {
    autoVoice,
    listening,
    speechSupported,
    listen: voiceListen,
    speak: voiceSpeak,
    stop: voiceStop,
    stopMic: voiceStopMic,
  } = voice

  const stateRef = useRef({
    phoneSubStep,
    digits,
    autoVoice,
    speechSupported,
  })
  useEffect(() => {
    stateRef.current = {
      phoneSubStep,
      digits,
      autoVoice,
      speechSupported,
    }
  }, [autoVoice, digits, phoneSubStep, speechSupported])

  const cancelMicPrompt = useCallback(() => {
    micPendingRef.current = false
    setMicPrompting(false)
    if (micPromptTimerRef.current) {
      clearTimeout(micPromptTimerRef.current)
      micPromptTimerRef.current = null
    }
  }, [])

  const clearConfirmTimer = useCallback(() => {
    if (confirmTimerRef.current) {
      clearTimeout(confirmTimerRef.current)
      confirmTimerRef.current = null
    }
  }, [])

  // Cleanup ONLY on unmount using stable callbacks
  useEffect(() => {
    mountedRef.current = true
    return () => {
      mountedRef.current = false
      cancelMicPrompt()
      clearConfirmTimer()
      voiceStopMic()
    }
  }, [cancelMicPrompt, clearConfirmTimer, voiceStopMic])

  useEffect(() => {
    if (phoneSubStep === 'conf') {
      swipeHeadingRef.current?.focus()
    }
  }, [phoneSubStep, phone])

  const startPhoneListening = useCallback(() => {
    if (!mountedRef.current || stateRef.current.phoneSubStep !== 'say') return
    setErrorMsg('')
    setInterimDigits('')
    voiceListen({
      onStatus: (msg) => {
        if (mountedRef.current) setStatusMsg(msg)
      },
      onInterim: (interim) => {
        if (!mountedRef.current) return
        const heard = digitsOf(interim)
        setInterimDigits(heard)
        setStatusMsg(heard ? `กำลังฟัง: ${formatPhone(heard)}` : `กำลังฟัง: "${interim}"`)
      },
      onError: () => {
        if (mountedRef.current) setInterimDigits('')
      },
      onResult: (transcript) => {
        if (mountedRef.current) {
          setInterimDigits('')
          onSpokenPhoneRef.current?.(transcript)
        }
      },
    })
  }, [voiceListen])

  const reopenMicIfNeeded = useCallback(() => {
    const cur = stateRef.current
    if (
      mountedRef.current &&
      cur.autoVoice &&
      cur.speechSupported &&
      cur.phoneSubStep === 'say' &&
      cur.digits.length < 10
    ) {
      startPhoneListening()
    }
  }, [startPhoneListening])

  const proceedToConfirm = useCallback(
    (validDigits, method = 'voice') => {
      cancelMicPrompt()
      clearConfirmTimer()
      voiceStopMic()
      inputMethodRef.current = method
      stateRef.current.digits = validDigits
      stateRef.current.phoneSubStep = 'conf'
      setDigits(validDigits)
      setPhone(validDigits)
      setInterimDigits('')
      setErrorMsg('')
      setStatusMsg('')
      setPhoneSubStep('conf')
      if (stateRef.current.autoVoice) {
        voiceSpeak(
          `เบอร์ ${spellPhoneDigits(validDigits)} ถูกต้องไหม ปัดขวาเพื่อยืนยัน ปัดซ้ายเพื่อแก้ไข`,
        )
      }
    },
    [cancelMicPrompt, clearConfirmTimer, setPhone, voiceSpeak, voiceStopMic],
  )

  const scheduleConfirm = useCallback(
    (validDigits, method = 'voice') => {
      clearConfirmTimer()
      confirmTimerRef.current = setTimeout(() => {
        confirmTimerRef.current = null
        if (mountedRef.current && stateRef.current.phoneSubStep === 'say') {
          proceedToConfirm(validDigits, method)
        }
      }, 350)
    },
    [clearConfirmTimer, proceedToConfirm],
  )

  const handleSpokenPhone = useCallback(
    (transcript) => {
      if (!mountedRef.current || stateRef.current.phoneSubStep !== 'say') return
      cancelMicPrompt()
      setInterimDigits('')
      const d = digitsOf(transcript)
      const rawLower = String(transcript || '').trim().toLowerCase()

      // Support natural voice editing commands when no digits were spoken
      if (!d) {
        if (CLEAR_CMD_RE.test(rawLower)) {
          noDigitRetriesRef.current = 0
          stateRef.current.digits = ''
          setDigits('')
          setPhone('')
          setErrorMsg('')
          const msg = 'ล้างเบอร์แล้ว พูดใหม่ตั้งแต่เลข 0 ได้เลย'
          setStatusMsg(msg)
          if (stateRef.current.autoVoice) {
            voiceSpeak('ล้างเบอร์แล้ว พูดใหม่ตั้งแต่เลขศูนย์ได้เลย', { onEnd: reopenMicIfNeeded })
          }
          return
        }

        if (BACKSPACE_CMD_RE.test(rawLower)) {
          noDigitRetriesRef.current = 0
          const prev = stateRef.current.digits
          const next = prev.slice(0, -1)
          stateRef.current.digits = next
          setDigits(next)
          setPhone(next)
          setErrorMsg('')
          const msg =
            next.length === 0
              ? 'ลบหมดแล้ว พูดเบอร์ใหม่ตั้งแต่เลข 0 ได้เลย'
              : `ลบเลขล่าสุดแล้ว ตอนนี้มี ${next.length}/10 หลัก พูดต่อได้เลย`
          setStatusMsg(msg)
          if (stateRef.current.autoVoice) {
            const speech =
              next.length === 0
                ? 'ลบหมดแล้ว พูดเบอร์ใหม่ตั้งแต่เลขศูนย์ได้เลย'
                : `ลบเลขล่าสุดแล้ว ตอนนี้มี ${spellPhoneDigits(next)} เหลืออีก ${10 - next.length} หลัก พูดต่อได้เลย`
            voiceSpeak(speech, { onEnd: reopenMicIfNeeded })
          }
          return
        }

        noDigitRetriesRef.current += 1
        const msg = 'ไม่ได้ยินตัวเลข ลองพูดทีละชุด เช่น ศูนย์ แปด หนึ่ง'
        setStatusMsg(msg)
        if (stateRef.current.autoVoice) {
          voiceSpeak(msg, {
            onEnd: noDigitRetriesRef.current <= 1 ? reopenMicIfNeeded : undefined,
          })
        }
        return
      }

      noDigitRetriesRef.current = 0
      const currentDigits = stateRef.current.digits

      // If user spoke a complete 10+ digit number in one breath, replace cleanly;
      // otherwise accumulate chunk-by-chunk (e.g., "081" -> "234" -> "5678")
      const nextDigits =
        d.length >= 10 || currentDigits.length >= 10
          ? d.slice(0, 10)
          : `${currentDigits}${d}`.slice(0, 10)

      // Validate Thai mobile prefix immediately so users never waste 10 digits on a missed '0'
      if (nextDigits[0] !== '0') {
        stateRef.current.digits = ''
        setDigits('')
        setPhone('')
        const err = 'เบอร์มือถือต้องขึ้นต้นด้วยเลข 0 (เช่น 08x, 09x, 06x) กรุณาเริ่มพูดตั้งแต่เลข 0'
        setErrorMsg(err)
        setStatusMsg('')
        if (stateRef.current.autoVoice) {
          voiceSpeak('เบอร์มือถือต้องขึ้นต้นด้วยเลขศูนย์ กรุณาเริ่มพูดใหม่ตั้งแต่เลขศูนย์', {
            onEnd: reopenMicIfNeeded,
          })
        }
        return
      }

      stateRef.current.digits = nextDigits
      setDigits(nextDigits)
      setPhone(nextDigits)
      setErrorMsg('')

      if (nextDigits.length === 10) {
        setStatusMsg(`ได้ยินครบ 10 หลักแล้ว (${formatPhone(nextDigits)}) กำลังไปหน้ายืนยัน...`)
        scheduleConfirm(nextDigits, 'voice')
        return
      }

      const remain = 10 - nextDigits.length
      setStatusMsg(`ได้ยิน ${formatPhone(d)} · ครบ ${nextDigits.length}/10 หลัก (พูดต่ออีก ${remain} หลักได้เลย)`)
      if (stateRef.current.autoVoice) {
        voiceSpeak(`ได้ยิน ${spellPhoneDigits(d)} เหลืออีก ${remain} หลัก พูดต่อได้เลย`, {
          onEnd: reopenMicIfNeeded,
        })
      }
    },
    [cancelMicPrompt, reopenMicIfNeeded, scheduleConfirm, setPhone, voiceSpeak],
  )

  useEffect(() => {
    onSpokenPhoneRef.current = handleSpokenPhone
  }, [handleSpokenPhone])

  // Announce step & reset sub-step cleanly whenever arriving via goToStep
  const announceToken = location.state?.announceToken
  useEffect(() => {
    if (!announceToken || lastAnnouncedTokenRef.current === announceToken) return
    lastAnnouncedTokenRef.current = announceToken

    cancelMicPrompt()
    clearConfirmTimer()
    noDigitRetriesRef.current = 0
    stateRef.current.phoneSubStep = 'say'

    setPhoneSubStep('say')
    setInterimDigits('')
    setErrorMsg('')
    setStatusMsg('')

    if (!stateRef.current.autoVoice) return

    voiceSpeak(currentStep.vo, {
      promptKey: currentStep.promptKey,
      onEnd: reopenMicIfNeeded,
    })
  }, [
    announceToken,
    cancelMicPrompt,
    clearConfirmTimer,
    currentStep.promptKey,
    currentStep.vo,
    reopenMicIfNeeded,
    voiceSpeak,
  ])

  const handleTogglePhoneListen = useCallback(() => {
    clearConfirmTimer()
    if (listening || micPendingRef.current) {
      cancelMicPrompt()
      voiceStop()
      setInterimDigits('')
      setStatusMsg('หยุดรับฟังแล้ว')
      return
    }

    setErrorMsg('')
    setInterimDigits('')
    noDigitRetriesRef.current = 0

    // If 10 digits are already filled and user taps mic, start fresh for voice re-entry
    if (stateRef.current.digits.length >= 10) {
      stateRef.current.digits = ''
      setDigits('')
      setPhone('')
    }

    if (!autoVoice) {
      startPhoneListening()
      return
    }

    cancelMicPrompt()
    micPendingRef.current = true
    setMicPrompting(true)
    setStatusMsg('พูดได้เลยครับ...')

    const beginListening = () => {
      if (!micPendingRef.current || !mountedRef.current) return
      cancelMicPrompt()
      startPhoneListening()
    }

    voiceSpeak('พูดได้เลยครับ', {
      onEnd: () => {
        if (!micPendingRef.current || !mountedRef.current) return
        if (micPromptTimerRef.current) clearTimeout(micPromptTimerRef.current)
        micPromptTimerRef.current = setTimeout(beginListening, 250)
      },
    })
    micPromptTimerRef.current = setTimeout(beginListening, 2500)
  }, [
    autoVoice,
    cancelMicPrompt,
    clearConfirmTimer,
    listening,
    setPhone,
    startPhoneListening,
    voiceSpeak,
    voiceStop,
  ])

  const handleTypedPhoneChange = useCallback(
    (rawVal) => {
      cancelMicPrompt()
      clearConfirmTimer()
      voiceStopMic()
      const clean = String(rawVal || '').replace(/\D/g, '').slice(0, 10)
      stateRef.current.digits = clean
      setDigits(clean)
      setPhone(clean)
      setInterimDigits('')
      setStatusMsg('')

      if (clean.length > 0 && clean[0] !== '0') {
        setErrorMsg('เบอร์มือถือไทยต้องขึ้นต้นด้วยเลข 0 (เช่น 08x, 09x, 06x)')
      } else {
        setErrorMsg('')
      }
    },
    [cancelMicPrompt, clearConfirmTimer, setPhone, voiceStopMic],
  )

  const handleBackspaceDigit = useCallback(() => {
    cancelMicPrompt()
    clearConfirmTimer()
    voiceStopMic()
    const next = stateRef.current.digits.slice(0, -1)
    stateRef.current.digits = next
    setDigits(next)
    setPhone(next)
    setInterimDigits('')
    setStatusMsg('')
    if (next.length > 0 && next[0] !== '0') {
      setErrorMsg('เบอร์มือถือไทยต้องขึ้นต้นด้วยเลข 0 (เช่น 08x, 09x, 06x)')
    } else {
      setErrorMsg('')
    }
  }, [cancelMicPrompt, clearConfirmTimer, setPhone, voiceStopMic])

  const handleClearDigits = useCallback(() => {
    cancelMicPrompt()
    clearConfirmTimer()
    voiceStopMic()
    stateRef.current.digits = ''
    setDigits('')
    setPhone('')
    setInterimDigits('')
    setErrorMsg('')
    setStatusMsg('')
  }, [cancelMicPrompt, clearConfirmTimer, setPhone, voiceStopMic])

  const handleReplayDigits = useCallback(() => {
    const cur = stateRef.current.digits
    if (!cur) return
    cancelMicPrompt()
    voiceStopMic()
    if (!stateRef.current.autoVoice) {
      setStatusMsg('เปิดปุ่ม "เสียงเปิด" ด้านบนก่อนเพื่อฟังทวนเบอร์')
      return
    }
    const text =
      cur.length < 10
        ? `เบอร์ตอนนี้คือ ${spellPhoneDigits(cur)} เหลืออีก ${10 - cur.length} หลัก`
        : `เบอร์ตอนนี้คือ ${spellPhoneDigits(cur)}`
    setStatusMsg(`กำลังอ่านทวน: ${formatPhone(cur)}`)
    voiceSpeak(text)
  }, [cancelMicPrompt, voiceSpeak, voiceStopMic])

  const handleSubmitTypedPhone = useCallback(() => {
    cancelMicPrompt()
    clearConfirmTimer()
    voiceStopMic()
    const cur = stateRef.current.digits
    if (!cur) {
      const err = 'กรุณาพูดหรือพิมพ์เบอร์มือถือ 10 หลัก'
      setErrorMsg(err)
      if (stateRef.current.autoVoice) voiceSpeak(err)
      return
    }
    if (cur[0] !== '0') {
      const err = 'เบอร์มือถือไทยต้องขึ้นต้นด้วยเลข 0 (เช่น 08x, 09x, 06x)'
      setErrorMsg(err)
      if (stateRef.current.autoVoice) voiceSpeak('เบอร์มือถือต้องขึ้นต้นด้วยเลขศูนย์')
      return
    }
    if (!isValidThaiPhone(cur)) {
      const remain = 10 - cur.length
      const err = `กรุณากรอกเบอร์ให้ครบ 10 หลัก (ขาดอีก ${remain} หลัก)`
      setErrorMsg(err)
      if (stateRef.current.autoVoice) voiceSpeak(`เบอร์ยังไม่ครบสิบหลัก ขาดอีก ${remain} หลัก`)
      return
    }
    proceedToConfirm(cur, 'typing')
  }, [cancelMicPrompt, clearConfirmTimer, proceedToConfirm, voiceSpeak, voiceStopMic])

  const handlePhoneEdit = useCallback(() => {
    cancelMicPrompt()
    clearConfirmTimer()
    noDigitRetriesRef.current = 0
    stateRef.current.phoneSubStep = 'say'
    setPhoneSubStep('say')
    setErrorMsg('')
    setInterimDigits('')

    if (inputMethodRef.current === 'voice') {
      stateRef.current.digits = ''
      setDigits('')
      setPhone('')
      setStatusMsg('พูดเบอร์ใหม่ได้เลย...')
      if (stateRef.current.autoVoice) {
        voiceSpeak('พูดเบอร์ใหม่ได้เลย', {
          promptKey: 'phone_edit',
          onEnd: reopenMicIfNeeded,
        })
      }
      return
    }

    setStatusMsg('แก้ไขตัวเลขที่ต้องการ แล้วกดตรวจสอบและยืนยันเบอร์')
    if (stateRef.current.autoVoice) {
      voiceSpeak('แก้ไขเบอร์มือถือได้เลย')
    }
  }, [cancelMicPrompt, clearConfirmTimer, reopenMicIfNeeded, setPhone, voiceSpeak])

  const handleBackToEditFromCarrier = useCallback(() => {
    cancelMicPrompt()
    clearConfirmTimer()
    voiceStopMic()
    setCarrier('')
    stateRef.current.phoneSubStep = 'say'
    setPhoneSubStep('say')
    setErrorMsg('')
    setInterimDigits('')
    setStatusMsg('แก้ไขเบอร์หรือแตะปุ่มไมค์เพื่อพูดเบอร์ใหม่ได้เลย')
    if (stateRef.current.autoVoice) {
      voiceSpeak('กลับมาหน้าเบอร์โทรแล้ว แก้ไขเบอร์หรือแตะปุ่มไมค์เพื่อพูดใหม่ได้เลย')
    }
  }, [cancelMicPrompt, clearConfirmTimer, setCarrier, voiceSpeak, voiceStopMic])

  const handlePhoneConfirm = useCallback(() => {
    cancelMicPrompt()
    clearConfirmTimer()
    setCarrier('')
    stateRef.current.phoneSubStep = 'car'
    setPhoneSubStep('car')
    setStatusMsg('')
    if (stateRef.current.autoVoice) {
      voiceSpeak(
        'ยืนยันเบอร์แล้ว แตะมุมจอที่เป็นเครือข่ายของคุณ ซ้ายบนเอไอเอส ขวาบนทรู ซ้ายล่างดีแทค ขวาล่างเครือข่ายอื่น แตะซ้ำเพื่อยืนยัน',
        { promptKey: 'carrier_intro' },
      )
    }
  }, [cancelMicPrompt, clearConfirmTimer, setCarrier, voiceSpeak])

  const handlePickCarrier = useCallback(
    (nextCarrier) => {
      if (carrier === nextCarrier) {
        setSkippedNet(false)
        goToStep(steps.length - 1, { carrierOverride: nextCarrier, skippedOverride: false })
        return
      }
      setCarrier(nextCarrier)
      if (stateRef.current.autoVoice) {
        voiceSpeak(`เลือก ${CARRIER_SPEECH[nextCarrier]} แตะอีกครั้งเพื่อยืนยัน และรับเน็ตฟรี`)
      }
    },
    [carrier, goToStep, setCarrier, setSkippedNet, steps.length, voiceSpeak],
  )

  const swipe = useSwipe({
    onSwipeRight: handlePhoneConfirm,
    onSwipeLeft: handlePhoneEdit,
  })
  const leftOpacity =
    swipe.dx < 0 ? 0.35 + 0.65 * swipe.progress : swipe.dx > 0 ? 0.35 * (1 - swipe.progress) : 0.35
  const rightOpacity =
    swipe.dx > 0 ? 0.35 + 0.65 * swipe.progress : swipe.dx < 0 ? 0.35 * (1 - swipe.progress) : 0.35

  if (phoneSubStep === 'conf') {
    return (
      <SwipeConfirmStep
        title="ฟังเบอร์ให้ถูกต้อง"
        badgeText="ขั้นตอนย่อย 2/3 · ยืนยันเบอร์มือถือ"
        badgeColor="secondary"
        mainText={formatPhone(phone || digits)}
        mainFontSize="clamp(25px, 7.5vw, 33px)"
        letterSpacing={2}
        yesLabel="ถูกต้อง ยืนยันเบอร์"
        noLabel="ผิด แก้ไขเบอร์ แล้วพูดใหม่"
        headingRef={swipeHeadingRef}
        leftOpacity={leftOpacity}
        rightOpacity={rightOpacity}
        readyDir={swipe.readyDir}
        clampedTranslate={swipe.clampedTranslate}
        isDragging={swipe.dx !== 0}
        swipeHandlers={swipe.bindHandlers}
        onAccessibleConfirm={() => swipe.guardTap(handlePhoneConfirm)}
        onAccessibleEdit={() => swipe.guardTap(handlePhoneEdit)}
      />
    )
  }

  if (phoneSubStep === 'car') {
    return (
      <CarrierQuadrantStep
        phone={formatPhone(phone || digits)}
        carrier={carrier}
        statusMsg={statusMsg}
        onPickCarrier={handlePickCarrier}
        onEditPhone={handleBackToEditFromCarrier}
      />
    )
  }

  return (
    <PhoneStep
      digits={digits}
      interimDigits={interimDigits}
      errorMsg={errorMsg}
      statusMsg={statusMsg}
      listening={listening || micPrompting}
      autoVoice={autoVoice}
      onTypedPhoneChange={handleTypedPhoneChange}
      onListenPhone={handleTogglePhoneListen}
      onReplayDigits={handleReplayDigits}
      onBackspaceDigit={handleBackspaceDigit}
      onClearDigits={handleClearDigits}
      onSimulatePhoneSpeech={() =>
        handleSpokenPhone('ศูนย์ แปด หนึ่ง สอง สาม สี่ ห้า หก เจ็ด แปด')
      }
      onSubmitTypedPhone={handleSubmitTypedPhone}
    />
  )
}

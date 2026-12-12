'use client'

import { useCallback, useLayoutEffect, useRef, useState } from 'react'

type Settings = { volume: number; gain: number; muted: boolean; enabled: boolean }
type Test = { context: AudioContext; timeout: number }
type MicTest = Test & { stream?: MediaStream; meter?: number }
type SpeakerTest = Test & { output?: GainNode }

const fraction = (value: number) => (Number.isFinite(value) ? Math.min(100, Math.max(0, value)) / 100 : 0)
const stopTracks = (stream: MediaStream) => stream.getTracks().forEach((track) => track.stop())
const volumeHint = 'Raise the speaker volume to hear the test.'

function openAudioContext() {
  try {
    return new AudioContext()
  } catch {
    return null
  }
}

function close(test: Test) {
  window.clearTimeout(test.timeout)
  void test.context.close().catch(() => {})
}

function microphoneMessage(error: unknown) {
  switch ((error as DOMException)?.name) {
    case 'NotAllowedError':
    case 'SecurityError':
      return 'Allow microphone access in your browser and system settings, then try again.'
    case 'NotFoundError':
      return 'Connect a microphone and try again.'
    case 'NotReadableError':
      return 'Close other apps using your microphone and try again.'
    default:
      return 'Check your microphone and browser audio settings, then try again.'
  }
}

export function useOperatorAudio({ volume, gain, muted, enabled }: Settings) {
  const microphone = useRef<MicTest | null>(null)
  const speaker = useRef<SpeakerTest | null>(null)
  const settings = useRef<Settings>({ volume, gain, muted, enabled: false })
  const [micActive, setMicActive] = useState(false)
  const [micPending, setMicPending] = useState(false)
  const [level, setLevel] = useState(0)
  const [testingSpeaker, setTestingSpeaker] = useState(false)
  const [micError, setMicError] = useState('')
  const [speakerError, setSpeakerError] = useState('')

  const stopMic = useCallback(() => {
    const test = microphone.current
    microphone.current = null
    if (test) {
      window.clearInterval(test.meter)
      if (test.stream) stopTracks(test.stream)
      close(test)
    }
    setLevel(0)
    setMicActive(false)
    setMicPending(false)
    setMicError('')
  }, [])

  const stopSpeaker = useCallback(() => {
    const test = speaker.current
    speaker.current = null
    if (test) {
      test.output?.disconnect()
      close(test)
    }
    setTestingSpeaker(false)
    setSpeakerError('')
  }, [])

  useLayoutEffect(() => {
    settings.current = { volume, gain, muted, enabled }
    const track = microphone.current?.stream?.getAudioTracks()[0]
    if (track) track.enabled = !muted
    if (muted || !fraction(gain)) setLevel(0)
    const test = speaker.current
    if (test && !fraction(volume)) {
      stopSpeaker()
      setSpeakerError(volumeHint)
    } else if (test) {
      test.output?.gain.setTargetAtTime(fraction(volume) * 0.08, test.context.currentTime, 0.01)
    } else if (fraction(volume)) {
      setSpeakerError((error) => (error === volumeHint ? '' : error))
    }
  }, [volume, gain, muted, enabled, stopSpeaker])

  useLayoutEffect(() => {
    if (!enabled) return
    const stop = () => {
      stopMic()
      stopSpeaker()
    }
    const onVisibility = () => {
      if (document.hidden) stop()
    }
    document.addEventListener('visibilitychange', onVisibility)
    window.addEventListener('pagehide', stop)
    return () => {
      settings.current.enabled = false
      document.removeEventListener('visibilitychange', onVisibility)
      window.removeEventListener('pagehide', stop)
      stop()
    }
  }, [enabled, stopMic, stopSpeaker])

  const startMic = async () => {
    if (!settings.current.enabled || document.hidden || microphone.current) return
    if (navigator.userActivation?.isActive === false)
      return setMicError('Press the microphone test button to start.')
    if (!navigator.mediaDevices?.getUserMedia) {
      return setMicError('Open this page over HTTPS or localhost in a browser with microphone support.')
    }
    const context = openAudioContext()
    if (!context) return setMicError('Try a browser with Web Audio support or close other audio tabs.')
    const test: MicTest = { context, timeout: 0 }
    microphone.current = test
    setMicError('')
    setMicPending(true)
    test.timeout = window.setTimeout(() => {
      if (microphone.current !== test) return
      stopMic()
      setMicError('Microphone access timed out. Check permissions and try again.')
    }, 30_000)
    try {
      // A browser permission prompt can outlive the view that requested it.
      const input = navigator.mediaDevices.getUserMedia({ audio: true }).then((stream) => {
        if (microphone.current !== test) {
          stopTracks(stream)
        } else {
          test.stream = stream
          for (const track of stream.getAudioTracks()) track.enabled = !settings.current.muted
        }
        return stream
      })
      const [stream] = await Promise.all([input, context.resume()])
      if (microphone.current !== test) return
      const track = stream.getAudioTracks()[0]
      if (!track || track.readyState === 'ended') throw new DOMException('No microphone', 'NotFoundError')
      track.onended = () => {
        if (microphone.current !== test) return
        stopMic()
        setMicError('Microphone disconnected. Reconnect it and try again.')
      }
      // The graph ends at the analyser. Microphone audio never reaches the speakers.
      const analyser = context.createAnalyser()
      analyser.fftSize = 2048
      context.createMediaStreamSource(stream).connect(analyser)
      const samples = new Float32Array(analyser.fftSize)
      test.meter = window.setInterval(() => {
        if (microphone.current !== test) return
        const { gain, muted } = settings.current
        if (muted || !fraction(gain)) return
        analyser.getFloatTimeDomainData(samples)
        let energy = 0
        for (const sample of samples) energy += sample * sample
        const rms = Math.sqrt(energy / samples.length) * fraction(gain)
        // Map a speech-friendly -60 to 0 dBFS range to the full meter.
        const decibels = 20 * Math.log10(Math.max(rms, 0.001))
        setLevel(Math.min(100, Math.round(((decibels + 60) / 60) * 100)))
      }, 60)
      window.clearTimeout(test.timeout)
      test.timeout = window.setTimeout(stopMic, 30_000)
      setMicPending(false)
      setMicActive(true)
    } catch (error) {
      if (microphone.current !== test) return
      stopMic()
      setMicError(microphoneMessage(error))
    }
  }

  const testSpeaker = async () => {
    if (!settings.current.enabled || document.hidden || speaker.current) return
    if (!fraction(settings.current.volume)) return setSpeakerError(volumeHint)
    if (navigator.userActivation?.isActive === false)
      return setSpeakerError('Press the speaker test button to start.')
    const context = openAudioContext()
    if (!context) return setSpeakerError('Try a browser with Web Audio support or close other audio tabs.')
    const test: SpeakerTest = { context, timeout: 0 }
    speaker.current = test
    setSpeakerError('')
    setTestingSpeaker(true)
    const failed = () => {
      if (speaker.current !== test) return
      stopSpeaker()
      setSpeakerError('Allow audio in this tab and check your output device, then try again.')
    }
    try {
      test.output = context.createGain()
      test.output.gain.value = fraction(settings.current.volume) * 0.08
      test.output.connect(context.destination)
      test.timeout = window.setTimeout(failed, 3500)
      await context.resume()
      if (speaker.current !== test) return
      const start = context.currentTime + 0.02
      for (const [index, hz] of [440, 660].entries()) {
        const oscillator = context.createOscillator()
        const envelope = context.createGain()
        const at = start + 0.29 * index
        oscillator.frequency.value = hz
        envelope.gain.setValueAtTime(0, at)
        envelope.gain.linearRampToValueAtTime(1, at + 0.025)
        envelope.gain.linearRampToValueAtTime(0, at + 0.25)
        oscillator.connect(envelope).connect(test.output)
        if (index === 1) {
          oscillator.onended = () => {
            if (speaker.current === test) stopSpeaker()
          }
        }
        oscillator.start(at)
        oscillator.stop(at + 0.26)
      }
    } catch {
      failed()
    }
  }

  return {
    micActive,
    micPending,
    level,
    testingSpeaker,
    micError,
    speakerError,
    stopMic,
    startMic: () => void startMic(),
    testSpeaker: () => void testSpeaker(),
  }
}

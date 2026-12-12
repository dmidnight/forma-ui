'use client'

import { useEffect, useRef, useState, useReducer, type CSSProperties } from 'react'
import {
  AudioLines,
  ChevronRight,
  Headphones,
  Mic,
  MicOff,
  NotebookPen,
  Pause,
  Phone,
  PhoneOff,
  Play,
  Send,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react'
import { AssistantOrb } from './_assistant-orb'
import { Button } from './button'
import { Avatar } from './avatar'
import { PowerButton } from './power-button'
import { RotaryKnob } from './rotary-knob'
import { Textarea } from './textarea'
import { useOperatorAudio } from './_operator-audio'
import { callers, callReducer, initialCall, type Line } from './_calls'
import './_dashboard.css'
import './_operator.css'

function clock(seconds: number) {
  return [Math.floor(seconds / 60), seconds % 60].map((n) => String(n).padStart(2, '0')).join(':')
}
type Display = { motion?: boolean; accent?: string; depth?: number }
type AudioSettings = { gain: number; volume: number; muted: boolean }
type MixerProps = Display & { settings: AudioSettings; adjust: (change: Partial<AudioSettings>) => void }

function Mixer({ settings, adjust, motion, accent }: MixerProps) {
  return (
    <div className="op-dials">
      {(['gain', 'volume'] as const).map((key) => {
        const label = key === 'gain' ? 'Mic gain' : 'Volume'
        const Icon = key === 'gain' ? (settings.muted ? MicOff : Mic) : settings.volume ? Volume2 : VolumeX
        return (
          <div key={key}>
            <RotaryKnob
              label={label}
              value={settings[key]}
              onValueChange={(value) => adjust({ [key]: value })}
              motion={motion}
              accent={accent}
            />
            <span>
              <Icon size={15} />
              {label}
            </span>
            <output>{key === 'gain' && settings.muted ? 'Muted' : settings[key] + '%'}</output>
          </div>
        )
      })}
    </div>
  )
}

function AudioTest({ close, ...props }: MixerProps & { close: () => void }) {
  const modal = useRef<HTMLDialogElement>(null)
  const { muted, gain, volume } = props.settings
  const audio = useOperatorAudio({ ...props.settings, enabled: true })
  useEffect(() => {
    const dialog = modal.current!
    dialog.showModal()
    return () => dialog.close()
  }, [])
  const listening = audio.micActive || audio.micPending
  const micLabel = listening ? 'Stop microphone' : 'Test microphone'
  return (
    <dialog
      className="op-dialog"
      aria-label="Audio test"
      ref={modal}
      onCancel={close}
      onClick={(e) => {
        if (e.target === e.currentTarget) close()
      }}
    >
      <div className="op-test">
        <div className="dash-head">
          <h2>
            <Headphones size={19} />
            Test audio
          </h2>
          <Button variant="ghost" label="Close audio test" onClick={close}>
            <X size={18} />
          </Button>
        </div>
        <p className="dash-subtle">
          Use your default devices. Audio stays on this device and is never recorded.
        </p>
        <Mixer {...props} />
        <div className="op-check">
          <div
            className="op-level"
            role="meter"
            aria-label="Microphone level"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={audio.level}
          >
            <div style={{ width: audio.level + '%' }} />
          </div>
          <p className="dash-subtle" role="status">
            {audio.micError ||
              (audio.micPending
                ? 'Waiting for microphone permission…'
                : muted
                  ? 'Microphone muted.'
                  : !gain
                    ? 'Turn up mic gain to see a level.'
                    : audio.micActive
                      ? 'Listening for up to 30 seconds. Speak to check the level.'
                      : 'Start the microphone test, then speak to check the level.')}
          </p>
          <div className="op-actions">
            <Button
              variant="secondary"
              label={muted ? 'Unmute microphone' : 'Mute microphone'}
              onClick={() => props.adjust({ muted: !muted })}
            >
              {muted ? <MicOff size={17} /> : <Mic size={17} />} {muted ? 'Unmute' : 'Mute'}
            </Button>
            <Button
              data-agent-confirm="Microphone access"
              label={micLabel}
              disabled={!listening && (muted || !gain)}
              onClick={listening ? audio.stopMic : audio.startMic}
            >
              {micLabel}
            </Button>
          </div>
        </div>
        <div className="op-check">
          <p className="dash-subtle" role="status">
            {audio.speakerError ||
              (!volume
                ? 'Turn up the volume to hear the test.'
                : audio.testingSpeaker
                  ? 'Playing test tones…'
                  : 'Listen for two short tones.')}
          </p>
          <Button
            variant="secondary"
            data-agent-confirm="Play audio"
            label="Test speaker"
            disabled={!volume || audio.testingSpeaker}
            onClick={audio.testSpeaker}
          >
            <Volume2 size={17} /> Test speaker
          </Button>
        </div>
      </div>
    </dialog>
  )
}

function Transcript({ lines, name }: { lines: Line[]; name: string }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const log = ref.current!
    // Both new replies and line wrapping can change the bottom of the transcript.
    const observer = new ResizeObserver(() => {
      log.scrollTop = log.scrollHeight
    })
    observer.observe(log)
    observer.observe(log.firstElementChild!)
    return () => observer.disconnect()
  }, [])
  return (
    <div ref={ref} className="op-log" role="log" aria-label="Call transcript" tabIndex={0}>
      <div className="op-lines">
        {lines.map((line, i) => (
          <div key={i}>
            <span className="dash-eyebrow">
              {line.you ? 'You' : name} · {clock(line.at)}
            </span>
            <p>{line.text}</p>
          </div>
        ))}
      </div>
    </div>
  )
}

// Synthetic signal for the demo line. The actual input meter lives only in AudioTest.
const bars = Array.from({ length: 89 }, (_, i) => {
  const offset = (i - 44) / 44
  const peak = (x: number, w: number) => Math.exp(-(((offset - x) / w) ** 2))
  const wave =
    peak(-0.58, 0.13) * 0.47 +
    peak(-0.24, 0.09) * 0.8 +
    peak(0, 0.075) * 0.45 +
    peak(0.26, 0.16) +
    peak(0.6, 0.12) * 0.46
  return (
    <i
      key={i}
      style={{
        height: 3 + wave * (46 + 48 * Math.abs(Math.cos(i * 4.58))) + '%',
        animationDelay: -i * 0.153 + 's',
      }}
    />
  )
})
const status = {
  offline: 'Standby',
  incoming: 'Incoming call',
  connected: 'Connected',
  held: 'On hold',
  ended: 'Call ended',
  declined: 'Declined',
}

export function OperatorDesk({ motion = true, depth = 0.84, accent = '#ff762f' }: Display) {
  const [state, send] = useReducer(callReducer, initialCall)
  const { phase, index, turn, lines, seconds } = state
  const caller = callers[index]
  const online = phase !== 'offline'
  const active = phase === 'connected' || phase === 'held'
  const incoming = phase === 'incoming'
  const done = phase === 'ended' || phase === 'declined'
  const [audio, setAudio] = useState<AudioSettings>({ gain: 65, volume: 80, muted: false })
  const mixer = {
    settings: audio,
    adjust: (change: Partial<AudioSettings>) => setAudio((a) => ({ ...a, ...change })),
    motion,
    accent,
  }
  const [testing, setTesting] = useState(false)
  const [recent, showRecent] = useState(false)
  const [notes, write] = useState<Record<string, string>>({})
  const [saved, save] = useState<Record<string, string>>({})
  const [history, record] = useState<{ name: string; result: string }[]>([])
  const note = notes[caller.name] ?? ''
  const dirty = note !== (saved[caller.name] ?? '')
  useEffect(() => {
    if (phase !== 'connected') return
    const timer = window.setInterval(() => send('tick'), 1000)
    return () => clearInterval(timer)
  }, [phase])
  function finish(action: 'end' | 'decline') {
    send(action)
    record((list) =>
      [{ name: caller.name, result: action === 'decline' ? 'Declined' : clock(seconds) }, ...list].slice(
        0,
        8,
      ),
    )
  }
  const queue = callers.slice(1).map((_, i) => callers[(index + 1 + i) % callers.length])
  const replied = lines[lines.length - 1]?.you
  const summary =
    phase === 'declined' ? 'Call back about ' + caller.topic.toLowerCase() + '.' : caller.followUp
  const suggestion =
    done || replied
      ? summary
      : active
        ? caller.turns[turn][1]
        : 'Hi ' + caller.name.split(' ')[0] + ', thanks for calling. ' + caller.turns[0][1]
  const canReply = phase === 'connected' && !audio.muted && audio.gain > 0
  const followUpAdded = note.includes(summary)
  return (
    <section
      aria-label="Call operator dashboard"
      className="fm-dashboard op"
      data-phase={phase}
      data-fm-motion={motion ? 'on' : 'off'}
      style={{ '--fm-depth': depth, '--fm-accent': accent } as CSSProperties}
    >
      <div className="op-workspace">
        <div className="op-station">
          <section className="op-availability" aria-label="Availability">
            <PowerButton
              label="Call availability"
              checked={online}
              disabled={active}
              onCheckedChange={() => send('power')}
              motion={motion}
              accent="#60efb3"
            />

            <div>
              <h2 data-online={online} role="status">
                <i className="dash-led" />
                {active ? 'On call' : done ? 'Wrap-up' : online ? 'Available' : 'Offline'}
              </h2>
              <p className="dash-subtle">
                {active
                  ? 'End the call to go offline.'
                  : online
                    ? 'Press power to go offline.'
                    : 'Press power to take calls.'}
              </p>
            </div>
          </section>
          <section className="op-queue" aria-label="Calls">
            <div className="dash-tabs" role="group" aria-label="Calls">
              <Button variant="ghost" aria-pressed={!recent} onClick={() => showRecent(false)}>
                Queue
              </Button>
              <Button variant="ghost" aria-pressed={recent} onClick={() => showRecent(true)}>
                Recent
              </Button>
            </div>
            <ul>
              {recent ? (
                history.length ? (
                  history.map(({ name, result }, i) => (
                    <li key={i}>
                      <Avatar name={name} size={36} />
                      <div>
                        <strong>{name}</strong>
                        <p className="dash-subtle">{saved[name] || 'No saved notes'}</p>
                      </div>
                      <span className="op-topic">{result}</span>
                    </li>
                  ))
                ) : (
                  <li className="dash-subtle">Finished calls will appear here.</li>
                )
              ) : (
                queue.map((c) => (
                  <li key={c.name}>
                    <Avatar name={c.name} size={36} />
                    <div>
                      <strong>{c.name}</strong>
                      <p className="dash-subtle">{c.company}</p>
                    </div>
                    <span className="op-topic">{c.topic}</span>
                  </li>
                ))
              )}
            </ul>
          </section>
          <section className="op-mixer">
            <div className="dash-head">
              <h2>Audio</h2>
              <Button variant="ghost" label="Test audio" onClick={() => setTesting(true)}>
                <AudioLines size={16} />
                Test audio
              </Button>
            </div>
            <Mixer {...mixer} />
          </section>
        </div>
        <section className="op-line" aria-label="Call desk">
          <div className="op-line-state">
            <strong role="status">
              <i className="dash-led" />
              {status[phase]}
            </strong>
            <span>Simulated line</span>
          </div>
          <div className="op-person">
            <div className="op-portrait" key={caller.name}>
              <Avatar name={caller.name} size={94} />
            </div>
            <h2>{caller.name}</h2>
            <p>
              {caller.company} · {caller.account} · {caller.topic}
            </p>
            <p className="op-number">{caller.phone}</p>
          </div>
          <div className="op-signal">
            <div
              className="op-wave"
              aria-hidden
              style={{
                transform:
                  'scaleY(' +
                  (active
                    ? phase === 'held'
                      ? 0.06
                      : Math.max(0.04, audio.volume / 85)
                    : done
                      ? 0.04
                      : 0.8) +
                  ')',
              }}
            >
              {bars}
            </div>

            <time>{clock(seconds)}</time>
            <span>
              {audio.muted ? 'Mic muted' : !audio.volume ? 'Silent' : !online ? 'Next caller' : 'Line 01'}
            </span>
          </div>
          <div className="op-actions">
            <Button
              variant="ghost"
              className="op-mute"
              label={audio.muted ? 'Unmute' : 'Mute'}
              aria-pressed={audio.muted}
              onClick={() => mixer.adjust({ muted: !audio.muted })}
            >
              {audio.muted ? <MicOff size={15} /> : <Mic size={15} />}
              {audio.muted ? 'Unmute' : 'Mute'}
            </Button>

            {done ? (
              <Button label="Next call" onClick={() => send('next')}>
                Next call <ChevronRight size={17} />
              </Button>
            ) : active ? (
              <>
                <Button
                  variant="secondary"
                  label={phase === 'held' ? 'Resume' : 'Hold'}
                  onClick={() => send('hold')}
                >
                  {phase === 'held' ? <Play size={16} /> : <Pause size={16} />}
                  {phase === 'held' ? 'Resume' : 'Hold'}
                </Button>
                <Button className="op-end" label="End call" onClick={() => finish('end')}>
                  <PhoneOff size={17} /> End call
                </Button>
              </>
            ) : (
              <>
                <Button
                  className="op-end"
                  variant="secondary"
                  label="Decline"
                  disabled={!incoming}
                  onClick={() => finish('decline')}
                >
                  <PhoneOff size={16} />
                  Decline
                </Button>
                <Button
                  className="op-answer"
                  label="Answer"
                  disabled={!incoming}
                  onClick={() => send('answer')}
                >
                  <Phone size={17} />
                  Answer
                </Button>
              </>
            )}
          </div>
        </section>
        <div className="op-right">
          <section className="op-helper">
            <div className="dash-head">
              <h2>
                <AssistantOrb active={phase === 'connected'} motion={motion} />
                Call assistant
              </h2>
              <span className="dash-subtle">AI demo</span>
            </div>
            {lines.length ? (
              <Transcript lines={lines} name={caller.name.split(' ')[0]} />
            ) : (
              <div className="op-context">
                <div className="dash-eyebrow">Last customer message</div>
                <p>“{caller.context}”</p>
              </div>
            )}
            <div className="op-suggest" aria-live="polite">
              <h3>
                <Sparkles size={16} />
                {done || replied ? 'Follow-up' : active ? 'Suggested reply' : 'Suggested opening'}
              </h3>
              <p key={suggestion}>{suggestion}</p>
              {active && !replied && (
                <Button variant="ghost" label="Use reply" disabled={!canReply} onClick={() => send('reply')}>
                  <Send size={14} />
                  {canReply
                    ? 'Use reply'
                    : phase === 'held'
                      ? 'Resume to reply'
                      : audio.muted
                        ? 'Unmute to reply'
                        : 'Raise gain to reply'}
                </Button>
              )}
              {(done || replied) && (
                <Button
                  variant="ghost"
                  label="Add to notes"
                  disabled={followUpAdded}
                  onClick={() =>
                    write({ ...notes, [caller.name]: [note, summary].filter(Boolean).join('\n') })
                  }
                >
                  <NotebookPen size={14} />
                  {followUpAdded ? 'Added to notes' : 'Add to notes'}
                </Button>
              )}
            </div>
          </section>
          <section className="op-notes">
            <div className="dash-head">
              <h2>Call notes</h2>
              <Button
                variant="ghost"
                label="Save notes"
                disabled={!dirty}
                onClick={() => save({ ...saved, [caller.name]: note })}
              >
                {!dirty && note ? 'Saved' : 'Save notes'}
              </Button>
            </div>
            <Textarea
              label="Call notes"
              key={caller.name}
              value={note}
              onValueChange={(text) => write({ ...notes, [caller.name]: text })}
              placeholder={'Add a note for ' + caller.name + '…'}
            />
          </section>
        </div>
      </div>
      {testing && <AudioTest {...mixer} close={() => setTesting(false)} />}
    </section>
  )
}

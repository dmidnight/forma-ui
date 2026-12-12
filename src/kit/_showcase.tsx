'use client'
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import {
  AudioLines,
  ChevronRight,
  CircleCheck,
  Disc3,
  Headphones,
  Heart,
  ListMusic,
  Pause,
  Play,
  Plus,
  Repeat2,
  Shuffle,
  SkipBack,
  SkipForward,
  SlidersHorizontal,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react'
import { Toggle as Latch } from '@ui-sdk/react/toggle'
import { Button as Key } from '@ui-sdk/react/button'
import { Slider as Seek, SliderControl, SliderThumb, SliderTrack } from '@ui-sdk/react/slider'
import { Synth } from './_audio'
import { Planet, tracks } from './_art'
import { Card } from './card'
import { RotaryKnob } from './rotary-knob'
import { Button } from './button'
import { Badge } from './badge'
import { Field } from './field'
import { Input } from './input'
import { Switch } from './switch'
import { Slider } from './slider'
import { Select } from './select'
import { Chart } from './chart'
import { Progress } from './progress'
import { Avatar } from './avatar'
import { Calendar } from './calendar'
import { Accordion } from './accordion'
import { Alert } from './alert'
import { Tabs } from './tabs'
import { Separator } from './separator'
import { DataTable } from './data-table'
import { Dialog } from './dialog'
import './_showcase.css'

const clock = (s: number) => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0')
export const presets = { Studio: [52, 64], 'Deep bass': [87, 39], Bright: [42, 84], Balanced: [50, 50] }
export const history = {
  Week: { points: [35, 57, 44, 71, 52, 86, 64], labels: ['M', 'T', 'W', 'T', 'F', 'S', 'S'], unit: ' min' },
  Month: { points: [7, 13, 9, 10], labels: ['W1', 'W2', 'W3', 'W4'], unit: ' hr' },
  Year: {
    points: [35, 46, 51, 40, 67, 50, 54, 72, 58, 94, 76, 83],
    labels: ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'],
    unit: ' hr',
  },
}
function Listening() {
  const [period, setPeriod] = useState<keyof typeof history>('Week')
  const { points, labels, unit } = history[period]
  const sum = points.reduce((a, b) => a + b)
  const value = period === 'Week' ? Math.floor(sum / 60) + 'h ' + (sum % 60) + 'm' : sum + 'h'
  return (
    <>
      <div className="os-title">
        <h3>Listening time</h3>
        <Select
          className="os-select"
          label="Listening period"
          options={Object.keys(history)}
          value={period}
          onValueChange={(v) => setPeriod(v as keyof typeof history)}
        />
      </div>
      <div className="os-hours">
        {value} <span>↗ {period === 'Week' ? '18.2' : period === 'Month' ? '12.4' : '22.1'}%</span>
      </div>
      <Chart
        label="Example listening history"
        unit={unit}
        data={points.map((v, i) => ({ value: v, label: labels[i] }))}
      />
    </>
  )
}
function Playlists() {
  const [list, setList] = useState<{ name: string; shared: boolean }[]>([])
  const [name, setName] = useState('')
  const [shared, setShared] = useState(false)
  const [error, setError] = useState('')
  function add() {
    if (!name.trim()) {
      setError('Give your playlist a name.')
      return
    }
    setList([{ name: name.trim(), shared }, ...list])
    setName('')
    setError('')
  }
  return (
    <>
      <div className="os-title">
        <h3>New playlist</h3>
        <ListMusic size={19} />
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          add()
        }}
      >
        <Field label="Playlist name" error={error}>
          <Input
            value={name}
            placeholder="Late night mix"
            onValueChange={(v) => {
              setName(v)
              setError('')
            }}
          />
        </Field>
        <Switch label="Collaborative" checked={shared} onCheckedChange={setShared} />
        <Button type="submit" label="Create playlist">
          <Plus size={17} />
          Create playlist
        </Button>
      </form>
      {list.length > 0 && (
        <div className="os-saved" aria-live="polite">
          {list.map(({ name, shared }, idx) => (
            <div key={idx}>
              <CircleCheck size={14} />
              <span>
                {name} · {shared ? 'Shared' : 'Private'}
              </span>
              <Key
                aria-label={'Remove playlist ' + name}
                onClick={() => setList(list.filter((_, i) => i !== idx))}
              >
                <X size={14} />
              </Key>
            </div>
          ))}
        </div>
      )}
    </>
  )
}
function Sessions() {
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10))
  const [session, setSession] = useState('')
  return (
    <section className="os-events">
      <div className="os-title">
        <h3>Listening party</h3>
        <Headphones size={18} />
      </div>
      <Calendar
        label="Choose party date"
        value={date}
        onValueChange={(v) => {
          if (typeof v === 'string') setDate(v)
        }}
      />
      {session ? (
        <Alert title="Added to schedule" onDismiss={() => setSession('')}>
          {session}
        </Alert>
      ) : (
        <Button variant="secondary" onClick={() => setSession(date)}>
          Schedule session
        </Button>
      )}
    </section>
  )
}
export type StudioAudio = {
  index: number
  playing: boolean
  position: number
  error: string
  volume: number
  bass: number
  treble: number
  echo: boolean
  preset: string
  playTrack: (index: number) => void
  setVolume: (value: number) => void
  setBass: (value: number) => void
  setTreble: (value: number) => void
  setEcho: (value: boolean) => void
  setPreset: (name: string) => void
}

export type ShowcasePanels = {
  audio: StudioAudio
  player: ReactNode
  mixer: ReactNode
  queue: ReactNode
  listening: ReactNode
  playlists: ReactNode
  preferences: ReactNode
  library: ReactNode
  index: number
  playing: boolean
  position: number
  length: number
}

export type ShowcaseProps = {
  accent?: string
  motion?: boolean
  page?: 'dashboard' | 'website'
  renderPanels?: (panels: ShowcasePanels) => ReactNode
}
function PanelCard({ className, children }: { className: string; children: ReactNode }) {
  return (
    <Card className={className} tilt={false}>
      {children}
    </Card>
  )
}

export function Showcase({
  accent = '#ff712f',
  motion = true,
  page = 'dashboard',
  renderPanels,
}: ShowcaseProps) {
  const [index, setIndex] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [cue, setCue] = useState(0)
  const [offset, setOffset] = useState(73)
  const [position, setPosition] = useState(offset)
  const [loop, setLoop] = useState(false)
  const [shuffle, setShuffle] = useState(false)
  const [liked, setLiked] = useState<number[]>([])
  const [preset, setPresetName] = useState('Studio')
  const [level, setLevel] = useState(68)
  const [low, setLow] = useState(presets.Studio[0])
  const [high, setHigh] = useState(presets.Studio[1])
  const [space, setSpace] = useState(true)
  const [error, setError] = useState('')
  const synthRef = useRef<Synth | null>(null)
  const generation = useRef(0)
  const seekTimer = useRef<number | undefined>(undefined)
  const active = tracks[index]
  const advance = (dir: number) =>
    shuffle
      ? (index + 1 + Math.floor(Math.random() * (tracks.length - 1))) % tracks.length
      : (index + dir + tracks.length) % tracks.length
  const change = (i: number, seconds = 0, start = playing) => {
    window.clearTimeout(seekTimer.current)
    seekTimer.current = undefined
    const request = ++generation.current
    setCue((v) => v + 1)
    setIndex(i)
    setPosition(seconds)
    setOffset(seconds)
    setPlaying(start)
    if (start) {
      try {
        const synth = synthRef.current ?? (synthRef.current = new Synth())
        synth.mix(level, low, high, space)
        synth
          .play(i, seconds)
          .then(() => {
            if (generation.current === request) setError('')
          })
          .catch(() => {
            if (generation.current !== request) return
            setPlaying(false)
            synth.stop()
            setError('Enable audio in this tab to play.')
          })
      } catch {
        setPlaying(false)
        setError('This browser cannot play Web Audio.')
      }
    } else synthRef.current?.stop()
  }
  useEffect(
    () => () => {
      ++generation.current
      window.clearTimeout(seekTimer.current)
      synthRef.current?.dispose()
      synthRef.current = null
    },
    [],
  )
  useEffect(() => {
    synthRef.current?.mix(level, low, high, space)
  }, [level, low, high, space])
  const next = useRef(() => {})
  next.current = () => change(loop ? index : advance(1), 0, true)
  useEffect(() => {
    if (!playing) return
    const start = performance.now()
    const timer = window.setInterval(() => {
      if (seekTimer.current !== undefined) return
      const now = offset + (performance.now() - start) / 1000
      if (now >= active.length) next.current()
      else setPosition(now)
    }, 240)
    return () => window.clearInterval(timer)
  }, [cue, index, playing, offset, active.length])
  const playTrack = (track: number) => {
    if (!Number.isInteger(track) || !tracks[track]) return
    if (track === index) change(index, position, !playing)
    else change(track, 0, true)
  }
  const play = () => playTrack(index)
  const playback = (
    <Button label={playing ? 'Pause' : 'Play'} className="os-play" onClick={play}>
      {playing ? <Pause size={21} fill="currentColor" /> : <Play size={21} fill="currentColor" />}
    </Button>
  )
  const queue = tracks.map((_, i) => (index + i) % tracks.length).slice(1)
  if (page === 'website' && !renderPanels)
    return (
      <div
        className="os os-web"
        style={{ '--fm-accent': accent } as CSSProperties}
        data-fm-motion={motion ? 'on' : 'off'}
      >
        <div className="os-site">
          <Planet index={index} center={0.735} accent={accent} />
          <div className="os-site-head">
            <span>
              <AudioLines />
              Orbit FM
            </span>
            <Dialog label="Library" title="Your stations">
              {tracks.map((track, i) => (
                <Button key={track.title} variant="secondary" onClick={() => change(i)}>
                  {track.title}
                </Button>
              ))}
            </Dialog>
          </div>
          <div className="os-site-body">
            <Badge>ORBIT SESSIONS / 01</Badge>
            <h2>
              Sound from
              <br />
              another orbit.
            </h2>
            <p>Five original ambient loops. Mix the frequencies and find your own space to focus.</p>
            <Button onClick={play} label={playing ? 'Pause audio' : 'Start listening'}>
              {playing ? <Pause size={16} fill="currentColor" /> : <Play size={16} fill="currentColor" />}
              {playing ? 'Pause' : 'Start listening'}
            </Button>
            {error && <p role="alert">{error}</p>}
          </div>
        </div>
        <div className="os-featured">
          <h3>Featured stations</h3>
          <Key onClick={() => change(advance(1))} aria-label="Next station">
            Next <ChevronRight size={14} />
          </Key>
        </div>
        <div className="os-stations">
          {[index, ...queue.slice(0, 2)].map((i) => (
            <Card key={i}>
              <Key aria-label={'Tune into ' + tracks[i].title} onClick={() => playTrack(i)}>
                <Planet index={i} />
                <strong>{tracks[i].title}</strong>
                {i === index && playing ? <Pause size={16} /> : <Play size={16} />}
              </Key>
            </Card>
          ))}
        </div>
        <Accordion
          label="About Orbit FM"
          items={[
            {
              label: 'How does Orbit FM work?',
              value: 'how',
              content:
                'A local synthesizer builds each loop in real time using layered oscillators and a stereo output.',
            },
            {
              label: 'What can I customize?',
              value: 'settings',
              content:
                'Use the dashboard to shape bass, treble, volume and echo. Change stations for a new tempo and key.',
            },
          ]}
        />
      </div>
    )
  const percent = (value: number) => Math.max(0, Math.min(100, Math.round(value)))
  const audio: StudioAudio = {
    index,
    playing,
    position,
    error,
    volume: level,
    bass: low,
    treble: high,
    echo: space,
    preset,
    playTrack,
    setVolume(value) {
      if (Number.isFinite(value)) setLevel(percent(value))
    },
    setBass(value) {
      if (!Number.isFinite(value)) return
      setLow(percent(value))
      setPresetName('Custom')
    },
    setTreble(value) {
      if (!Number.isFinite(value)) return
      setHigh(percent(value))
      setPresetName('Custom')
    },
    setEcho: setSpace,
    setPreset(name) {
      if (Object.hasOwn(presets, name)) {
        const [bass, treble] = presets[name as keyof typeof presets]
        setLow(bass)
        setHigh(treble)
      } else if (name !== 'Custom') return
      setPresetName(name)
    },
  }
  // Orbit needs a physical face for each panel. The dashboard shares one continuous surface.
  const Panel = renderPanels ? PanelCard : 'section'
  const panels: ShowcasePanels = {
    audio,
    index,
    playing,
    position,
    length: active.length,
    listening: (
      <Panel className="os-listening">
        <Listening />
      </Panel>
    ),
    playlists: (
      <Panel className="os-playlists">
        <Playlists />
      </Panel>
    ),
    player: (
      <Panel className="os-deck">
        {!renderPanels && (
          <div className="os-sky" key={index}>
            <Planet index={index} accent={index === 0 ? accent : undefined} center={0.698} />
          </div>
        )}
        <div className="os-top">
          <span>
            <AudioLines size={17} />
            Now playing
          </span>
          <Latch
            aria-label="Favorite track"
            pressed={liked.includes(index)}
            onPressedChange={(on) => setLiked(on ? [...liked, index] : liked.filter((v) => v !== index))}
          >
            <Heart size={19} fill={liked.includes(index) ? 'currentColor' : 'none'} />
          </Latch>
        </div>
        <div className="os-track" key={active.title}>
          <h2>{active.title}</h2>
          <p>{active.artist}</p>
        </div>
        {error && <div role="alert">{error}</div>}
        <div className="os-seek">
          <span>{clock(position)}</span>
          <Seek<number>
            className="os-wave"
            aria-label="Playback position"
            value={Math.floor(position)}
            min={0}
            max={active.length - 1}
            format={clock}
            onValueChange={(seconds, details) => {
              if (!playing || (details.reason !== 'drag' && details.reason !== 'track-press')) {
                change(index, seconds)
                return
              }
              // Preview the waveform continuously without recreating every voice on each pointer movement.
              setPosition(seconds)
              window.clearTimeout(seekTimer.current)
              seekTimer.current = window.setTimeout(() => change(index, seconds), 100)
            }}
            onValueCommit={(seconds) => {
              if (seekTimer.current !== undefined) change(index, seconds)
            }}
          >
            {Array.from({ length: 104 }, (_, i) => (
              <i
                key={i}
                style={{
                  height:
                    13 +
                    Math.abs(Math.cos(i * 0.71) * Math.sin(i * 3.372 + index) + Math.cos(i * 0.153) * 0.68) *
                      51 +
                    '%',
                  background: i / 104 <= position / active.length ? 'var(--fm-accent)' : '#e6e3ec70',
                }}
              />
            ))}
            <SliderControl style={{ position: 'absolute', inset: 0, cursor: 'ew-resize' }}>
              <SliderTrack style={{ width: '100%', height: '100%' }}>
                <SliderThumb aria-label="Playback position" style={{ width: 1, height: '100%' }} />
              </SliderTrack>
            </SliderControl>
          </Seek>
          <span>{clock(active.length)}</span>
        </div>
        <div className="os-controls">
          <Latch aria-label="Shuffle tracks" pressed={shuffle} onPressedChange={setShuffle}>
            <Shuffle size={18} />
          </Latch>
          <Key aria-label="Previous track" onClick={() => change(advance(-1))}>
            <SkipBack size={20} fill="currentColor" />
          </Key>
          {playback}
          <Key aria-label="Next track" onClick={() => change(advance(1))}>
            <SkipForward size={20} fill="currentColor" />
          </Key>
          <Latch aria-label="Repeat track" pressed={loop} onPressedChange={setLoop}>
            <Repeat2 size={18} />
          </Latch>
        </div>
      </Panel>
    ),
    mixer: (
      <Panel className="os-mixer">
        <div className="os-title">
          <h3>Mixer</h3>
          <Select
            value={preset}
            className="os-select"
            label="Equalizer preset"
            options={[...Object.keys(presets), 'Custom']}
            onValueChange={audio.setPreset}
          />
        </div>
        <div className="os-level">
          {[-1, 1].map((side, i) => (
            <div className="os-led" key={side} data-active={playing} aria-hidden="true">
              {Array.from({ length: 14 }, (_, n) => (
                <i
                  key={n}
                  data-lit={n < (14 * (level + (i ? low : high) * 0.19 - 9)) / 100}
                  style={{ animationDelay: -0.1 * n - 0.27 * i + 's' }}
                />
              ))}
            </div>
          ))}
          <div className="os-knob">
            <RotaryKnob
              label="Volume"
              value={level}
              onValueChange={audio.setVolume}
              accent={accent}
              motion={motion}
            />
          </div>
          <span>
            {level ? <Volume2 size={14} /> : <VolumeX size={14} />} {level}%
          </span>
        </div>
        <Slider label="Bass" value={low} onValueChange={audio.setBass} />
        <Slider label="Treble" value={high} onValueChange={audio.setTreble} />
      </Panel>
    ),
    queue: (
      <Panel className="os-queue">
        <div className="os-title">
          <h3>Up next</h3>
          {renderPanels ? (
            <Badge variant="neutral">{queue.length} tracks</Badge>
          ) : (
            <span className="os-count">{queue.length} tracks</span>
          )}
        </div>
        <div className="os-rows">
          {queue.map((i) => (
            <Key
              key={i}
              className="os-row"
              aria-label={'Play ' + tracks[i].title}
              onClick={() => playTrack(i)}
            >
              <span>
                <Planet index={i} />
                <Play size={15} fill="currentColor" />
              </span>
              <span>
                <strong>{tracks[i].title}</strong>
                <small>{tracks[i].artist}</small>
              </span>
              <span>{clock(tracks[i].length)}</span>
            </Key>
          ))}
        </div>
      </Panel>
    ),
    preferences: (
      <Panel className="os-preferences">
        <div className="os-title">
          <h3>Preferences</h3>
          <SlidersHorizontal size={17} />
        </div>
        <div className="os-profile">
          <Avatar name="Elara Moon" online size={50} />
          <div>
            <strong>Elara Moon</strong>
            <small>Studio member</small>
          </div>
        </div>
        <Separator />
        <Switch label="Spatial echo" checked={space} onCheckedChange={audio.setEcho} />
        <Tabs
          label="Library statistics"
          items={[
            { value: 'library', label: 'Library', content: <Progress label="Storage" value={42} /> },
            {
              value: 'liked',
              label: 'Favorites',
              content: liked.length
                ? liked.map((i) => tracks[i].title).join(', ')
                : 'Like a track to save it here.',
            },
          ]}
        />
      </Panel>
    ),
    library: (
      <Panel className="os-library">
        <div className="os-title">
          <h3>Track library</h3>
          <Disc3 size={18} />
        </div>
        <DataTable
          label="recordings"
          columns={['Title', 'BPM']}
          rows={tracks.map((t) => [t.title, t.bpm])}
          pageSize={4}
        />
      </Panel>
    ),
  }
  if (renderPanels) return renderPanels(panels)
  return (
    <div
      className="os"
      style={{ '--fm-accent': accent } as CSSProperties}
      data-fm-motion={motion ? 'on' : 'off'}
    >
      <div className="os-grid">
        {panels.player}
        {panels.mixer}
        {panels.queue}
        {panels.listening}
        {panels.playlists}
        <Sessions />
        {panels.preferences}
        {panels.library}
      </div>
    </div>
  )
}

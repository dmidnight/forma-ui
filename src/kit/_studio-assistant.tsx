'use client'

import { Pause, Play } from 'lucide-react'
import { Assistant, type AssistantMessage, type AssistantReply } from './assistant'
import { Planet, tracks } from './_art'
import { history, presets, type StudioAudio } from './_showcase'
import { Button } from './button'
import { Chart } from './chart'
import { Slider } from './slider'
import { Switch } from './switch'
import './_studio-assistant.css'

type Widget =
  | { kind: 'track'; index: number }
  | { kind: 'playlist'; indices: number[] }
  | { kind: 'stats'; period: keyof typeof history }
  | { kind: 'mix'; preset: keyof typeof presets }
  | { kind: 'level'; field: 'volume' | 'bass' | 'treble'; target?: number }
  | { kind: 'echo' }
type Message = AssistantMessage<Widget>
type Reply = AssistantReply<Widget>

const intro: readonly Message[] = [
  { role: 'user', text: 'Find me a track for deep focus.' },
  {
    role: 'assistant',
    text: 'Try Celestial. Its steady 95 BPM pulse leaves room to think.',
    ui: { kind: 'track', index: 1 },
  },
]
const hints = ['Make a playlist', 'Tune my mix', 'My stats']
const duration = (seconds: number) =>
  Math.floor(seconds / 60) + ':' + String(Math.floor(seconds % 60)).padStart(2, '0')
const levels = { volume: 'Volume', bass: 'Bass', treble: 'Treble' } as const

// A local demo of a structured assistant reply. Only the renderer below can
// produce controls. A response never starts audio or changes the user's mix.
export function studioReply(
  prompt: string,
  conversation: readonly Message[],
  audio: Pick<StudioAudio, 'index' | 'bass' | 'treble' | 'volume'>,
): Reply {
  const text = prompt.toLowerCase()
  const byTempo = tracks.map((_, i) => i).sort((a, b) => tracks[a].bpm - tracks[b].bpm)
  const fast = /\b(fast|faster|upbeat|energetic|energy|workout)\b/.test(text)
  if (/\b(playlists?|queue|track list|songs|tracks)\b/.test(text)) {
    const indices = fast ? byTempo.slice(-3).reverse() : byTempo.slice(0, 3)
    return {
      text: fast ? 'Three quicker tracks to get moving.' : 'Here’s a mellow trio, starting slow.',
      ui: { kind: 'playlist', indices },
    }
  }
  if (
    /\b(stats?|activity|how (often|long|much)|insights?|history|week|month|year|chart|graph|listening time)\b/.test(
      text,
    )
  ) {
    const period = /year/.test(text) ? 'Year' : /month/.test(text) ? 'Month' : 'Week'
    const total = history[period].points.reduce((sum, n) => sum + n, 0)
    const time = period === 'Week' ? Math.floor(total / 60) + 'h ' + (total % 60) + 'm' : total + 'h'
    return {
      text: 'You listened for ' + time + ' this ' + period.toLowerCase() + '.',
      ui: { kind: 'stats', period },
    }
  }
  if (/\b(echo|spatial|reverb)\b/.test(text))
    return { text: 'Use the echo switch to add a little space between notes.', ui: { kind: 'echo' } }
  const field = /\b(volume|quieter|louder|mute|softer)\b/.test(text)
    ? 'volume'
    : /\b(bass|low end)\b/.test(text)
      ? 'bass'
      : /\b(treble|high end)\b/.test(text)
        ? 'treble'
        : undefined
  if (field && !text.includes('deep bass')) {
    const amount = text.match(/\b(100|\d{1,2})\b/)
    const target = amount ? Number(amount[0]) : /\bmute\b/.test(text) ? 0 : undefined
    return {
      text:
        levels[field] +
        ' is at ' +
        audio[field] +
        '%. ' +
        (target !== undefined
          ? 'Apply the new level when you’re ready.'
          : 'Move the slider to adjust it live.'),
      ui: { kind: 'level', field, target },
    }
  }
  if (
    /\b(mix|mixer|warm|warmer|deep bass|eq|equalizer|bright|brighter|balanced|balance|preset|tune)\b/.test(
      text,
    )
  ) {
    const preset = /warm|deep bass/.test(text) ? 'Deep bass' : /bright/.test(text) ? 'Bright' : 'Balanced'
    return { text: 'Try ' + preset + ' or dial in your own mix.', ui: { kind: 'mix', preset } }
  }
  const named = tracks.findIndex((track) => text.includes(track.title.toLowerCase()))
  if (
    named >= 0 ||
    fast ||
    /\b(another|other|else|song|track|recommend|recommendation|something|play|pause|next|resume|music|artist|listening|playing|current|calm|focus|sleep|slow|slower|bpm|chill)\b/.test(
      text,
    )
  ) {
    const previous = [...conversation]
      .reverse()
      .find((message) => message.role === 'assistant' && message.ui?.kind === 'track')
    const last =
      previous?.role === 'assistant' && previous.ui?.kind === 'track' ? previous.ui.index : audio.index
    const current = /\b(current|playing|listening|pause|resume|play it|artist)\b/.test(text)
    const slow = /\b(slow|slower|chill|calm|sleep)\b/.test(text)
    const choice =
      named >= 0
        ? named
        : text.includes('play it')
          ? last
          : current
            ? audio.index
            : slow
              ? byTempo[0]
              : fast
                ? byTempo[byTempo.length - 1]
                : (last + 1) % tracks.length
    const track = tracks[choice]
    return {
      text:
        (choice === audio.index ? 'Your current track is ' : 'Try ') +
        track.title +
        ' by ' +
        track.artist +
        ' at ' +
        track.bpm +
        ' BPM.',
      ui: { kind: 'track', index: choice },
    }
  }
  return {
    text: 'I’m Astra, the Orbit FM demo assistant. I can suggest a track, adjust your mix or show your listening stats. Try “More bass” or “Something slower”.',
  }
}

function Recommendation({ index, audio }: { index: number; audio: StudioAudio }) {
  const track = tracks[index]
  const active = audio.index === index
  const playing = active && audio.playing
  const progress = active ? audio.position / track.length : 0
  return (
    <div
      className="os-suggestion"
      style={{ background: 'linear-gradient(120deg,' + track.hue + '29, #ffffff06 96%), var(--fm-well)' }}
    >
      <div className="os-suggestion-art">
        <Planet index={index} />
      </div>
      <div className="os-suggestion-info">
        <strong>{track.title}</strong>
        <small>
          {track.artist} · {duration(track.length)}
        </small>
        <div className="os-suggestion-wave" data-playing={playing} aria-hidden="true">
          {Array.from({ length: 38 }, (_, i) => (
            <i
              key={i}
              style={{
                height: 18 + 72 * Math.abs(Math.sin((i + index) * 3.76) * Math.sin(i * 0.18 + 0.63)) + '%',
                background: track.hue,
                animationDuration: 60 / track.bpm + 's',
                animationDelay: -i * 0.13 + 's',
                opacity: i / 38 < progress ? 1 : 0.54,
              }}
            />
          ))}
        </div>
      </div>
      <Button
        className="os-suggestion-play"
        label={(playing ? 'Pause ' : 'Play ') + track.title + ' in chat'}
        onClick={() => audio.playTrack(index)}
      >
        {playing ? <Pause size={17} fill="currentColor" /> : <Play size={17} fill="currentColor" />}
      </Button>
      {active && audio.error && <span role="alert">{audio.error}</span>}
    </div>
  )
}

function WidgetView({ widget, audio }: { widget: Widget; audio: StudioAudio }) {
  switch (widget.kind) {
    case 'track':
      return <Recommendation index={widget.index} audio={audio} />
    case 'playlist':
      return (
        <div className="os-chat-list">
          {widget.indices.map((i) => {
            const track = tracks[i]
            const playing = audio.playing && audio.index === i
            return (
              <Button
                variant="ghost"
                key={track.title}
                label={(playing ? 'Pause ' : 'Play ') + track.title + ' in playlist'}
                onClick={() => audio.playTrack(i)}
              >
                <span>
                  <Planet index={i} />
                </span>
                <strong>{track.title}</strong>
                <small>{track.bpm} BPM</small>
                {playing ? <Pause size={15} fill="currentColor" /> : <Play size={15} fill="currentColor" />}
              </Button>
            )
          })}
          {audio.error && <span role="alert">{audio.error}</span>}
        </div>
      )
    case 'stats': {
      const { points, labels, unit } = history[widget.period]
      return (
        <div className="os-chat-tool">
          <Chart
            label={'Listening stats for the ' + widget.period.toLowerCase()}
            unit={unit}
            data={points.map((value, i) => ({ label: labels[i], value }))}
          />
        </div>
      )
    }
    case 'mix':
      return (
        <div className="os-chat-tool">
          <Slider label="Chat bass" displayLabel="Bass" value={audio.bass} onValueChange={audio.setBass} />
          <Slider
            label="Chat treble"
            displayLabel="Treble"
            value={audio.treble}
            onValueChange={audio.setTreble}
          />
          <Button
            variant="secondary"
            aria-pressed={audio.preset === widget.preset}
            onClick={() => audio.setPreset(widget.preset)}
          >
            {audio.preset === widget.preset ? widget.preset + ' applied' : 'Apply ' + widget.preset}
          </Button>
        </div>
      )
    case 'echo':
      return (
        <div className="os-chat-tool">
          <Switch label="Studio echo" checked={audio.echo} onCheckedChange={audio.setEcho} />
        </div>
      )
    case 'level': {
      const { field, target } = widget
      const set = { volume: audio.setVolume, bass: audio.setBass, treble: audio.setTreble }[field]
      return (
        <div className="os-chat-tool">
          <Slider
            label={'Chat ' + field}
            displayLabel={levels[field]}
            value={audio[field]}
            onValueChange={set}
          />
          {target !== undefined && (
            <Button variant="secondary" disabled={audio[field] === target} onClick={() => set(target)}>
              {audio[field] === target ? 'Applied' : 'Set ' + field + ' to ' + target + '%'}
            </Button>
          )}
        </div>
      )
    }
  }
}

export function StudioAssistant({
  audio,
  motion = true,
  onEngage,
}: {
  audio: StudioAudio
  motion?: boolean
  onEngage?: () => void
}) {
  return (
    <Assistant<Widget>
      name="Astra"
      description="AI demo"
      placeholder="Ask Astra about music…"
      initialMessages={intro}
      suggestions={hints}
      motion={motion}
      onEngage={onEngage}
      respond={async (prompt, conversation, signal) => {
        if (motion)
          await new Promise<void>((resolve) => {
            const timer = setTimeout(resolve, 520)
            signal.addEventListener(
              'abort',
              () => {
                clearTimeout(timer)
                resolve()
              },
              { once: true },
            )
          })
        return studioReply(prompt, conversation, audio)
      }}
      renderUI={(widget) => <WidgetView widget={widget} audio={audio} />}
    />
  )
}

import { useState, type ReactNode } from 'react'
import { Button } from '@ui-sdk/react/button'
import { GitBranch, Headphones } from 'lucide-react'
import { Alert } from '../kit/alert'
import { Attachment } from '../kit/attachment'
import { Avatar } from '../kit/avatar'
import { Badge } from '../kit/badge'
import { Bubble } from '../kit/bubble'
import { CodeBlock } from '../kit/code-block'
import { DataTable } from '../kit/data-table'
import { Empty } from '../kit/empty'
import { Item } from '../kit/item'
import { Kbd } from '../kit/kbd'
import { Marker } from '../kit/marker'
import { Message } from '../kit/message'
import { MessageScroller } from '../kit/message-scroller'
import { Progress } from '../kit/progress'
import { Skeleton } from '../kit/skeleton'
import { Spinner } from '../kit/spinner'
import { Table } from '../kit/table'
import { Trace } from '../kit/trace'
import { Typography } from '../kit/typography'
import { Showcase } from '../kit/_showcase'
import { StudioAssistant } from '../kit/_studio-assistant'
import type { Demos } from './types'

function Stack({ children }: { children: ReactNode }) {
  return <div style={{ display: 'grid', width: 264, maxWidth: '100%', gap: 15 }}>{children}</div>
}

function AlertDemo() {
  const [visible, setVisible] = useState(true)
  return visible ? (
    <Stack>
      <Alert title="Mix exported" onDismiss={() => setVisible(false)}>
        Your WAV file is ready.
      </Alert>
    </Stack>
  ) : (
    <Button className="fm-key" onClick={() => setVisible(true)}>
      Restore alert
    </Button>
  )
}

function ItemDemo() {
  const [details, setDetails] = useState(false)
  return (
    <Stack>
      <Item title="Solar drift" icon={<Headphones size={20} />} onClick={() => setDetails(!details)}>
        {details ? '96 kHz · 24-bit stereo' : 'Final mix · 03:42'}
      </Item>
    </Stack>
  )
}

function ProgressDemo() {
  const [amount, setAmount] = useState(64)
  return (
    <Stack>
      <Progress label="Rendering frames" value={amount} />
      <Button
        className="fm-key"
        style={{ justifySelf: 'center' }}
        onClick={() => setAmount(amount === 100 ? 0 : Math.min(amount + 12, 100))}
      >
        {amount === 100 ? 'Restart render' : 'Render next batch'}
      </Button>
    </Stack>
  )
}

const sample = 'const orbit = {\n  speed: 0.8,\n  axis: "y"\n}'
const file = 'data:application/json;charset=utf-8,%7B%22bpm%22%3A120%2C%22key%22%3A%22Am%22%7D'
const tracks = [
  ['Orbit', 124],
  ['Zenith', 90],
  ['Daybreak', 108],
  ['Flux', 136],
  ['Altitude', 88],
]
const transcript = [
  'Which take?',
  'Try the second.',
  'The one with the bass?',
  'Yes. Trim the intro.',
  'How much?',
  'Two bars.',
  'Saved as take 03.',
]

export const display: Demos = {
  assistant: {
    render: ({ motion }) => (
      <Showcase
        motion={motion}
        renderPanels={({ audio }) => <StudioAssistant audio={audio} motion={motion} />}
      />
    ),
    help: 'Ask for a track, a volume control or your listening stats. This local demo turns each reply into interactive UI.',
    usage: `<Assistant
      description="Local demo"
      suggestions={["Show volume", "Show tempo"]}
      respond={(prompt) => {
        const tempo = /tempo/i.test(prompt)
        return {
          text: tempo ? "Set a tempo in BPM." : "Choose a volume.",
          ui: { label: tempo ? "Tempo" : "Volume", max: tempo ? 180 : 100 }
        }
      }}
      renderUI={({ label, max }) => (
        <input aria-label={label} type="range" max={max} />
      )}
    />`,
  },
  alert: {
    render: () => <AlertDemo />,
    usage: '<Alert title="Mix exported">Your WAV file is ready.</Alert>',
    help: 'Dismiss the alert, then restore it. Use the warning variant for urgent announcements.',
  },
  attachment: {
    render: () => (
      <Stack>
        <Attachment name="orbit.json" detail="Session preset · 22 B" href={file} />
      </Stack>
    ),
    usage: `<Attachment name="orbit.json" detail="Session preset · 22 B" href="${file}" />`,
    help: 'Download a tiny local preset. You can also pass progress or onRemove to show upload and removal controls.',
  },
  avatar: {
    render: () => (
      <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
        <Avatar name="Rio Vega" size={44} />
        <Avatar name="Ada Kim" size={76} online />
        <Avatar name="Max Lee" size={44} online={false} />
      </div>
    ),
    usage: '<Avatar name="Ada Kim" size={76} online />',
    help: 'Supply src for a photo. Initials stay visible while it loads and serve as a fallback if it fails.',
  },
  badge: {
    render: () => (
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'center' }}>
        <Badge>Live</Badge>
        <Badge variant="success">Synced</Badge>
        <Badge variant="neutral">Idle</Badge>
      </div>
    ),
    usage: '<Badge>Live</Badge>',
    help: 'Use accent, success or neutral to distinguish short status labels.',
  },
  bubble: {
    render: () => (
      <Stack>
        <Bubble>Ready for playback?</Bubble>
        <Bubble side="right">Start at bar 16.</Bubble>
      </Stack>
    ),
    usage: '<Bubble side="right">Start at bar 16.</Bubble>',
    help: 'Choose left or right to distinguish each speaker in a conversation.',
  },
  'code-block': {
    render: () => (
      <Stack>
        <CodeBlock language="JavaScript" code={sample} />
      </Stack>
    ),
    usage: `<CodeBlock language="JavaScript" code={${JSON.stringify(sample)}} />`,
    help: 'Copy the snippet. If clipboard access is unavailable, select it manually.',
  },
  'data-table': {
    render: () => (
      <Stack>
        <DataTable label="tracks" columns={['Track', 'BPM']} rows={tracks} pageSize={3} />
      </Stack>
    ),
    usage: `<DataTable label="tracks" columns={["Track", "BPM"]} rows={${JSON.stringify(tracks)}} pageSize={3} />`,
    help: 'Type to filter tracks, press a column to sort, and use the arrow buttons to page through results.',
  },
  empty: {
    render: () => (
      <Stack>
        <Empty title="No orbits saved">Saved routes will appear here.</Empty>
      </Stack>
    ),
    usage: '<Empty title="No orbits saved">Saved routes will appear here.</Empty>',
    help: 'Describe an empty view. Pass a button or link through action to offer a next step.',
  },
  item: {
    render: () => <ItemDemo />,
    usage: '<Item title="Solar drift">Final mix · 03:42</Item>',
    help: 'Press the track to switch between its duration and recording format.',
  },
  kbd: {
    render: () => (
      <div style={{ fontSize: 19, display: 'flex', gap: 10 }}>
        <Kbd>⌘</Kbd>
        <Kbd>⇧</Kbd>
        <Kbd>K</Kbd>
      </div>
    ),
    usage: '<><Kbd>⌘</Kbd> <Kbd>⇧</Kbd> <Kbd>K</Kbd></>',
    help: 'Show a keyboard shortcut. The keycaps are labels and do not bind hotkeys.',
  },
  marker: {
    render: () => (
      <Stack>
        <Marker icon={<GitBranch size={13} aria-hidden="true" />}>New take started</Marker>
      </Stack>
    ),
    usage: '<Marker>New take started</Marker>',
    help: 'Separate conversation turns with a timestamp or short system update.',
  },
  message: {
    render: () => (
      <Stack>
        <Message author="Luna Park" time="9:42 AM">
          The synth sounds great. Can you bring up the vocals?
        </Message>
      </Stack>
    ),
    usage: '<Message author="Luna Park" time="9:42 AM">The synth sounds great.</Message>',
    help: 'Group an avatar, author and timestamp with the contents of a message.',
  },
  'message-scroller': {
    render: () => (
      <Stack>
        <MessageScroller label="Studio notes" height={182}>
          {transcript.map((text, index) => (
            <Bubble key={text} side={index % 2 ? 'left' : 'right'}>
              {text}
            </Bubble>
          ))}
        </MessageScroller>
      </Stack>
    ),
    usage: `<MessageScroller label="Studio notes" height={160}>{${JSON.stringify(transcript)}.map(text => <p key={text}>{text}</p>)}</MessageScroller>`,
    help: 'Scroll up to review earlier messages. Use the down button to resume following new messages.',
  },
  progress: {
    render: () => <ProgressDemo />,
    usage: '<Progress label="Rendering frames" value={64} />',
    help: 'Render another batch to advance the bar. Pass null for an indeterminate task.',
  },
  skeleton: {
    render: () => (
      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <Skeleton circle width={52} />
        <div style={{ display: 'grid', gap: 12 }}>
          <Skeleton width={168} />
          <Skeleton width={108} height={10} />
        </div>
      </div>
    ),
    usage: '<Skeleton width={168} height={14} />',
    help: 'Reserve space for content as it loads. The shimmer respects reduced motion.',
  },
  spinner: {
    render: () => <Spinner size={100} label="Syncing tracks" />,
    usage: '<Spinner size={40} label="Syncing tracks" />',
    help: 'Show an ongoing task with a rotating indicator and an accessible label.',
  },
  table: {
    render: () => (
      <Stack>
        <Table
          label="Audio channels"
          columns={['Channel', 'Bus', 'Level']}
          rows={[
            ['Bass', 'A', '−8 dB'],
            ['Synth', 'B', '−4 dB'],
            ['Drums', 'A', '−2 dB'],
          ]}
        />
      </Stack>
    ),
    usage:
      '<Table label="Audio channels" columns={["Channel", "Bus", "Level"]} rows={[["Bass", "A", "−8 dB"], ["Synth", "B", "−4 dB"]]} />',
    help: 'Read the channel levels across a semantic table. Wide tables can scroll horizontally.',
  },
  trace: {
    render: () => (
      <Stack>
        <Trace
          title="Mastering session"
          steps={['Analyzed track levels', 'Balanced channels', 'Rendered stereo mix']}
          defaultOpen
        />
      </Stack>
    ),
    usage:
      '<Trace title="Mastering session" steps={["Analyzed track levels", "Balanced channels", "Rendered stereo mix"]} defaultOpen />',
    help: 'Press the session title to expand or collapse the recorded steps.',
  },
  typography: {
    render: () => (
      <div style={{ display: 'grid', gap: 6, textAlign: 'center' }}>
        <Typography as="small">SESSION 04</Typography>
        <Typography as="h1">Afterglow</Typography>
        <Typography>Field recordings from dusk.</Typography>
      </div>
    ),
    usage:
      '<><Typography as="h1">Afterglow</Typography><Typography>Field recordings from dusk.</Typography></>',
    help: 'Choose a semantic heading, paragraph, small label or inline code treatment with as.',
  },
}

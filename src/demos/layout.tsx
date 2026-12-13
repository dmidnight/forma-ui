import { useState } from 'react'
import { Satellite, ArrowRight, ArrowLeft, AudioLines } from 'lucide-react'
import { Card } from '../kit/card'
import { AspectRatio } from '../kit/aspect-ratio'
import { Carousel } from '../kit/carousel'
import { Orbit } from '../kit/orbit'
import { Gravity } from '../kit/gravity'
import { Chart } from '../kit/chart'
import { Resizable } from '../kit/resizable'
import { Direction } from '../kit/direction'
import { ScrollArea } from '../kit/scroll-area'
import { Separator } from '../kit/separator'
import { Planet, tracks } from '../kit/_art'
import { Button } from '../kit/button'
import type { Demos } from './types'

function DirectionDemo() {
  const [rtl, set] = useState(false)
  return (
    <Direction dir={rtl ? 'rtl' : 'ltr'} className="fm-panel" style={{ width: 240, padding: 18 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 18 }}>
        <Satellite size={18} />
        Lunar Station
      </div>
      <Button label="Change reading direction" onClick={() => set(!rtl)}>
        {rtl ? <ArrowLeft size={16} /> : <ArrowRight size={16} />} {rtl ? 'Right to left' : 'Left to right'}
      </Button>
    </Direction>
  )
}
export const layout: Demos = {
  gravity: {
    render: ({ motion, depth }) => (
      <Gravity
        label="Gemstones"
        axes={['Warm', 'Cool', 'Dark']}
        motion={motion}
        depth={depth}
        defaultWeights={[60, 20, 20]}
        items={[
          { id: 'sun', label: 'Sunstone', weights: [92, 4, 4], color: '#ff6c26' },
          { id: 'sea', label: 'Aquamarine', weights: [5, 94, 1], color: '#28cdd4' },
          { id: 'rose', label: 'Rose quartz', weights: [48, 50, 2], color: '#fca4c0' },
          { id: 'onyx', label: 'Onyx', weights: [5, 5, 90], color: '#626877' },
          { id: 'amethyst', label: 'Amethyst', weights: [10, 45, 45], color: '#945ef8' },
        ]}
        renderItem={(item) => (
          <span
            style={{
              display: 'block',
              height: '95%',
              maxWidth: '100%',
              aspectRatio: 1,
              borderRadius: '50%',
              background:
                'radial-gradient(ellipse 18% 9% at 34% 15%, #fffffff2, transparent), radial-gradient(ellipse 42% 22% at 50% 89%, #fff7, transparent), radial-gradient(circle at 37% 28%, #ffffff50, transparent 39%, #08001eab 73%, transparent 89%), ' +
                item.color,
              boxShadow:
                'inset 0 1px 3px #fff9, inset 0 -3px 8px ' + item.color + ', 0 7px 24px ' + item.color + '42',
            }}
          />
        )}
      />
    ),
    help: 'Drag the point to blend three preferences, tap a corner or select a gem. Drag the nearest gem to tilt it.',
    usage: `<Gravity
      label="Gemstones"
      axes={["Warm", "Cool", "Dark"]}
      items={[
        { id: "sun", label: "Sunstone", weights: [1, 0, 0], color: "#ff762a" },
        { id: "sea", label: "Aquamarine", weights: [0, 1, 0], color: "#28cdd4" },
        { id: "onyx", label: "Onyx", weights: [0, 0, 1], color: "#505668" },
      ]}
      renderItem={item => (
        <span style={{
          display: "block", height: "90%", aspectRatio: 1, borderRadius: "50%",
          background: "radial-gradient(circle at 35% 22%, #fff, transparent 20%, #0009 85%), " + item.color
        }} />
      )}
    />`,
  },
  'aspect-ratio': {
    render: () => (
      <AspectRatio>
        <Planet index={2} />
      </AspectRatio>
    ),
    usage: '<AspectRatio ratio={16/9}>Widescreen</AspectRatio>',
    help: 'The display keeps its 16:9 frame as the available width changes.',
  },
  card: {
    render: () => (
      <Card title="Orbit One" description="Ambient collection">
        <div style={{ height: 106, borderRadius: 8, overflow: 'hidden' }}>
          <Planet />
        </div>
      </Card>
    ),
    usage: '<Card title="Orbit One" footer="8 tracks">Ambient collection</Card>',
    help: 'Move the pointer across the cover to tilt the entire surface in 3D.',
  },
  carousel: {
    render: () => (
      <Carousel
        label="album"
        items={[0, 2, 1].map((i) => (
          <div style={{ height: 150 }} key={i}>
            <Planet index={i} />
          </div>
        ))}
      />
    ),
    usage: '<Carousel label="album" items={["Solar", "Lunar", "Violet"]} />',
    help: 'Swipe or use the arrow buttons to move through the album covers.',
  },
  orbit: {
    render: ({ motion, depth }) => (
      <Orbit
        className="album-orbit"
        label="Orbit album"
        motion={motion}
        depth={depth}
        items={tracks.map(({ title, artist, hue }, index) => ({
          label: title,
          width: 300,
          content: (
            <div className="orbit-cover">
              <Planet index={index} />
              <strong>{title}</strong>
              <span>{artist}</span>
              <AudioLines color={hue} size={26} aria-hidden="true" />
            </div>
          ),
        }))}
      />
    ),
    usage: `<Orbit
      label="Albums"
      defaultValue={1}
      items={["Pale Orbit", "Solar Drift", "Celestial"].map((label, i) => ({
        label,
        width: 300,
        content: (
          <article style={{
            height: 260, padding: 20, borderRadius: 18, color: "white",
            display: "grid", alignItems: "end", fontSize: 26,
            background: "radial-gradient(circle at 30% 20%, " +
              ["#39d4ab", "#fa712a", "#8970eb"][i] + ", #0a0b11 72%)"
          }}>
            {label}
          </article>
        )
      }))}
    />`,
    help: 'Drag to rotate or tilt the panels. Click a side panel to bring it forward, or focus the carousel and use the arrow keys.',
  },
  chart: {
    render: () => (
      <Chart
        label="Listening hours"
        unit="h"
        data={[3, 5, 2, 4, 7, 5, 3].map((value, i) => ({
          value,
          label: ['M', 'Tu', 'W', 'Th', 'F', 'Sa', 'Su'][i],
        }))}
      />
    ),
    usage:
      '<Chart label="Streams" data={[{label:"Mon", value:8}, {label:"Tue", value:13}, {label:"Wed", value:6}]} />',
    help: 'Focus or hover on a column to inspect its value.',
  },
  direction: {
    render: () => <DirectionDemo />,
    usage: '<Direction dir="rtl">مرحبا</Direction>',
    help: 'Switch the reading direction. The content and nested controls follow the text flow.',
  },
  resizable: {
    render: () => <Resizable label="Resize channel panels" start="Left" end="Right" />,
    usage: '<Resizable label="Resize channels" start="Left" end="Right" />',
    help: 'Drag the center grip, or focus it and press the arrow keys.',
  },
  'scroll-area': {
    render: () => (
      <ScrollArea label="Archive">
        {['Apollo', 'Artemis', 'Atlas', 'Mercury', 'Odyssey', 'Orion', 'Pioneer', 'Soyuz', 'Voyager'].map(
          (v, i) => (
            <div style={{ padding: '9px 4px', borderBottom: '1px solid #ffffff18' }} key={v}>
              <span style={{ color: 'var(--fm-accent)', marginRight: 15 }}>0{i + 1}</span>
              {v}
            </div>
          ),
        )}
      </ScrollArea>
    ),
    usage:
      '<ScrollArea label="Archive" height={100}>{Array.from({length:24},(_,i)=><p key={i}>Log {i+1}</p>)}</ScrollArea>',
    help: 'Scroll through the archive or drag the illuminated thumb.',
  },
  separator: {
    render: () => (
      <div className="fm-panel" style={{ display: 'grid', gap: 15, padding: 20, width: '100%' }}>
        <strong>Listening party</strong>
        <Separator />
        <span>Friday · 8:30 PM</span>
      </div>
    ),
    usage: '<div>Session<Separator />Friday</div>',
    help: 'Separate related sections with an inset horizontal or vertical groove.',
  },
}

'use client'
import { AudioLines, ChartNoAxesColumn, ListMusic, SlidersVertical, Settings2, Sparkles } from 'lucide-react'
import { useState } from 'react'
import { Orbit, type OrbitItem } from './orbit'
import { Showcase, type ShowcasePanels } from './_showcase'
import { StudioAssistant } from './_studio-assistant'
import './_instruments.css'

export function Instruments({
  motion = true,
  depth = 0.84,
  accent = '#ff702f',
  panel,
  onPanelChange,
}: {
  motion?: boolean
  depth?: number
  accent?: string
  panel?: string
  onPanelChange?: (panel: string) => void
}) {
  const [focus, setFocus] = useState('Player')
  function select(label: string) {
    if (panel === undefined) setFocus(label)
    onPanelChange?.(label)
  }
  const render = ({ player, queue, preferences, mixer, listening, audio }: ShowcasePanels) => {
    const items: OrbitItem[] = [
      { label: 'Insights', icon: <ChartNoAxesColumn size={20} />, content: listening },
      { label: 'Queue', icon: <ListMusic size={20} />, content: queue },
      {
        label: 'Assistant',
        icon: <Sparkles size={20} />,
        width: 444,
        content: <StudioAssistant audio={audio} motion={motion} onEngage={() => select('Assistant')} />,
      },
      { label: 'Player', icon: <AudioLines size={20} />, width: 502, content: player },
      { label: 'Mixer', icon: <SlidersVertical size={19} />, content: mixer },
      { label: 'Settings', icon: <Settings2 size={20} />, content: preferences },
    ]
    return (
      <Orbit
        fullScreen
        className="os fm-instruments"
        items={items}
        label="Orbit FM"
        value={items.findIndex((item) => item.label === (panel ?? focus))}
        onValueChange={(i) => select(items[i].label)}
        motion={motion}
        depth={depth}
      />
    )
  }
  return <Showcase accent={accent} motion={motion} renderPanels={render} />
}

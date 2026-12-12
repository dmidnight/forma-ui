import { useState, type ReactNode } from 'react'
import { AudioLines, Box, CircleDot, Disc3, Folder, Layers, Moon, Orbit, Radio, Sparkles } from 'lucide-react'
import { Accordion } from '../kit/accordion'
import { AlertDialog } from '../kit/alert-dialog'
import { Breadcrumb } from '../kit/breadcrumb'
import { Collapsible } from '../kit/collapsible'
import { Command } from '../kit/command'
import { ContextMenu } from '../kit/context-menu'
import { Dialog } from '../kit/dialog'
import { Drawer } from '../kit/drawer'
import { DropdownMenu } from '../kit/dropdown-menu'
import { HoverCard } from '../kit/hover-card'
import { Menubar } from '../kit/menubar'
import { NavigationMenu } from '../kit/navigation-menu'
import { Pagination } from '../kit/pagination'
import { Popover } from '../kit/popover'
import { Sheet } from '../kit/sheet'
import { Sidebar } from '../kit/sidebar'
import { Switch } from '../kit/switch'
import { Tabs } from '../kit/tabs'
import { Toast } from '../kit/toast'
import { Tooltip } from '../kit/tooltip'
import type { Demos } from './types'

function Feedback({ children }: { children: (select: (value: string) => void) => ReactNode }) {
  const [message, setMessage] = useState('')
  return (
    <div style={{ display: 'grid', justifyItems: 'center', gap: 12 }}>
      {children(setMessage)}
      <output style={{ color: 'var(--fm-muted)', fontSize: 12 }} hidden={!message}>
        {message}
      </output>
    </div>
  )
}

const mix = [
  { value: 'Vocals', label: 'Vocals', icon: <AudioLines size={15} /> },
  { value: 'Bass', label: 'Bass', icon: <Disc3 size={15} /> },
  { value: 'Synth', label: 'Synth', icon: <Radio size={15} /> },
]
const projects = [
  { value: 'Transit', label: 'Transit', icon: <Orbit size={15} /> },
  { value: 'Luna', label: 'Luna', icon: <Moon size={15} /> },
  { value: 'Spectra', label: 'Spectra', icon: <Sparkles size={15} /> },
]

export const navigation: Demos = {
  accordion: {
    render: () => (
      <Accordion
        label="Telescope"
        defaultValue={['lens']}
        items={[
          {
            label: 'Optics',
            value: 'lens',
            icon: <CircleDot size={16} />,
            content: '200 mm reflector · 1,000 mm focal length',
          },
          {
            label: 'Mount',
            value: 'mount',
            icon: <Orbit size={16} />,
            content: 'Equatorial with automatic tracking',
          },
          {
            label: 'Camera',
            value: 'camera',
            icon: <Box size={16} />,
            content: 'Cooled 26 MP sensor · 16-bit RAW',
          },
        ]}
      />
    ),
    usage:
      '<Accordion label="Telescope" items={[{ label: "Optics", value: "lens", content: "200 mm reflector" }, { label: "Camera", value: "camera", content: "26 MP" }]} />',
    help: 'Expand a section with Enter. Move between headers with the arrow keys.',
  },
  'alert-dialog': {
    render: () => (
      <Feedback>
        {(select) => (
          <AlertDialog
            label="Reset mix"
            title="Reset this mix?"
            description="Return every channel to its starting level."
            actionLabel="Reset"
            onAction={() => select('Mix reset')}
          />
        )}
      </Feedback>
    ),
    usage:
      '<AlertDialog label="Reset mix" title="Reset this mix?" actionLabel="Reset" onAction={() => console.log("Reset")} />',
    help: 'Open the prompt and choose Cancel or Reset. The confirmation is reserved for a person.',
  },
  breadcrumb: {
    render: () => (
      <Feedback>
        {(select) => (
          <Breadcrumb
            label="Project path"
            onSelect={select}
            items={[
              { label: 'Files', value: 'All files', icon: <Folder size={14} /> },
              { label: 'Luna', value: 'Luna project' },
              { label: 'Mix 03', value: 'mix' },
            ]}
          />
        )}
      </Feedback>
    ),
    usage:
      '<Breadcrumb label="Project path" items={[{ value: "files", label: "Files", href: "/files" }, { value: "mix", label: "Mix" }]} />',
    help: 'Choose a parent in the path. The last segment marks the current page.',
  },
  collapsible: {
    render: () => (
      <Collapsible label="Session details" defaultOpen>
        96 kHz · 24 bit · Stereo
        <br />8 channels · 03:42
      </Collapsible>
    ),
    usage: '<Collapsible label="Session details">96 kHz · 24 bit · Stereo</Collapsible>',
    help: 'Toggle the panel with a click, Space or Enter.',
  },
  command: {
    render: () => (
      <Feedback>
        {(select) => (
          <Command
            label="Open project"
            placeholder="Open a project…"
            items={projects}
            onSelect={(v) => select('Opened ' + v)}
          />
        )}
      </Feedback>
    ),
    usage:
      '<Command label="Open project" items={[{ label: "Luna", value: "luna" }]} onSelect={console.log} />',
    help: 'Type to filter projects, move with the arrow keys and press Enter to select.',
  },
  'context-menu': {
    render: () => (
      <Feedback>
        {(select) => (
          <ContextMenu
            label="Right-click track"
            onSelect={select}
            items={[
              { value: 'Track muted', label: 'Mute track' },
              { value: 'Track soloed', label: 'Solo track' },
            ]}
          />
        )}
      </Feedback>
    ),
    usage: '<ContextMenu label="Track" items={[{ label: "Mute", value: "mute" }]} onSelect={console.log} />',
    help: 'Right-click, long-press or use Shift+F10. The three-dot button also opens the menu.',
  },
  dialog: {
    render: () => (
      <Feedback>
        {(select) => (
          <Dialog
            label="Export mix"
            title="Export this mix?"
            description="Luna.wav · 48 kHz · Stereo"
            actionLabel="Preview export"
            onAction={() => select('Export preview ready')}
          />
        )}
      </Feedback>
    ),
    usage: '<Dialog label="Export mix" title="Export settings" description="Luna.wav · 48 kHz" />',
    help: 'Open the dialog to preview an export. Escape returns focus to the trigger.',
  },
  drawer: {
    render: () => (
      <Drawer label="Mixer channels" title="Channels" description="Choose a track to monitor.">
        <Tabs
          label="Channel monitor"
          items={mix.map((item, i) => ({ ...item, content: ['−6 dB', '−9 dB', '−12 dB'][i] }))}
        />
      </Drawer>
    ),
    usage: '<Drawer label="Mixer channels" title="Channels">Vocals · Bass · Synth</Drawer>',
    help: 'Inspect the channel levels. Drag the handle down or press Escape to dismiss.',
  },
  'dropdown-menu': {
    render: () => (
      <Feedback>{(select) => <DropdownMenu label="Select track" items={mix} onSelect={select} />}</Feedback>
    ),
    usage:
      '<DropdownMenu label="Select track" items={[{ label: "Bass", value: "bass" }]} onSelect={console.log} />',
    help: 'Open the list, choose an item or type the first letters of a track.',
  },
  'hover-card': {
    render: () => (
      <HoverCard label="@luna">
        <strong>Luna Park</strong>
        <br />
        Sound designer · Berlin
        <br />
        12 public soundscapes
      </HoverCard>
    ),
    usage: '<HoverCard label="@luna">Luna Park · Sound designer</HoverCard>',
    help: 'Hover or focus the handle to preview the profile. Tap for a touch preview.',
  },
  menubar: {
    render: () => (
      <Feedback>
        {(select) => (
          <Menubar
            label="Studio menus"
            onSelect={select}
            items={[
              {
                label: 'File',
                items: [
                  { label: 'New', value: 'New session' },
                  { label: 'Save', value: 'Session saved' },
                ],
              },
              {
                label: 'Edit',
                items: [
                  { label: 'Undo', value: 'Edit undone' },
                  { label: 'Redo', value: 'Edit restored' },
                ],
              },
              {
                label: 'View',
                items: [
                  { label: 'Mixer', value: 'Mixer view' },
                  { label: 'Timeline', value: 'Timeline view' },
                ],
              },
            ]}
          />
        )}
      </Feedback>
    ),
    usage:
      '<Menubar label="Studio menus" items={[{ label: "File", items: [{ label: "Save", value: "save" }] }]} onSelect={console.log} />',
    help: 'Use Left and Right to switch menus, Down to enter and Enter to choose an action.',
  },
  'navigation-menu': {
    render: () => (
      <Feedback>
        {(select) => (
          <NavigationMenu
            label="Workspace"
            onSelect={select}
            items={[
              { label: 'Projects', items: projects },
              { label: 'Tracks', items: mix },
            ]}
          />
        )}
      </Feedback>
    ),
    usage:
      '<NavigationMenu label="Workspace" items={[{ label: "Projects", items: [{ label: "Luna", value: "luna", href: "/luna" }] }]} />',
    help: 'Explore each group by pointer or keyboard. Choose a destination to preview its name.',
  },
  pagination: {
    render: () => <Pagination count={4} defaultPage={2} label="Library pages" />,
    usage: '<Pagination label="Library pages" count={4} defaultPage={2} onPageChange={console.log} />',
    help: 'Choose a numbered key or step forward and backward through the library.',
  },
  popover: {
    render: () => (
      <Popover label="Snap settings" title="Snap to grid">
        <Switch label="Align clips to beats" defaultChecked />
      </Popover>
    ),
    usage: '<Popover label="Snap settings"><label><input type="checkbox" /> Align clips</label></Popover>',
    help: 'Open a floating control, toggle beat snapping and click outside to close.',
  },
  sheet: {
    render: () => (
      <Sheet label="Project info" title="Luna" description="A collection of night recordings.">
        <Collapsible label="Recording details" defaultOpen>
          8 channels · 96 kHz · 24 bit
        </Collapsible>
      </Sheet>
    ),
    usage: '<Sheet label="Project info" title="Luna">8 channels · 96 kHz</Sheet>',
    help: 'Open the side panel and expand the recording details. Swipe right or press Escape to close.',
  },
  sidebar: {
    render: () => (
      <Sidebar
        label="Library"
        items={[
          { label: 'Projects', value: 'projects', icon: <Layers size={15} /> },
          { label: 'Sounds', value: 'sounds', icon: <AudioLines size={15} /> },
          { label: 'Collections', value: 'collections', icon: <Folder size={15} /> },
        ]}
      />
    ),
    usage:
      '<Sidebar label="Library" items={[{ value: "projects", label: "Projects" }, { value: "sounds", label: "Sounds" }]} />',
    help: 'Select a destination. Press the header to collapse the sidebar into an icon rail.',
  },
  tabs: {
    render: () => (
      <Tabs
        label="Signal chain"
        items={[
          { value: 'input', label: 'Input', content: 'Stereo · 96 kHz' },
          { value: 'fx', label: 'Effects', content: 'Echo · Room reverb' },
          { value: 'output', label: 'Output', content: 'Main bus · −3 dB' },
        ]}
      />
    ),
    usage:
      '<Tabs label="Signal chain" items={[{ label: "Input", value: "input", content: "Stereo" }, { label: "Output", value: "output", content: "Main bus" }]} />',
    help: 'Use the arrow keys to move the illuminated indicator between panels.',
  },
  toast: {
    render: () => <Toast label="Show notification" title="Session saved" description="Luna · Mix 03" />,
    usage: '<Toast label="Show notification" title="Session saved" description="Luna · Mix 03" />',
    help: 'Trigger a notification. Hover to pause its timer or swipe it away.',
  },
  tooltip: {
    render: () => <Tooltip label="Latency">Round-trip audio delay in milliseconds</Tooltip>,
    usage: '<Tooltip label="Latency">Round-trip audio delay in milliseconds</Tooltip>',
    help: 'Hover, focus or tap for a short explanation. Escape hides it.',
  },
}

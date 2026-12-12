'use client'
import type { ReactNode } from 'react'
import { Resizable as Split, ResizablePanel, ResizableHandle } from '@ui-sdk/react/resizable'
import { GripVertical } from 'lucide-react'
import './layout.css'

export function Resizable({
  label,
  start,
  end,
  initial = 45,
  height = 148,
}: {
  label: string
  start: ReactNode
  end: ReactNode
  initial?: number
  height?: number
}) {
  return (
    <Split className="fm-split fm-well" style={{ height }}>
      <ResizablePanel defaultSize={initial} minSize={18} className="fm-panel">
        {start}
      </ResizablePanel>
      <ResizableHandle aria-label={label}>
        <GripVertical size={16} />
      </ResizableHandle>
      <ResizablePanel defaultSize={100 - initial} minSize={18} className="fm-panel">
        {end}
      </ResizablePanel>
    </Split>
  )
}

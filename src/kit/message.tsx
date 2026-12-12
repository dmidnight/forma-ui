'use client'

import type { ReactNode } from 'react'
import { Avatar } from './avatar'
import { Bubble } from './bubble'
import './display.css'

export type MessageProps = {
  author: string
  children: ReactNode
  time?: string
  side?: 'left' | 'right'
  src?: string
  className?: string
}

export function Message({ author, children, time, side = 'left', src, className = '' }: MessageProps) {
  return (
    <article className={`fm-d-message ${className}`} data-side={side}>
      <span aria-hidden="true">
        <Avatar name={author} src={src} size={34} />
      </span>
      <div>
        <div className="fm-d-byline">
          <strong>{author}</strong>
          {time && <span>{time}</span>}
        </div>
        <Bubble side={side}>{children}</Bubble>
      </div>
    </article>
  )
}

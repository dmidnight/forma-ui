'use client'

import { Avatar as Root, AvatarFallback, AvatarImage } from '@ui-sdk/react/avatar'
import './display.css'

export type AvatarProps = {
  name: string
  src?: string
  online?: boolean
  size?: number
  className?: string
}

export function Avatar({ name, src, online, size = 56, className = '' }: AvatarProps) {
  const initials = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => Array.from(word)[0])
    .join('')
  return (
    <Root className={`fm-d-avatar ${className}`} style={{ width: size, height: size, fontSize: size * 0.34 }}>
      {src && <AvatarImage src={src} alt={name} />}
      <AvatarFallback>
        <span aria-hidden="true">{initials.toUpperCase()}</span>
        <span className="fm-d-hidden">{name}</span>
      </AvatarFallback>
      {online !== undefined && (
        <span
          className="fm-d-presence"
          aria-label={online ? 'Online' : 'Offline'}
          role="img"
          data-online={online}
        />
      )}
    </Root>
  )
}

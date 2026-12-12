'use client'

import { Button } from '@ui-sdk/react/button'
import { Download, File, X } from 'lucide-react'
import { Progress } from './progress'
import './display.css'

export type AttachmentProps = {
  name: string
  detail?: string
  href?: string
  onRemove?: () => void
  progress?: number | null
  className?: string
}

export function Attachment({ name, detail, href, onRemove, progress, className = '' }: AttachmentProps) {
  const uploading = progress === null || (progress !== undefined && progress < 100)
  const extension = name.includes('.') && name.split('.').pop()?.slice(0, 4)
  return (
    <div className={`fm-panel fm-d-row fm-d-attachment ${className}`}>
      <span className="fm-d-file" aria-hidden="true">
        <File size={40} />
        {extension && <b>{extension}</b>}
      </span>
      <div className="fm-d-copy">
        <strong title={name}>{name}</strong>
        {uploading ? <Progress label="Uploading" value={progress} /> : detail}
      </div>
      {href && !uploading && (
        <Button
          render={<a href={href} download={name} />}
          aria-label={`Download ${name}`}
          className="fm-key fm-d-download"
        >
          <Download size={16} aria-hidden="true" />
        </Button>
      )}
      {onRemove && (
        <Button onClick={onRemove} className="fm-d-action" aria-label={`Remove ${name}`}>
          <X size={15} aria-hidden="true" />
        </Button>
      )}
    </div>
  )
}

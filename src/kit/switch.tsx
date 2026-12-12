'use client'

import { Switch as Root, SwitchThumb, type SwitchOptions } from '@ui-sdk/react/switch'
import './forms.css'

export type SwitchProps = SwitchOptions & {
  label: string
  id?: string
  className?: string
}

export function Switch({ label, className = '', ...props }: SwitchProps) {
  return (
    <Root {...props} aria-label={label} className={`fm-switch-row fm-panel ${className}`}>
      <span className="fm-lamp" aria-hidden />
      {label}
      <span className="fm-rocker" aria-hidden>
        <SwitchThumb className="fm-rocker-thumb" />
      </span>
    </Root>
  )
}

'use client'

import { Calendar as Root, type CalendarOptions } from '@ui-sdk/react/calendar'
import { Month } from './_forms-month'
import './forms.css'

export type CalendarProps = Omit<CalendarOptions, 'months'> & { label: string; className?: string }

export function Calendar({ label, className = '', ...props }: CalendarProps) {
  return (
    <Root aria-label={label} className={`fm-panel fm-month ${className}`} {...props}>
      <Month />
    </Root>
  )
}

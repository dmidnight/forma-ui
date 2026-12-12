'use client'

import {
  DatePicker as Root,
  DatePickerContent,
  DatePickerHint,
  DatePickerInput,
  DatePickerTrigger,
  type DatePickerOptions,
} from '@ui-sdk/react/date-picker'
import { CalendarDays } from 'lucide-react'
import { Month } from './_forms-month'
import './forms.css'

export type DatePickerProps = Omit<DatePickerOptions, 'months' | 'mode'> & {
  label: string
  className?: string
}

export function DatePicker({ label, className = '', ...props }: DatePickerProps) {
  return (
    <Root {...props} className={`fm-entry fm-well ${className}`}>
      <DatePickerInput aria-label={label} className="fm-entry-control" />
      <DatePickerTrigger className="fm-entry-icon" aria-label={`Choose ${label}`}>
        <CalendarDays size={18} aria-hidden />
      </DatePickerTrigger>
      <DatePickerHint className="fm-form-hidden" />
      <DatePickerContent sideOffset={7} className="fm-panel fm-month fm-month-popup">
        <Month />
      </DatePickerContent>
    </Root>
  )
}

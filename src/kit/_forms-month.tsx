'use client'

import { CalendarGrid, CalendarHeading, CalendarNext, CalendarPrevious } from '@ui-sdk/react/calendar'
import { ChevronLeft, ChevronRight } from 'lucide-react'

export function Month() {
  return (
    <>
      <div className="fm-month-nav">
        <CalendarPrevious className="fm-key">
          <ChevronLeft size={15} aria-hidden />
        </CalendarPrevious>
        <CalendarHeading />
        <CalendarNext className="fm-key">
          <ChevronRight size={15} aria-hidden />
        </CalendarNext>
      </div>
      <CalendarGrid />
    </>
  )
}

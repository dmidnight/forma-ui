'use client'
import type { ReactNode } from 'react'
import {
  Carousel as Slides,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  CarouselViewport,
} from '@ui-sdk/react/carousel'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import './layout.css'

export function Carousel({
  label,
  items,
  loop = true,
}: {
  label: string
  items: ReactNode[]
  loop?: boolean
}) {
  return (
    <Slides aria-label={label} loop={loop && items.length >= 3} className="fm-carousel">
      <CarouselPrevious className="fm-key" aria-label={'Previous ' + label}>
        <ChevronLeft size={17} />
      </CarouselPrevious>
      <CarouselViewport className="fm-well fm-slides">
        <CarouselContent>
          {items.map((slide, i) => (
            <CarouselItem key={i}>
              <div className="fm-slide">{slide}</div>
            </CarouselItem>
          ))}
        </CarouselContent>
      </CarouselViewport>
      <CarouselNext className="fm-key" aria-label={'Next ' + label}>
        <ChevronRight size={17} />
      </CarouselNext>
    </Slides>
  )
}

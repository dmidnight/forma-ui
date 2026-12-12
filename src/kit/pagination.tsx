'use client'

import {
  Pagination as Root,
  PaginationEllipsis,
  PaginationItem,
  PaginationList,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from '@ui-sdk/react/pagination'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { navClass, type NavProps } from './_navigation'
import './navigation.css'

export type PaginationProps = NavProps & {
  count: number
  page?: number
  defaultPage?: number
  onPageChange?: (page: number) => void
}

export function Pagination({ label, className, count, ...props }: PaginationProps) {
  return (
    <Root
      {...props}
      pageCount={count}
      aria-label={label}
      className={navClass('fm-nav-pagination', className)}
    >
      <PaginationList className="fm-nav-pages-list">
        {({ items }) => (
          <>
            <PaginationItem>
              <PaginationPrevious className="fm-key" aria-label="Previous page">
                <ChevronLeft size={15} aria-hidden />
              </PaginationPrevious>
            </PaginationItem>
            {items.map((item) => (
              <PaginationItem key={item}>
                {typeof item === 'number' ? (
                  <PaginationLink className="fm-key" page={item} />
                ) : (
                  <PaginationEllipsis />
                )}
              </PaginationItem>
            ))}
            <PaginationItem>
              <PaginationNext className="fm-key" aria-label="Next page">
                <ChevronRight size={15} aria-hidden />
              </PaginationNext>
            </PaginationItem>
          </>
        )}
      </PaginationList>
    </Root>
  )
}

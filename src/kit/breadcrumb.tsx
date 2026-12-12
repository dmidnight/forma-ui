'use client'

import { Button } from '@ui-sdk/react/button'
import { ChevronRight } from 'lucide-react'
import { type NavList, navClass } from './_navigation'
import './navigation.css'

export type BreadcrumbProps = NavList

export function Breadcrumb({ label, items, className, onSelect }: BreadcrumbProps) {
  return (
    <nav aria-label={label} className={navClass('fm-nav-crumbs', className)}>
      <ol className="fm-panel">
        {items.map(({ label, value, icon, href, disabled }, index) => (
          <li key={value}>
            {index > 0 && <ChevronRight size={13} aria-hidden />}
            {index === items.length - 1 ? (
              <span aria-current="page">
                {icon}
                {label}
              </span>
            ) : (
              <Button
                render={href ? <a href={href} /> : undefined}
                disabled={disabled}
                onClick={() => onSelect?.(value)}
              >
                {icon}
                {label}
              </Button>
            )}
          </li>
        ))}
      </ol>
    </nav>
  )
}

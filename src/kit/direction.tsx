import type { HTMLAttributes } from 'react'
import './layout.css'

export function Direction({
  dir,
  children,
  ...rest
}: HTMLAttributes<HTMLDivElement> & { dir: 'ltr' | 'rtl' | 'auto' }) {
  return (
    <div dir={dir} {...rest}>
      {children}
    </div>
  )
}

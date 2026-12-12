'use client'
import { Separator as Divider } from '@ui-sdk/react/separator'
import './layout.css'

export function Separator({
  orientation = 'horizontal',
  decorative = false,
}: {
  orientation?: 'horizontal' | 'vertical'
  decorative?: boolean
}) {
  return <Divider className="fm-separator" orientation={orientation} decorative={decorative} />
}

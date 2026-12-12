import type { ReactNode } from 'react'

export type DemoEntry = {
  render: (props: { motion?: boolean; depth?: number }) => ReactNode
  usage: string
  help: string
}
export type Demos = Record<string, DemoEntry>

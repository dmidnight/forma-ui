import type { StageProps } from './stage'

export type ControlProps = StageProps & {
  label: string
  disabled?: boolean
}

export type RangeProps = ControlProps & {
  name?: string
  value?: number
  defaultValue?: number
  onValueChange?: (value: number) => void
  min?: number
  max?: number
  step?: number
}

export type BinaryProps = ControlProps & {
  checked?: boolean
  defaultChecked?: boolean
  onCheckedChange?: (checked: boolean) => void
}

export type ChoiceProps = ControlProps & {
  name?: string
  options: readonly [string, string, string]
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
}

export type DisplayProps = StageProps & { label: string }

export function controlClass(kind: string, className = '') {
  return `fm-control fm-${kind} ${className}`.trim()
}

export function fraction(value: number | number[], min: number, max: number) {
  const current = Array.isArray(value) ? value[0] : value
  return max > min ? Math.min(1, Math.max(0, (current - min) / (max - min))) : 0
}

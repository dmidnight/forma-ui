export type ListProps = {
  label: string
  options: readonly string[]
  value?: string
  defaultValue?: string
  placeholder?: string
  disabled?: boolean
  required?: boolean
  name?: string
  className?: string
  onValueChange?: (value: string) => void
}

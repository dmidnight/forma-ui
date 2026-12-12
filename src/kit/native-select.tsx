'use client'

import { createChange, definePrimitive } from '@ui-sdk/core'
import { usePart, usePrimitive } from '@ui-sdk/react/primitive'
import { ChevronDown } from 'lucide-react'
import type { ListProps } from './_forms'
import './forms.css'

export type NativeSelectProps = ListProps

const nativeSelect = definePrimitive({
  name: 'native-select',
  formField: true,
  options: {
    label: 'string',
    options: 'list',
    value: 'string',
    defaultValue: 'string',
    onValueChange: 'callback',
    placeholder: 'string',
    disabled: 'boolean',
    required: 'boolean',
    name: 'string',
    className: 'string',
  },
  state: (props: NativeSelectProps) => ({
    value: props.value ?? props.defaultValue ?? (props.placeholder ? '' : (props.options[0] ?? '')),
    disabled: !!props.disabled,
    items: props.options.map((value) => ({ value, label: value })),
  }),
  sync: (props) => ({
    ...(props.value === undefined ? {} : { value: props.value }),
    disabled: !!props.disabled,
    items: props.options.map((value) => ({ value, label: value })),
  }),
  api(context) {
    const change = createChange(context)
    return {
      setValue(value: string, event?: Event) {
        const { disabled, items } = context.store.get()
        if (disabled || !items.some((item) => item.value === value)) return false
        return change('value', value, { reason: 'select-change', event })
      },
      reset(value: string, event: Event) {
        return change('value', value, { reason: 'reset', event })
      },
    }
  },
  slots: (slot) => ({
    root: slot({
      attrs: (state) => ({ value: state.value }),
      bind(element, part) {
        if (!(element instanceof HTMLSelectElement) || !element.form) return
        const form = element.form
        const initial = part.store.get().value
        const reset = (event: Event) =>
          queueMicrotask(() => {
            if (event.defaultPrevented || !element.isConnected) return
            part.api.reset(initial, event)
            element.value = part.store.get().value
          })
        form.addEventListener('reset', reset)
        return () => form.removeEventListener('reset', reset)
      },
    }),
  }),
  agent: { actions: ['setValue'], closed: true },
})

export function NativeSelect(props: NativeSelectProps) {
  const { name, options, label, placeholder, className = '', required } = props
  const handle = usePrimitive(nativeSelect, props)
  const select = usePart(
    handle,
    'root',
    {},
    {
      'aria-label': label,
      name,
      required,
      disabled: props.disabled,
      className: 'fm-native-menu',
      onChange: (event) => handle.api.setValue(event.currentTarget.value, event.nativeEvent),
      children: (
        <>
          {placeholder && (
            <option value="" disabled>
              {placeholder}
            </option>
          )}
          {options.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </>
      ),
    },
    'select',
  )
  return (
    <div className={`fm-native-wrap fm-well ${className}`}>
      {select}
      <ChevronDown size={16} aria-hidden />
    </div>
  )
}

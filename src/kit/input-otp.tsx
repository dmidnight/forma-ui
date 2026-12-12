'use client'

import type { ComponentProps } from 'react'
import { OTPInput, OTPInputGroup, OTPInputSlot } from '@ui-sdk/react/otp-input'
import './forms.css'

export type InputOTPProps = Omit<ComponentProps<typeof OTPInput>, 'children' | 'className'> & {
  label: string
  className?: string
}

export function InputOTP({ label, className = '', maxLength = 6, ...props }: InputOTPProps) {
  return (
    <OTPInput {...props} maxLength={maxLength} aria-label={label} className={`fm-otp ${className}`}>
      <OTPInputGroup className="fm-code-bank">
        {Array.from({ length: maxLength }, (_, index) => (
          <OTPInputSlot className="fm-code-cell fm-well" key={index} index={index} />
        ))}
      </OTPInputGroup>
    </OTPInput>
  )
}

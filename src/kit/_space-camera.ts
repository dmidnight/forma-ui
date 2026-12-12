'use client'
import { createContext, type RefObject } from 'react'

type View = { orbit: number; x: number; y: number }
export const SpaceCamera = createContext<RefObject<View> | null>(null)
export const clamp = (v: number, low: number, high: number) => Math.max(low, Math.min(high, v))
export const ease = (from: number, to: number, step: number) =>
  Math.abs(to - from) < 0.0001 ? to : from + (to - from) * step

'use client'

import { useEffect, useRef, useState } from 'react'
import { Button } from '@ui-sdk/react/button'
import { Check, Copy, Terminal } from 'lucide-react'
import './display.css'

export type CodeBlockProps = {
  code: string
  language?: string
  className?: string
}

export function CodeBlock({ code, language = 'Code', className = '' }: CodeBlockProps) {
  const output = useRef<HTMLElement>(null)
  const timer = useRef<number>(0)
  const [status, setStatus] = useState('')
  useEffect(() => () => window.clearTimeout(timer.current), [])

  async function copy() {
    try {
      await navigator.clipboard.writeText(code)
      setStatus('Copied')
    } catch {
      if (!output.current) return
      const selection = window.getSelection()
      selection?.selectAllChildren(output.current)
      setStatus('Copy manually')
    }
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setStatus(''), 2200)
  }

  return (
    <div className={`fm-panel fm-d-code ${className}`}>
      <div className="fm-d-codebar">
        <Terminal size={15} aria-hidden="true" />
        {language}
        <span role="status">{status}</span>
        <Button onClick={copy} className="fm-d-action" aria-label={`Copy ${language} snippet`}>
          {status === 'Copied' ? <Check size={15} /> : <Copy size={15} />}
        </Button>
      </div>
      <pre tabIndex={0} className="fm-well">
        <code ref={output}>{code}</code>
      </pre>
    </div>
  )
}

'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'
import { ArrowUp, RotateCcw, Sparkles, Square } from 'lucide-react'
import { AssistantOrb } from './_assistant-orb'
import { Card } from './card'
import { Button } from './button'
import { Bubble } from './bubble'
import { Input } from './input'
import { MessageScroller } from './message-scroller'
import './assistant.css'

export type AssistantReply<UI> = { text: string; ui?: UI }
export type AssistantMessage<UI> =
  { role: 'user'; text: string } | ({ role: 'assistant' } & AssistantReply<UI>)
export type AssistantProps<UI = never> = {
  name?: string
  description?: string
  placeholder?: string
  initialMessages?: readonly AssistantMessage<UI>[]
  suggestions?: readonly string[]
  /** Receives the new prompt separately from the prior conversation. */
  respond: (
    prompt: string,
    history: readonly AssistantMessage<UI>[],
    signal: AbortSignal,
  ) => AssistantReply<UI> | Promise<AssistantReply<UI>>
  /** Map structured reply data to trusted local components with live props. */
  renderUI?: (ui: UI) => ReactNode
  onEngage?: () => void
  height?: number
  motion?: boolean
  className?: string
}

export function Assistant<UI = never>({
  name = 'Astra',
  description = 'AI assistant',
  placeholder,
  initialMessages = [],
  suggestions = [],
  respond,
  renderUI,
  onEngage,
  height = 206,
  motion = true,
  className = '',
}: AssistantProps<UI>) {
  const [messages, setMessages] = useState(initialMessages)
  const [draft, setDraft] = useState('')
  const [pending, setPending] = useState(false)
  const [failure, setFailure] = useState(false)
  const [session, setSession] = useState(0)
  const request = useRef<AbortController | null>(null)
  useEffect(() => () => request.current?.abort(), [])

  function stop() {
    request.current?.abort()
    request.current = null
    setPending(false)
  }
  function reset() {
    stop()
    setDraft('')
    setFailure(false)
    setMessages(initialMessages)
    setSession((value) => value + 1)
  }
  async function send(input: string) {
    const prompt = input.trim()
    if (!prompt || request.current) return
    const task = new AbortController()
    request.current = task
    onEngage?.()
    setFailure(false)
    setDraft('')
    setMessages([...messages, { role: 'user', text: prompt }])
    setPending(true)
    try {
      const reply = await respond(prompt, messages, task.signal)
      if (!task.signal.aborted) {
        setMessages((previous) => [...previous, { role: 'assistant', text: reply.text, ui: reply.ui }])
      }
    } catch {
      if (!task.signal.aborted) {
        setMessages(messages)
        setFailure(true)
        setDraft((value) => value || prompt)
      }
    } finally {
      if (request.current === task) {
        request.current = null
        setPending(false)
      }
    }
  }
  return (
    <Card className={'fm-assistant ' + className} tilt={false}>
      <div className="fm-assistant-head">
        <AssistantOrb active={pending} motion={motion} />
        <strong>{name}</strong>
        <span>{description}</span>
        <Button
          type="button"
          variant="ghost"
          title="Reset conversation"
          label="Reset conversation"
          onClick={reset}
        >
          <RotateCcw size={16} aria-hidden />
        </Button>
      </div>
      <div data-scroll="" className="fm-assistant-history" data-fm-motion={motion ? 'on' : 'off'}>
        <MessageScroller key={session} height={height} label={name + ' conversation'}>
          {messages.length === 0 && <div className="fm-assistant-empty">What would you like to try?</div>}
          {messages.map((message, index) =>
            message.role === 'user' ? (
              <Bubble key={index} side="right">
                <span className="fm-form-hidden">You </span>
                {message.text}
              </Bubble>
            ) : (
              <div
                key={index}
                className="fm-assistant-turn"
                data-agent-hidden={index < messages.length - 1 ? '' : undefined}
              >
                <Sparkles aria-hidden size={18} />
                <div>
                  <div className="fm-assistant-text">
                    <span className="fm-form-hidden">{name} </span>
                    {message.text}
                  </div>
                  {message.ui !== undefined && renderUI?.(message.ui)}
                </div>
              </div>
            ),
          )}
          {pending && (
            <div className="fm-assistant-thinking" role="status">
              <span className="fm-form-hidden">{name} is thinking</span>
              <i />
              <i />
              <i />
            </div>
          )}
          {failure && <div role="alert">I couldn’t load a reply. Try sending your message again.</div>}
        </MessageScroller>
      </div>
      {suggestions.length > 0 && (
        <div className="fm-assistant-hints">
          {suggestions.map((prompt) => (
            <Button
              key={prompt}
              type="button"
              variant="secondary"
              disabled={pending}
              onClick={() => {
                void send(prompt)
              }}
            >
              {prompt}
            </Button>
          ))}
        </div>
      )}
      <form
        className="fm-assistant-composer fm-well"
        onSubmit={(event) => {
          event.preventDefault()
          void send(draft)
        }}
      >
        <Input
          label={'Ask ' + name}
          placeholder={placeholder ?? 'Ask ' + name + '…'}
          autoComplete="off"
          value={draft}
          onValueChange={setDraft}
          onFocus={onEngage}
        />
        {pending ? (
          <Button key="stop" type="button" label="Stop response" onClick={stop}>
            <Square aria-hidden size={13} fill="currentColor" />
          </Button>
        ) : (
          <Button key="send" type="submit" label="Send message" disabled={!draft.trim()}>
            <ArrowUp aria-hidden size={19} strokeWidth={2.6} />
          </Button>
        )}
      </form>
    </Card>
  )
}

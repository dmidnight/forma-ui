'use client'

import { useRef, useState } from 'react'
import { Radio, RadioGroup } from '@ui-sdk/react/radio'
import { Check, ChevronLeft, ChevronRight, RotateCcw } from 'lucide-react'
import { Button } from './button'
import './forms.css'

export type Question = { prompt: string; options: readonly string[] }
export type QuestionnaireProps = {
  questions: readonly Question[]
  onComplete?: (answers: string[]) => void
  className?: string
  label?: string
  disabled?: boolean
}

export function Questionnaire({
  questions,
  onComplete,
  label = 'Questionnaire',
  disabled,
  className = '',
}: QuestionnaireProps) {
  const [index, setIndex] = useState(0)
  const [answers, setAnswers] = useState<string[]>([])
  const title = useRef<HTMLHeadingElement>(null)
  const current = questions[index]
  const last = index === questions.length - 1
  const next = (to: number) => {
    setIndex(to)
    requestAnimationFrame(() => title.current?.focus({ preventScroll: true }))
  }
  if (!questions.length) return null

  return (
    <section aria-label={label} className={`fm-survey fm-panel ${className}`}>
      <div className="fm-survey-top">
        <span>{current ? `Step ${index + 1} / ${questions.length}` : 'Complete'}</span>
        <div aria-hidden className="fm-survey-ticks">
          {questions.map((question, i) => (
            <i key={question.prompt} data-active={i <= index ? '' : undefined} />
          ))}
        </div>
      </div>
      <h3 tabIndex={-1} ref={title}>
        {current?.prompt ?? 'Your answers'}
      </h3>
      {current ? (
        <>
          <RadioGroup
            key={current.prompt}
            aria-label={current.prompt}
            disabled={disabled}
            className="fm-survey-options"
            value={answers[index] ?? null}
            onValueChange={(choice) => {
              if (choice === null) return
              setAnswers((previous) => {
                const updated = [...previous]
                updated[index] = choice
                return updated
              })
            }}
          >
            {current.options.map((option) => (
              <Radio key={option} value={option} className="fm-answer">
                {option}
                <span aria-hidden />
              </Radio>
            ))}
          </RadioGroup>
          <div className="fm-survey-nav">
            <Button
              variant="secondary"
              disabled={!index || disabled}
              label="Previous question"
              onClick={() => next(index - 1)}
            >
              <ChevronLeft size={15} aria-hidden />
            </Button>
            <Button
              disabled={!answers[index] || disabled}
              onClick={() => {
                if (last) onComplete?.([...answers])
                next(index + 1)
              }}
            >
              {last ? 'Finish' : 'Next'}
              {last ? <Check size={14} aria-hidden /> : <ChevronRight size={14} aria-hidden />}
            </Button>
          </div>
        </>
      ) : (
        <>
          <dl className="fm-survey-results">
            {questions.map(({ prompt }, i) => (
              <div key={prompt}>
                <dt>{prompt}</dt>
                <dd>{answers[i]}</dd>
              </div>
            ))}
          </dl>
          <Button
            variant="secondary"
            onClick={() => {
              setAnswers([])
              next(0)
            }}
            disabled={disabled}
          >
            <RotateCcw aria-hidden size={15} /> Start over
          </Button>
        </>
      )}
    </section>
  )
}

export const callers = [
  {
    name: 'Maya Chen',
    company: 'Northstar Labs',
    phone: '(415) 555-0142',
    topic: 'Billing',
    account: 'Pro',
    context: 'I added two seats on Friday. Why is this month’s invoice higher than the price we agreed on?',
    turns: [
      [
        'Hi, I’m looking at invoice 1048. There’s an extra $36 on it.',
        'I can help with that. Let’s check the dates on the seat changes together.',
      ],
      [
        'We added two people on Friday, halfway through our billing cycle.',
        'The $36 covers those two seats for the rest of this cycle. I can show you the breakdown.',
      ],
      [
        'Could you send that breakdown to our accounts team?',
        'Sure. Can you confirm the billing contact we should send it to?',
      ],
    ],
    followUp: 'Review invoice 1048 and follow up with the verified billing contact.',
  },
  {
    name: 'Eli Brooks',
    company: 'Forma Studio',
    phone: '(312) 555-0165',
    topic: 'Access',
    account: 'Team',
    context: 'My teammate’s invite expired before they could sign in. Can we send another one?',
    turns: [
      [
        'Our new designer is locked out. The invite link has expired.',
        'Let’s check the pending invite in your team settings.',
      ],
      [
        'I see it under Members. What should I click?',
        'Check the email address, then choose Resend invite from the menu beside their name.',
      ],
      [
        'They just signed in. Can I make them an editor?',
        'Yes. Open that same menu and change their role to Editor.',
      ],
    ],
    followUp: 'Confirm the team member can sign in and edit projects.',
  },
  {
    name: 'Noor Patel',
    company: 'Meridian Co.',
    phone: '(212) 555-0189',
    topic: 'Onboarding',
    account: 'Business',
    context: 'We’re setting up a new workspace and would like help importing our client list.',
    turns: [
      [
        'We have a spreadsheet of clients. Can we bring those contacts over?',
        'Yes, you can import a CSV. What columns are in your file?',
      ],
      [
        'Just name, company and email. Some people might already be in there.',
        'Match those columns in the import preview and use email to check for duplicates.',
      ],
      [
        'Can we try it on a small group first?',
        'Absolutely. Start with five rows and review the contacts before importing the rest.',
      ],
    ],
    followUp: 'Check that the sample contacts imported correctly before a full migration.',
  },
]
export type Line = { you: boolean; text: string; at: number }
type State = {
  phase: 'offline' | 'incoming' | 'connected' | 'held' | 'ended' | 'declined'
  index: number
  seconds: number
  lines: Line[]
  turn: number
}
export const initialCall: State = { phase: 'offline', index: 0, seconds: 0, lines: [], turn: 0 }
export type CallAction = 'power' | 'answer' | 'decline' | 'tick' | 'reply' | 'hold' | 'end' | 'next'

export function callReducer(state: State, action: CallAction): State {
  const { phase, index, turn, seconds, lines } = state
  const active = phase === 'connected' || phase === 'held'
  const incoming = phase === 'incoming'
  const done = phase === 'ended' || phase === 'declined'
  const turns = callers[index].turns
  const next = { ...initialCall, index: (index + 1) % callers.length }
  const hear = (n: number, at: number): Line => ({ you: false, text: turns[n][0], at })
  switch (action) {
    case 'power':
      if (active) return state
      if (done) return next
      return { ...state, phase: incoming ? 'offline' : 'incoming' }
    case 'answer':
      return incoming ? { ...state, phase: 'connected', lines: [hear(0, 0)] } : state
    case 'decline':
      return incoming ? { ...state, phase: 'declined' } : state
    case 'hold':
      return active ? { ...state, phase: phase === 'held' ? 'connected' : 'held' } : state
    case 'end':
      return active ? { ...state, phase: 'ended' } : state
    case 'next':
      return done ? { ...next, phase: 'incoming' } : state
    case 'tick': {
      if (phase !== 'connected') return state
      const at = seconds + 1
      if (turn < turns.length - 1 && at - lines[lines.length - 1].at >= 10)
        return { ...state, seconds: at, turn: turn + 1, lines: [...lines, hear(turn + 1, at)] }
      return { ...state, seconds: at }
    }
    case 'reply': {
      if (phase !== 'connected' || lines[lines.length - 1].you) return state
      const updated = [...lines, { you: true, text: turns[turn][1], at: seconds }]
      if (turn === turns.length - 1) return { ...state, lines: updated }
      return { ...state, turn: turn + 1, lines: [...updated, hear(turn + 1, seconds)] }
    }
  }
}

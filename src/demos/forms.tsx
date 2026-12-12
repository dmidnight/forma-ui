import type { Demos } from './types'
import { Button } from '../kit/button'
import { ButtonGroup } from '../kit/button-group'
import { Toggle } from '../kit/toggle'
import { ToggleGroup } from '../kit/toggle-group'
import { Input } from '../kit/input'
import { Field } from '../kit/field'
import { Label } from '../kit/label'
import { InputGroup } from '../kit/input-group'
import { InputOTP } from '../kit/input-otp'
import { Textarea } from '../kit/textarea'
import { NativeSelect } from '../kit/native-select'
import { Select } from '../kit/select'
import { Combobox } from '../kit/combobox'
import { DatePicker } from '../kit/date-picker'
import { Calendar } from '../kit/calendar'
import { Questionnaire } from '../kit/questionnaire'
import { Switch } from '../kit/switch'
import { Slider } from '../kit/slider'

export const forms: Demos = {
  button: {
    render: () => <Button feedback="Launched">Launch sequence</Button>,
    usage: '<Button feedback="Launched">Launch sequence</Button>',
    help: 'Press the key to see confirmation. Pass onClick to run an action. Promises show a pending state.',
  },
  'button-group': {
    render: () => <ButtonGroup label="Transport" actions={['Cue', 'Play', 'Stop']} />,
    usage: '<ButtonGroup label="Transport" actions={["Cue", "Play", "Stop"]} />',
    help: 'Move between transport keys with the arrows. Press Enter or Space to call onAction with the key name.',
  },
  toggle: {
    render: () => <Toggle label="Solo track" defaultPressed />,
    usage: '<Toggle label="Solo track" defaultPressed />',
    help: 'Press to latch the signal light on or off. Space and Enter work too.',
  },
  'toggle-group': {
    render: () => (
      <ToggleGroup
        label="Audio effects"
        options={['Echo', 'Delay', 'Reverb']}
        defaultValue={['Delay']}
        multiple
      />
    ),
    usage:
      '<ToggleGroup label="Audio effects" options={["Echo", "Delay", "Reverb"]} defaultValue={["Delay"]} multiple />',
    help: 'Combine effects by pressing any number of keys. Arrow keys move focus, then Space toggles a key.',
  },
  input: {
    render: () => <Input label="Station name" defaultValue="Orion Station" />,
    usage: '<Input label="Station name" defaultValue="Orion Station" />',
    help: 'Edit the station name. Native text selection, paste and form submission are supported.',
  },
  'input-group': {
    render: () => <InputGroup label="Studio handle" leading="@" defaultValue="lunar.audio" />,
    usage: '<InputGroup label="Studio handle" leading="@" defaultValue="lunar.audio" />',
    help: 'Edit the handle or clear it with the × key. The prefix stays separate from the submitted value.',
  },
  'input-otp': {
    render: () => <InputOTP label="Demo passcode" defaultValue="208" />,
    usage: '<InputOTP label="Demo passcode" defaultValue="208" />',
    help: 'Type or paste six sample digits. A single native input handles every slot and the agent sees a redacted value.',
  },
  field: {
    render: () => (
      <Field
        label="Project name"
        placeholder="Name your project"
        description="Shown on the cover of your mix."
      />
    ),
    usage:
      '<Field label="Project name" placeholder="Name your project" description="Shown on the cover of your mix." />',
    help: 'Click the label to focus the field. Pass children to replace the default input and error to show a validation message.',
  },
  label: {
    render: () => (
      <Label checkable defaultChecked>
        Sync to tempo
      </Label>
    ),
    usage: '<Label checkable defaultChecked>Sync to tempo</Label>',
    help: 'Click anywhere on the plate to toggle the nested checkbox. Use htmlFor to connect a separate control.',
  },
  textarea: {
    render: () => (
      <Textarea
        label="Session notes"
        placeholder="Write session notes…"
        defaultValue="Bring the bass in at bar 16."
      />
    ),
    usage:
      '<Textarea label="Session notes" placeholder="Write session notes…" defaultValue="Bring the bass in at bar 16." />',
    help: 'Add multiple lines or drag the lower corner to resize. Set autoResize to grow as you type.',
  },
  'native-select': {
    render: () => (
      <NativeSelect label="Render format" options={['WAV, 24 bit', 'AIFF, 16 bit', 'FLAC', 'MP3']} />
    ),
    usage: '<NativeSelect label="Render format" options={["WAV, 24 bit", "AIFF, 16 bit", "FLAC", "MP3"]} />',
    help: 'Choose an export format with the native system picker. Agent actions share the same set of options.',
  },
  select: {
    render: () => (
      <Select
        label="Sound source"
        options={['Analog synth', 'Electric piano', 'Drum machine']}
        defaultValue="Analog synth"
      />
    ),
    usage:
      '<Select label="Sound source" options={["Analog synth", "Electric piano", "Drum machine"]} defaultValue="Analog synth" />',
    help: 'Open the list to pick a sound source. Type to jump to a match or use the arrow keys and Enter.',
  },
  combobox: {
    render: () => (
      <Combobox
        label="Constellations"
        options={['Andromeda', 'Centaurus', 'Gemini', 'Lyra', 'Orion', 'Perseus']}
        placeholder="Find a constellation…"
      />
    ),
    usage:
      '<Combobox label="Constellations" options={["Andromeda", "Centaurus", "Gemini", "Lyra", "Orion", "Perseus"]} placeholder="Find a constellation…" />',
    help: 'Type to filter the constellations, then use the arrows and Enter to select a match.',
  },
  calendar: {
    render: () => <Calendar label="Session calendar" defaultValue="2026-12-15" />,
    usage: '<Calendar label="Session calendar" defaultValue="2026-12-15" />',
    help: 'Select a session date with the keyboard or pointer. Page Up and Page Down turn the month.',
  },
  'date-picker': {
    render: () => <DatePicker label="Release date" defaultValue="2027-01-16" />,
    usage: '<DatePicker label="Release date" defaultValue="2027-01-16" />',
    help: 'Type a date and press Enter, or open the calendar. The selected date is an ISO date string.',
  },
  questionnaire: {
    render: () => (
      <Questionnaire
        questions={[
          { prompt: 'Pick an instrument', options: ['Synth', 'Bass', 'Drums'] },
          { prompt: 'Choose a tempo', options: ['Slow', 'Medium', 'Fast'] },
        ]}
      />
    ),
    usage:
      '<Questionnaire questions={[{prompt: "Pick an instrument", options: ["Synth", "Bass", "Drums"]}, {prompt: "Choose a tempo", options: ["Slow", "Medium", "Fast"]}]} />',
    help: 'Pick an answer at each step. Go back to change a choice, finish to review answers or start over.',
  },
  slider: {
    render: () => <Slider label="Cutoff" defaultValue={63} />,
    usage: '<Slider label="Cutoff" defaultValue={63} />',
    help: 'Drag the fader or use arrow keys for fine adjustments. Home and End jump to the limits.',
  },
  switch: {
    render: () => <Switch label="Live monitoring" defaultChecked />,
    usage: '<Switch label="Live monitoring" defaultChecked />',
    help: 'Press the switch or its label to change the setting. The lamp and metal thumb show its state.',
  },
}

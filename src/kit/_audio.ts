import { tracks } from './_art'

// Short, original generative loops. Nothing is fetched and the audio graph
// is only created in response to an explicit play action.
export class Synth {
  private ctx = new AudioContext()
  private gain = this.ctx.createGain()
  private bass = this.ctx.createBiquadFilter()
  private treble = this.ctx.createBiquadFilter()
  private echo = this.ctx.createDelay()
  private wet = this.ctx.createGain()
  private interval = 0
  private voices = new Set<OscillatorNode>()
  private next = 0
  private step = 0
  private track = 0

  constructor() {
    this.bass.type = 'lowshelf'
    this.bass.frequency.value = 175
    this.treble.type = 'highshelf'
    this.treble.frequency.value = 1250
    this.echo.delayTime.value = 0.36
    this.bass.connect(this.treble).connect(this.gain).connect(this.ctx.destination)
    this.treble.connect(this.echo).connect(this.wet).connect(this.gain)
  }

  mix(volume: number, low: number, high: number, space: boolean) {
    const now = this.ctx.currentTime
    this.gain.gain.setTargetAtTime(volume * 0.003, now, 0.02)
    this.bass.gain.setTargetAtTime((low - 50) / 4, now, 0.04)
    this.treble.gain.setTargetAtTime((high - 50) / 4, now, 0.04)
    this.wet.gain.setTargetAtTime(space ? 0.31 : 0, now, 0.05)
  }

  async play(index: number, seconds: number) {
    this.stop()
    this.track = index
    this.step = Math.floor((seconds * tracks[index].bpm) / 30)
    this.next = this.ctx.currentTime + 0.02
    this.interval = window.setInterval(() => this.schedule(), 50)
    this.schedule()
    await this.ctx.resume()
  }

  private schedule() {
    const { chord, bpm } = tracks[this.track]
    const beat = 30 / bpm
    const now = this.ctx.currentTime
    if (this.next < now - 0.2) this.next = now + 0.01
    while (this.next < now + 0.18) {
      const n = this.step++
      const arp = [0, 2, 3, 1, 2, 1, 3, 2, 1, 0, 2, 1, 3, 2, 0, 1]
      const shift = [0, -2, 3, 5][Math.floor(n / 8) % 4]
      const note = (pitch: number, level: number, sustain: number, shape: OscillatorType) => {
        const osc = this.ctx.createOscillator(),
          env = this.ctx.createGain()
        osc.type = shape
        osc.frequency.value = 440 * 2 ** ((pitch + shift - 69) / 12)
        env.gain.setValueAtTime(0, this.next)
        env.gain.linearRampToValueAtTime(level, this.next + 0.05)
        env.gain.exponentialRampToValueAtTime(0.0001, this.next + sustain)
        osc.connect(env).connect(this.bass)
        osc.start(this.next)
        osc.stop(this.next + sustain + 0.001)
        this.voices.add(osc)
        osc.onended = () => {
          osc.disconnect()
          env.disconnect()
          this.voices.delete(osc)
        }
      }
      note(chord[arp[(n + this.track * 3) % 16]] + 12, 0.24, beat * 5, 'sine')
      if (n % 4 === 0) {
        note(chord[0], 0.35, beat * 6, 'triangle')
        note(chord[2], 0.12, beat * 9, 'sine')
        note(chord[3] + 12, 0.055, beat * 6, 'triangle')
      }
      this.next += beat
    }
  }
  stop() {
    window.clearInterval(this.interval)
    for (const voice of this.voices) voice.stop()
    this.voices.clear()
  }
  dispose() {
    this.stop()
    void this.ctx.close()
  }
}

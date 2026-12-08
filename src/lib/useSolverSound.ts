import { useEffect, useRef, useState } from 'react'

const notes = {
  start: [330, 440],
  complete: [523.25, 659.25, 783.99],
  attention: [330, 261.63],
  rearrange: [392, 523.25],
  load: [392, 493.88],
  clear: [392, 293.66],
  guide: [587.33],
}

export function useSolverSound() {
  const [enabled, setEnabled] = useState(() => {
    try {
      return localStorage.getItem('gausmeth-sound') !== 'off'
    } catch {
      return true
    }
  })
  const audible = useRef(enabled)
  const audio = useRef<AudioContext | null>(null)
  useEffect(
    () => () => {
      audible.current = false
      void audio.current?.close().catch(() => {})
      audio.current = null
    },
    [],
  )
  useEffect(() => {
    audible.current = enabled
  }, [enabled])

  async function play(cue: keyof typeof notes) {
    if (!audible.current) return
    try {
      const context = (audio.current ??= new AudioContext())
      if (context.state !== 'running') await context.resume()
      if (!audible.current || context.state !== 'running') return
      const now = context.currentTime
      notes[cue].forEach((frequency, i) => {
        const start = now + i * 0.075
        const oscillator = context.createOscillator()
        const gain = context.createGain()
        oscillator.frequency.value = frequency
        gain.gain.setValueAtTime(0.0001, start)
        gain.gain.exponentialRampToValueAtTime(0.045, start + 0.012)
        gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.14)
        oscillator.connect(gain).connect(context.destination)
        oscillator.onended = () => {
          oscillator.disconnect()
          gain.disconnect()
        }
        oscillator.start(start)
        oscillator.stop(start + 0.15)
      })
    } catch {
      /* The visual status is always available if audio is unavailable. */
    }
  }
  function toggle() {
    const next = !audible.current
    audible.current = next
    setEnabled(next)
    try {
      localStorage.setItem('gausmeth-sound', next ? 'on' : 'off')
    } catch {
      /* Optional preference storage. */
    }
    if (next) void play('start')
    else {
      void audio.current?.close().catch(() => {})
      audio.current = null
    }
  }
  return { enabled, toggle, play }
}

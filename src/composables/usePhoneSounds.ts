const keypadRows = [697, 770, 852, 941]
const keypadColumns = [1209, 1336, 1477]

export function usePhoneSounds() {
  let context: AudioContext | undefined
  let activeTone: GainNode | undefined

  function unlock() {
    if (typeof AudioContext === 'undefined') return

    try {
      context ??= new AudioContext()
      if (context.state !== 'running') {
        void context.resume().catch(() => {})
      }
    } catch {
      // The dialer remains usable when audio is unavailable.
    }
  }

  function stop() {
    activeTone?.disconnect()
    activeTone = undefined
  }

  function play(frequencies: number[], pulses: number[], duration: number) {
    stop()
    if (!context) return

    const start = context.currentTime
    const end = start + pulses[pulses.length - 1] + duration
    const volume = context.createGain()
    volume.gain.value = 0
    for (const offset of pulses) {
      const time = start + offset
      volume.gain.setValueAtTime(0, time)
      volume.gain.linearRampToValueAtTime(0.06, time + 0.01)
      volume.gain.setValueAtTime(0.06, time + duration - 0.01)
      volume.gain.linearRampToValueAtTime(0, time + duration)
    }

    volume.connect(context.destination)
    activeTone = volume
    for (const frequency of frequencies) {
      const oscillator = context.createOscillator()
      oscillator.frequency.value = frequency
      oscillator.connect(volume)
      oscillator.onended = () => {
        if (activeTone === volume) stop()
      }
      oscillator.start(start)
      oscillator.stop(end)
    }
  }

  function digit(value: number) {
    const index = value === 0 ? 10 : value - 1
    play([keypadRows[Math.floor(index / 3)], keypadColumns[index % 3]], [0], 0.12)
  }

  function dispose() {
    stop()
    if (context) void context.close().catch(() => {})
    context = undefined
  }

  return {
    unlock,
    digit,
    ring: () => play([425], [0, 3], 1),
    noAnswer: () => play([425], [0, 0.5, 1], 0.25),
    stop,
    dispose,
  }
}

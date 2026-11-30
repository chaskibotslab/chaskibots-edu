/** Sonidos de WeDo por el altavoz de la computadora (tonos cuadrados, como el zumbador del hub). */
import { SONIDOS } from './apiWeDo'

let ctx: AudioContext | null = null
const audio = () => {
  if (typeof window === 'undefined') return null
  try {
    ctx = ctx || new (window.AudioContext || (window as any).webkitAudioContext)()
    if (ctx.state === 'suspended') void ctx.resume()
    return ctx
  } catch { return null }
}

/** Programa una serie de notas [Hz, ms] una detrás de otra. */
export function tocarNotas(notas: [number, number][], volumen = 0.06) {
  const a = audio()
  if (!a) return
  let t = a.currentTime + 0.01
  for (const [hz, ms] of notas) {
    const dur = ms / 1000
    if (hz > 0) {
      const osc = a.createOscillator(), gan = a.createGain()
      osc.type = 'square'
      osc.frequency.value = hz
      gan.gain.setValueAtTime(volumen, t)
      gan.gain.setValueAtTime(volumen, t + Math.max(0, dur - 0.02))
      gan.gain.linearRampToValueAtTime(0, t + dur)
      osc.connect(gan).connect(a.destination)
      osc.start(t); osc.stop(t + dur + 0.01)
    }
    t += dur
  }
}

export const tocarSonido = (id: string) => tocarNotas(SONIDOS[id]?.notas || [])
export const tocarTono = (hz: number, ms: number) => tocarNotas([[hz, ms]])

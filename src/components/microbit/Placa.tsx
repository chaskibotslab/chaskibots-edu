'use client'

/**
 * La placa micro:bit dibujada: 25 LED, botones A y B, logo táctil y pines P0–P2 que se pueden tocar.
 * Debajo de cada pin se ve el LED externo que el programa enciende con «poner el pin en encendido».
 */
import type { Boton } from './motor'

export interface EstadoPlaca {
  leds: number[]; botones: { A: boolean; B: boolean }; logo: boolean
  pinesTocados: boolean[]; pinesSalida: number[]; tono: number; ax: number; ay: number
}

const COLOR_PIN = ['#ef4444', '#f59e0b', '#22c55e']
const PINES = [{ x: 42, t: '0' }, { x: 108, t: '1' }, { x: 174, t: '2' }, { x: 240, t: '3V' }, { x: 300, t: 'GND' }]

export default function Placa({ estado, agitando, onBoton, onLogo, onPin }: {
  estado: EstadoPlaca; agitando: boolean
  onBoton: (b: Boton, presionado: boolean) => void
  onLogo: (tocado: boolean) => void
  onPin: (n: number, tocado: boolean) => void
}) {
  const toque = (abajo: () => void, arriba: () => void) => ({
    onPointerDown: (e: React.PointerEvent) => { e.preventDefault(); (e.currentTarget as Element).setPointerCapture?.(e.pointerId); abajo() },
    onPointerUp: arriba, onPointerCancel: arriba,
    style: { cursor: 'pointer', touchAction: 'none' as const },
  })
  const giroY = (estado.ax / 1023) * 32, giroX = -(estado.ay / 1023) * 32

  return (
    <div style={{ perspective: 900 }} className="select-none">
      <svg viewBox="0 0 342 330" role="img" aria-label="Placa micro:bit"
        className={`mx-auto block w-full max-w-[340px] ${agitando ? 'mb-agitar' : ''}`}
        style={{ transform: `rotateY(${giroY}deg) rotateX(${giroX}deg)`, transition: 'transform 160ms ease-out', filter: 'drop-shadow(0 10px 14px rgba(15,23,42,.25))' }}>
        <style>{`@keyframes mbAgitar{0%,100%{translate:0 0}20%{translate:-9px 2px}40%{translate:9px -2px}60%{translate:-6px 1px}80%{translate:6px 0}}.mb-agitar{animation:mbAgitar .45s ease-in-out}`}</style>

        {/* Tarjeta */}
        <rect x="6" y="6" width="330" height="262" rx="26" fill="#111827" />
        <rect x="6" y="6" width="330" height="262" rx="26" fill="none" stroke="#374151" strokeWidth="2" />

        {/* Logo táctil */}
        <g {...toque(() => onLogo(true), () => onLogo(false))} aria-label="Logo táctil">
          <title>Logo táctil: tócalo</title>
          <rect x="143" y="18" width="56" height="30" rx="15" fill={estado.logo ? '#fde68a' : '#d4a72c'} stroke={estado.logo ? '#fff' : '#a16207'} strokeWidth="2" />
          <circle cx="160" cy="33" r="4.5" fill="#111827" /><circle cx="182" cy="33" r="4.5" fill="#111827" />
        </g>
        {/* Micrófono y parlante */}
        <circle cx="222" cy="33" r="3" fill={estado.tono ? '#f87171' : '#4b5563'} />
        <text x="232" y="37" fontSize="9" fill="#9ca3af" fontFamily="monospace">{estado.tono ? 'son' : 'mic'}</text>

        {/* Pantalla de 25 LED */}
        <rect x="100" y="62" width="142" height="142" rx="8" fill="#0b0f19" />
        {estado.leds.map((v, i) => {
          const x = 112 + (i % 5) * 26, y = 74 + Math.floor(i / 5) * 26, on = v > 0
          return (
            <g key={i}>
              {on && <rect x={x - 5} y={y - 5} width="24" height="24" rx="8" fill="#ef4444" opacity={0.12 + v * 0.03} />}
              <rect x={x} y={y} width="14" height="14" rx="3.5" fill={on ? '#ff3b30' : '#2b1215'} opacity={on ? 0.45 + v * 0.06 : 1} />
            </g>
          )
        })}

        {/* Botones */}
        {(['A', 'B'] as const).map(b => {
          const cx = b === 'A' ? 52 : 290, p = estado.botones[b]
          return (
            <g key={b} {...toque(() => onBoton(b, true), () => onBoton(b, false))} aria-label={`Botón ${b}`}>
              <title>Botón {b}</title>
              <rect x={cx - 26} y="107" width="52" height="52" rx="8" fill="#9ca3af" />
              <circle cx={cx} cy="133" r={p ? 15 : 17} fill={p ? '#030712' : '#1f2937'} stroke="#000" strokeWidth="2" />
              <text x={cx} y="182" textAnchor="middle" fontSize="17" fontWeight="800" fill="#f9fafb" fontFamily="system-ui">{b}</text>
            </g>
          )
        })}

        {/* Conector de borde */}
        <rect x="6" y="222" width="330" height="46" fill="#111827" />
        {Array.from({ length: 40 }, (_, i) => <rect key={i} x={12 + i * 8} y="246" width="4.5" height="22" fill="#b98a1f" opacity=".7" />)}
        {PINES.map((p, i) => {
          const tocable = i < 3, tocado = tocable && estado.pinesTocados[i], salida = tocable && estado.pinesSalida[i] > 0
          const cuerpo = (
            <>
              <rect x={p.x - 22} y="222" width="44" height="46" rx="5" fill={tocado ? '#fde68a' : '#d4a72c'} stroke={tocado ? '#fff' : '#a16207'} strokeWidth="1.5" />
              <circle cx={p.x} cy="240" r="9" fill="#f8fafc" stroke="#a16207" strokeWidth="1.5" />
              <text x={p.x} y="263" textAnchor="middle" fontSize="10" fontWeight="800" fill="#422006" fontFamily="system-ui">{p.t}</text>
              {tocable && (
                <>
                  <line x1={p.x} y1="268" x2={p.x} y2="292" stroke="#94a3b8" strokeWidth="2.5" />
                  {salida && <circle cx={p.x} cy="305" r="20" fill={COLOR_PIN[i]} opacity=".28" />}
                  <circle cx={p.x} cy="305" r="11" fill={salida ? COLOR_PIN[i] : '#e2e8f0'} stroke={salida ? '#fff' : '#94a3b8'} strokeWidth="2" />
                </>
              )}
            </>
          )
          return tocable
            ? <g key={i} {...toque(() => onPin(i, true), () => onPin(i, false))} aria-label={`Pin ${p.t}`}><title>Pin P{p.t}: tócalo. El círculo de abajo es el LED conectado a este pin.</title>{cuerpo}</g>
            : <g key={i}>{cuerpo}</g>
        })}
      </svg>
    </div>
  )
}

import { describe, expect, it } from 'vitest'
import { CHALLENGES, CATEGORY_INFO, RADIO_ROBOT, type Challenge } from './retos'

// Las mismas reglas que usa el simulador (RobotSimulator3D), en una pista de 400 × 400.
const RADIO = RADIO_ROBOT
const choca = (r: Challenge, x: number, z: number) => {
  if (x < RADIO || x > 400 - RADIO || z < RADIO || z > 400 - RADIO) return true
  return r.obstacles.some(o => Math.hypot(x - Math.max(o.x, Math.min(x, o.x + o.w)), z - Math.max(o.z, Math.min(z, o.z + o.h))) < RADIO)
}

/** Celdas (cada 5 unidades) a las que el robot puede llegar desde la salida sin chocar. */
function alcanzables(r: Challenge): [number, number][] {
  const P = 5, N = 400 / P + 1
  const visto = new Uint8Array(N * N)
  const i0 = Math.round(r.start.x / P), j0 = Math.round(r.start.z / P)
  const cola: [number, number][] = [[i0, j0]]
  visto[i0 * N + j0] = 1
  for (let k = 0; k < cola.length; k++) {
    const [i, j] = cola[k]
    for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const a = i + di, b = j + dj
      if (a < 0 || b < 0 || a >= N || b >= N || visto[a * N + b] || choca(r, a * P, b * P)) continue
      visto[a * N + b] = 1
      cola.push([a, b])
    }
  }
  return cola.map(([i, j]) => [i * P, j * P])
}
const llegaA = (celdas: [number, number][], x: number, z: number, radio: number) => celdas.some(([cx, cz]) => Math.hypot(cx - x, cz - z) < radio)

describe('ChaskiBlocks Robótica: retos del simulador', () => {
  it('hay retos en todas las categorías y ningún id se repite', () => {
    expect(new Set(CHALLENGES.map(r => r.id)).size).toBe(CHALLENGES.length)
    for (const cat of Object.keys(CATEGORY_INFO)) expect(CHALLENGES.filter(r => r.category === cat).length, cat).toBeGreaterThan(0)
    for (const r of CHALLENGES) { expect(r.name.trim(), r.id).not.toBe(''); expect(r.description.trim(), r.id).not.toBe('') }
  })

  it('el robot no empieza chocando', () => {
    expect(CHALLENGES.filter(r => choca(r, r.start.x, r.start.z)).map(r => r.id)).toEqual([])
  })

  it('en los retos de llegar a la meta, la meta se puede alcanzar', () => {
    const imposibles = CHALLENGES.filter(r => r.winCondition !== 'push_all_out').filter(r => !llegaA(alcanzables(r), r.goal.x, r.goal.z, r.goal.radius))
    expect(imposibles.map(r => r.id)).toEqual([])
  })

  it('los objetos obligatorios se pueden recoger (el robot los toma a menos de 40 unidades)', () => {
    const fallos: string[] = []
    for (const r of CHALLENGES) {
      if (!r.collectibles?.length || !r.requireAllCollectibles) continue
      const celdas = alcanzables(r)
      for (const c of r.collectibles) if (!llegaA(celdas, c.x, c.z, 40)) fallos.push(`${r.id}: ${c.id}`)
    }
    expect(fallos).toEqual([])
  })

  it('en mini sumo los objetos empiezan dentro del dohyo, libres, y se pueden sacar', () => {
    const fallos: string[] = []
    for (const r of CHALLENGES) {
      if (r.winCondition !== 'push_all_out') continue
      if (!r.dohyo || !r.pushableObjects?.length) { fallos.push(`${r.id}: falta el dohyo o los objetos`); continue }
      const d = r.dohyo
      for (const o of r.pushableObjects) {
        if (Math.hypot(o.x - d.x, o.z - d.z) >= d.radius) fallos.push(`${r.id}: ${o.id} empieza fuera`)
        if (Math.hypot(o.x - r.start.x, o.z - r.start.z) < RADIO + o.radius) fallos.push(`${r.id}: ${o.id} empieza pegado al robot`)
      }
      // El borde del dohyo debe quedar dentro de la zona por donde el robot puede moverse y empujar
      if (d.radius + RADIO > 200 + 1) fallos.push(`${r.id}: el robot no cabe fuera del dohyo para terminar de empujar`)
    }
    expect(fallos).toEqual([])
  })

  it('las líneas de los seguidores quedan dentro de la pista y empiezan cerca de la salida', () => {
    const fallos: string[] = []
    for (const r of CHALLENGES) {
      if (!r.linePath) continue
      if (r.linePath.some(p => p.x < 0 || p.x > 400 || p.z < 0 || p.z > 400)) fallos.push(`${r.id}: la línea se sale de la pista`)
      if (!r.linePath.some(p => Math.hypot(p.x - r.start.x, p.z - r.start.z) < 60)) fallos.push(`${r.id}: la línea no pasa por la salida`)
    }
    expect(fallos).toEqual([])
  })
})

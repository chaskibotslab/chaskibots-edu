// Contraseñas del personal (administrador y docentes), guardadas cifradas.
//
// Se guarda solo el resultado de scrypt con una sal distinta por persona:
// con eso se puede comprobar una contraseña, pero no recuperarla. Aunque
// alguien leyera la tabla `users`, no obtiene ninguna contraseña.
// Formato: scrypt$N$r$p$<sal base64>$<resultado base64>

import { randomBytes, scrypt, timingSafeEqual } from 'crypto'

const N = 16384, R = 8, P = 1, LARGO = 64
export const MIN_PASSWORD = 10

function derivar(clave: string, sal: Buffer, n: number, r: number, p: number, largo: number): Promise<Buffer> {
  return new Promise((ok, mal) => {
    scrypt(clave.normalize('NFKC'), sal, largo, { N: n, r, p, maxmem: 64 * 1024 * 1024 }, (e, k) => (e ? mal(e) : ok(k)))
  })
}

export async function hashPassword(clave: string): Promise<string> {
  const sal = randomBytes(16)
  const k = await derivar(clave, sal, N, R, P, LARGO)
  return `scrypt$${N}$${R}$${P}$${sal.toString('base64')}$${k.toString('base64')}`
}

export async function verifyPassword(clave: string, guardado: string | null | undefined): Promise<boolean> {
  if (!clave || !guardado) return false
  const partes = guardado.split('$')
  if (partes.length !== 6 || partes[0] !== 'scrypt') return false
  const [n, r, p] = [Number(partes[1]), Number(partes[2]), Number(partes[3])]
  if (!(n >= 1024 && n <= 1 << 20) || !(r > 0 && r <= 32) || !(p > 0 && p <= 8)) return false
  try {
    const esperado = Buffer.from(partes[5], 'base64')
    const k = await derivar(clave, Buffer.from(partes[4], 'base64'), n, r, p, esperado.length)
    return k.length === esperado.length && timingSafeEqual(k, esperado)
  } catch {
    return false
  }
}

/** Motivo por el que una contraseña nueva no sirve, o null si está bien. */
export function passwordProblem(clave: unknown, prohibidas: Array<string | null | undefined> = []): string | null {
  if (typeof clave !== 'string' || clave.length < MIN_PASSWORD) return `La contraseña debe tener al menos ${MIN_PASSWORD} caracteres.`
  if (clave.length > 200) return 'La contraseña es demasiado larga.'
  if (!/[a-zA-ZñÑ]/.test(clave) || !/\d/.test(clave)) return 'La contraseña debe tener letras y números.'
  const baja = clave.toLowerCase()
  for (const x of prohibidas) {
    if (x && x.length >= 4 && baja.includes(x.toLowerCase())) return 'La contraseña no puede contener tu código de acceso, tu correo ni tu nombre.'
  }
  return null
}

// Contraseñas cifradas del personal (src/lib/password.ts)
import { describe, it, expect } from 'vitest'
import { hashPassword, verifyPassword, passwordProblem } from '@/lib/password'

describe('contraseñas cifradas', () => {
  it('lo guardado no contiene la contraseña y sirve para comprobarla', async () => {
    const guardado = await hashPassword('robot-azul-2026-chaski')
    expect(guardado.startsWith('scrypt$')).toBe(true)
    expect(guardado).not.toContain('robot-azul')
    expect(await verifyPassword('robot-azul-2026-chaski', guardado)).toBe(true)
    expect(await verifyPassword('robot-azul-2026-chaskI', guardado)).toBe(false)
  })

  it('la misma contraseña da resultados distintos en cada cuenta (sal propia)', async () => {
    const a = await hashPassword('misma-clave-12345')
    const b = await hashPassword('misma-clave-12345')
    expect(a).not.toBe(b)
    expect(await verifyPassword('misma-clave-12345', a)).toBe(true)
    expect(await verifyPassword('misma-clave-12345', b)).toBe(true)
  })

  it('nunca acepta contraseña vacía, ni datos guardados vacíos o con otro formato', async () => {
    const guardado = await hashPassword('clave-de-prueba-99')
    expect(await verifyPassword('', guardado)).toBe(false)
    expect(await verifyPassword('clave-de-prueba-99', null)).toBe(false)
    expect(await verifyPassword('clave-de-prueba-99', '')).toBe(false)
    expect(await verifyPassword('ES7K2M9P', 'ES7K2M9P')).toBe(false) // un código en texto legible no cuenta como cifrado
    expect(await verifyPassword('x', 'scrypt$1$8$1$AAAA$AAAA')).toBe(false)
  })

  it('exige contraseñas largas, con letras y números, y distintas del código, correo y nombre', () => {
    expect(passwordProblem('corta1')).toMatch(/al menos 10/)
    expect(passwordProblem('solamenteletras')).toMatch(/letras y números/)
    expect(passwordProblem('12345678901234')).toMatch(/letras y números/)
    expect(passwordProblem('PR7K2M9P-extra1', ['PR7K2M9P'])).toMatch(/no puede contener/)
    expect(passwordProblem('profe.maria2026', ['PRXXXXXX', 'profe.maria'])).toMatch(/no puede contener/)
    expect(passwordProblem(undefined)).toBeTruthy()
    expect(passwordProblem('mi-gato-come-4-peces', ['PR7K2M9P', 'maria'])).toBeNull()
  })
})

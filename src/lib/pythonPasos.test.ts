import { spawnSync } from 'child_process'
import { describe, expect, it } from 'vitest'
import { armarPasos, pareceCodigoPython, PY_TRAZAR, revisarReto, type Traza } from './pythonPasos'

// La función de Python se prueba con el Python de la máquina (el mismo lenguaje que Pyodide).
const python = ['python3', 'python'].find(p => spawnSync(p, ['-c', 'import sys; sys.exit(sys.version_info < (3, 10))']).status === 0)

function trazar(codigo: string, { registrar = true, pasos = 400, ms = 3000 } = {}): Traza {
  const guion = `${PY_TRAZAR}\nimport json, sys\nd = json.loads(sys.stdin.readline())\nprint(__chaski_trazar(d['c'], d['r'], d['p'], d['m']))`
  const r = spawnSync(python!, ['-X', 'utf8', '-c', guion], { input: JSON.stringify({ c: codigo, r: registrar, p: pasos, m: ms }) + '\n', encoding: 'utf8' })
  if (r.status !== 0) throw new Error(r.stderr)
  return JSON.parse(r.stdout)
}

describe.skipIf(!python)('ejecución paso a paso', () => {
  it('explica condiciones, bucles y cambios de variables', () => {
    const p = armarPasos(trazar('total = 0\nfor i in range(2):\n    total += i\nif total > 5:\n    print("mucho")\nelse:\n    print("poco 🚀")\n'))
    const t = p.map(x => `${x.linea}: ${x.texto}`)
    expect(t[0]).toBe('1: Se crea total con el valor 0.')
    expect(t[1]).toBe('2: Toma el siguiente elemento: i = 0.')
    expect(t).toContain('3: total cambia de 0 a 1.')
    expect(t).toContain('2: No quedan más elementos: sale del bucle.')
    expect(t).toContain('4: La condición es falsa: se salta el bloque.')
    expect(p[p.length - 1]).toMatchObject({ tono: 'fin', salida: 'poco 🚀\n' })
    expect(p.find(x => x.nuevo)!.nuevo).toBe('poco 🚀\n')
  })

  it('muestra la llamada a una función y lo que devuelve', () => {
    const p = armarPasos(trazar('def doble(n):\n    return n * 2\nx = doble(4)\n'))
    expect(p.map(x => x.texto)).toEqual(expect.arrayContaining(['Llama a doble() con n = 4.', 'doble() devuelve 8 a donde la llamaron.']))
    expect(p.find(x => x.tono === 'vuelve')!.marcos.map(m => m.nombre)).toEqual(['Programa', 'doble'])
  })

  it('un bucle infinito se corta con un consejo', () => {
    const t = trazar('while True:\n    pass\n', { registrar: false, ms: 300 })
    expect(t.error).toContain('nunca termina')
  })

  it('un except del alumno no puede tapar el corte', () => {
    expect(trazar('while True:\n    try:\n        x = 1\n    except Exception:\n        pass\n', { registrar: false, ms: 300 }).error).toContain('nunca termina')
  })

  it('los errores dicen la línea', () => {
    const t = trazar('a = 1\nb = a / 0\n')
    expect(t.lineaError).toBe(2)
    expect(armarPasos(t).pop()).toMatchObject({ tono: 'error', linea: 2 })
    expect(trazar('print("hola"\n').error).toContain('SyntaxError')
  })

  it('un programa largo se recorta en la animación pero termina', () => {
    const t = trazar('s = 0\nfor i in range(500):\n    s += i\nprint(s)\n', { pasos: 50 })
    expect(t.cortado).toBe(true)
    expect(t.salida).toBe('124750\n')
    expect(armarPasos(t).pop()!.texto).toContain('primeros')
  })
})

describe('revisión de retos', () => {
  const ok = (e: string, s: string) => revisarReto(e, s).every(r => r.ok)
  it('acepta lo que el alumno completa entre corchetes', () => {
    expect(ok('Mi nombre es [nombre]\nTengo [edad] años', 'Mi nombre es Ana\nTengo 12 años\n')).toBe(true)
    expect(ok('Mi nombre es [nombre]', 'Mi nombre es \n')).toBe(false)
  })
  it('compara listas de Python tal cual', () => {
    expect(ok("[{'nombre': 'Mouse'}]", "[{'nombre': 'Mouse'}]")).toBe(true)
    expect(ok('[1, 2]', '[1, 3]')).toBe(false)
  })
  it('no confunde un número con parte de otro y respeta el orden', () => {
    expect(ok('Área: 24', 'Área: 240')).toBe(false)
    expect(ok('1\n2\nFizz', '1\n2\nFizz\n4')).toBe(true)
    expect(ok('1\n2', '2\n1')).toBe(false)
    expect(ok('46.5', 'Total: 46.5')).toBe(true)
  })
  it('distingue Python de comandos de terminal', () => {
    expect(pareceCodigoPython('print("hola")')).toBe(true)
    expect(pareceCodigoPython('pwd\nls -la\ncd /home')).toBe(false)
  })
})

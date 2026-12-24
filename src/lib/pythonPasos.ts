/**
 * pythonPasos — Python real para las clases, con registro paso a paso.
 *
 * Corre el programa del alumno en un espacio propio (no ve lo de otras
 * corridas) y, si se pide, anota antes de cada línea qué variables hay y qué
 * se imprimió. Con eso `armarPasos` prepara la animación «Ver paso a paso».
 * Un bucle que nunca termina se corta con un mensaje claro en lugar de
 * congelar la página.
 */

/** Valor de una variable, listo para dibujar. */
export type Valor =
  | { t: 'simple'; tipo: string; texto: string }
  | { t: 'lista'; tipo: string; items: string[]; total: number }
  | { t: 'pares'; tipo: string; pares: [string, string][]; total: number }

export interface Marco { nombre: string; vars: Record<string, Valor> }

export interface Registro {
  /** linea = está por ejecutar esa línea; vuelve = la función devuelve `valor`; fin = terminó el programa. */
  ev: 'linea' | 'vuelve' | 'fin'
  linea: number
  marcos: Marco[]
  /** Cuántos caracteres de la salida ya se imprimieron. */
  salida: number
  valor?: string
}

export interface Bloque { tipo: 'if' | 'while' | 'for'; desde: number; hasta: number; vars?: string[] }

export interface Traza {
  registros: Registro[]
  /** Líneas con condición o bucle y dónde está su bloque de adentro. */
  bloques: Record<string, Bloque>
  salida: string
  error: string | null
  lineaError: number | null
  /** El programa era más largo que lo que se puede animar. */
  cortado: boolean
}

export const MAX_PASOS = 400
export const MAX_MS = 5000

/** Función de Python que ejecuta y registra. Solo usa la biblioteca estándar. */
export const PY_TRAZAR = `
def __chaski_trazar(__codigo, __registrar, __max_pasos, __max_ms):
    import sys, io, ast, json, time, builtins, types, traceback, contextlib
    ARCHIVO = '<programa>'
    regs, estado = [], {'cortado': False, 'espera': 0.0}
    salida = io.StringIO()

    class Limite(BaseException):
        pass

    def corto(v, n=60):
        try:
            if type(v).__repr__ is object.__repr__:
                d = getattr(v, '__dict__', {})
                s = type(v).__name__ + '(' + ', '.join(k + '=' + corto(x, 18) for k, x in list(d.items())[:4]) + ')'
            else:
                s = repr(v)
        except Exception:
            s = '<' + type(v).__name__ + '>'
        return s if len(s) <= n else s[:n - 1] + '…'

    def valor(v):
        tipo = type(v).__name__
        if isinstance(v, (list, tuple, set, frozenset)):
            return {'t': 'lista', 'tipo': tipo, 'items': [corto(x, 24) for x in list(v)[:12]], 'total': len(v)}
        if isinstance(v, dict):
            return {'t': 'pares', 'tipo': tipo, 'pares': [[corto(k, 24), corto(x, 40)] for k, x in list(v.items())[:8]], 'total': len(v)}
        return {'t': 'simple', 'tipo': tipo, 'texto': corto(v)}

    OCULTOS = (types.ModuleType, types.FunctionType, types.BuiltinFunctionType, type)

    def visibles(d):
        out = {}
        for k, v in list(d.items()):
            if k.startswith('__') or isinstance(v, OCULTOS):
                continue
            out[k] = valor(v)
            if len(out) >= 24:
                break
        return out

    def propio(f):
        c = f.f_code
        # Las listas por comprensión, lambdas y cuerpos de clase no se muestran como funciones.
        return c.co_filename == ARCHIVO and (c.co_name == '<module>' or (not c.co_name.startswith('<') and c.co_flags & 1))

    def marcos(f):
        out = []
        while f is not None:
            if propio(f):
                out.append({'nombre': 'Programa' if f.f_code.co_name == '<module>' else f.f_code.co_name, 'vars': visibles(f.f_locals)})
            f = f.f_back
        return out[::-1][-6:]

    inicio = time.monotonic()

    def revisar():
        if (time.monotonic() - inicio - estado['espera']) * 1000 > __max_ms:
            raise Limite()

    def anotar(f, ev, arg):
        if estado['cortado'] or not propio(f):
            return
        if len(regs) >= __max_pasos:
            estado['cortado'] = True
            return
        r = {'ev': ev, 'linea': f.f_lineno, 'marcos': marcos(f), 'salida': len(salida.getvalue())}
        if ev == 'vuelve':
            r['valor'] = corto(arg)
        regs.append(r)

    def rastro(f, ev, arg):
        if f.f_code.co_filename != ARCHIVO:
            return None
        if ev == 'line':
            revisar()
            if __registrar:
                anotar(f, 'linea', None)
        elif ev == 'return' and __registrar and f.f_code.co_name != '<module>':
            anotar(f, 'vuelve', arg)
        return rastro

    bloques, error, linea_error = {}, None, None
    entrada, dormir = builtins.input, time.sleep

    def con_espera(fn):
        def envuelta(*a, **k):
            t = time.monotonic()
            try:
                return fn(*a, **k)
            finally:
                estado['espera'] += time.monotonic() - t
        return envuelta

    espacio = {'__name__': '__main__', '__builtins__': builtins}
    previo = sys.gettrace()
    try:
        arbol = ast.parse(__codigo, ARCHIVO)
        for n in ast.walk(arbol):
            if isinstance(n, (ast.If, ast.While, ast.For)):
                b = {'tipo': type(n).__name__.lower(), 'desde': n.body[0].lineno, 'hasta': n.body[-1].end_lineno}
                if isinstance(n, ast.For):
                    b['vars'] = [x.id for x in ast.walk(n.target) if isinstance(x, ast.Name)]
                bloques[str(n.lineno)] = b
        programa = compile(arbol, ARCHIVO, 'exec')
        builtins.input = con_espera(entrada)
        # En la clase no se espera de verdad: la animación ya tiene su propio ritmo.
        time.sleep = lambda s=0: None
        with contextlib.redirect_stdout(salida), contextlib.redirect_stderr(salida):
            sys.settrace(rastro)
            try:
                exec(programa, espacio)
            finally:
                sys.settrace(previo)
    except Limite:
        error = 'El programa tardó demasiado y se detuvo. Revisa si hay un bucle que nunca termina: algo dentro del while tiene que cambiar para que la condición llegue a ser falsa.'
        linea_error = regs[-1]['linea'] if regs else None
    except SystemExit:
        pass
    except SyntaxError as e:
        linea_error = e.lineno
        error = 'Línea ' + str(e.lineno) + ' · ' + type(e).__name__ + ': ' + str(e.msg)
    except BaseException as e:
        lineas = [t.lineno for t in traceback.extract_tb(e.__traceback__) if t.filename == ARCHIVO]
        linea_error = lineas[-1] if lineas else None
        error = ('Línea ' + str(linea_error) + ' · ' if linea_error else '') + type(e).__name__ + ': ' + str(e)
    finally:
        sys.settrace(previo)
        builtins.input, time.sleep = entrada, dormir

    texto = salida.getvalue()
    if __registrar and not estado['cortado']:
        regs.append({'ev': 'fin', 'linea': linea_error or 0, 'marcos': [{'nombre': 'Programa', 'vars': visibles(espacio)}], 'salida': len(texto)})
    return json.dumps({'registros': regs, 'bloques': bloques, 'salida': texto, 'error': error, 'lineaError': linea_error, 'cortado': estado['cortado']})
`

export interface Paso {
  /** Línea que se acaba de ejecutar (0 = ninguna). */
  linea: number
  /** Qué hizo, en palabras. */
  texto: string
  tono: 'normal' | 'si' | 'no' | 'vuelve' | 'fin' | 'error'
  marcos: Marco[]
  /** Variables que cambiaron en este paso, como «marco/nombre» (marco = posición en la pila). */
  cambios: string[]
  salida: string
  /** Lo que se imprimió en este paso. */
  nuevo: string
}

const igual = (a: Valor | undefined, b: Valor) => JSON.stringify(a) === JSON.stringify(b)

export function textoValor(v: Valor): string {
  if (v.t === 'simple') return v.texto
  const resto = v.total > (v.t === 'lista' ? v.items.length : v.pares.length) ? ', …' : ''
  if (v.t === 'pares') return `{${v.pares.map(([k, x]) => `${k}: ${x}`).join(', ')}${resto}}`
  const [a, b] = v.tipo === 'tuple' ? ['(', ')'] : v.tipo === 'list' ? ['[', ']'] : ['{', '}']
  return a + v.items.join(', ') + resto + b
}

/** Convierte los registros («antes de la línea N») en pasos («la línea N hizo esto»). */
export function armarPasos(tr: Traza): Paso[] {
  const pasos: Paso[] = []
  // `len` de Python cuenta caracteres completos; en JavaScript un emoji ocupa dos lugares.
  const letras = Array.from(tr.salida)
  const hasta = (n: number) => letras.slice(0, n).join('')
  const { registros: rs } = tr
  for (let i = 0; i < rs.length; i++) {
    const r = rs[i]
    if (r.ev === 'fin') {
      if (tr.error) pasos.push({ linea: tr.lineaError ?? 0, texto: tr.error, tono: 'error', marcos: rs[i - 1]?.marcos ?? r.marcos, cambios: [], salida: tr.salida, nuevo: '' })
      else pasos.push({ linea: 0, texto: 'El programa terminó.', tono: 'fin', marcos: r.marcos, cambios: [], salida: tr.salida, nuevo: '' })
      continue
    }
    if (r.ev === 'vuelve') {
      const fn = r.marcos[r.marcos.length - 1]?.nombre ?? 'La función'
      pasos.push({ linea: r.linea, texto: r.valor === 'None' ? `${fn}() terminó y el programa vuelve a donde la llamaron.` : `${fn}() devuelve ${r.valor} a donde la llamaron.`, tono: 'vuelve', marcos: r.marcos, cambios: [], salida: hasta(r.salida), nuevo: '' })
      continue
    }
    const s = rs[i + 1]
    if (!s) break // registro cortado: no se sabe qué hizo esta línea
    if (s.ev === 'fin' && tr.error) continue // esta línea falló: la explica el paso del error
    const cambios: string[] = []
    const frases: string[] = []
    s.marcos.forEach((m, k) => {
      const antes = r.marcos[k]
      if (!antes || antes.nombre !== m.nombre) return
      for (const [n, v] of Object.entries(m.vars)) {
        const va = antes.vars[n]
        if (igual(va, v)) continue
        cambios.push(`${k}/${n}`)
        frases.push(va ? `${n} cambia de ${textoValor(va)} a ${textoValor(v)}` : `Se crea ${n} con el valor ${textoValor(v)}`)
      }
    })
    const nuevo = letras.slice(r.salida, s.salida).join('')
    const entra = s.marcos.length > r.marcos.length ? s.marcos[s.marcos.length - 1] : null
    const mismo = s.marcos.length === r.marcos.length && s.ev === 'linea'
    const b = tr.bloques[String(r.linea)]
    let tono: Paso['tono'] = 'normal'
    let texto: string
    if (entra) {
      s.marcos[s.marcos.length - 1] && Object.keys(entra.vars).forEach(n => cambios.push(`${s.marcos.length - 1}/${n}`))
      const datos = Object.entries(entra.vars).map(([n, v]) => `${n} = ${textoValor(v)}`).join(', ')
      texto = `Llama a ${entra.nombre}()${datos ? ` con ${datos}` : ''}.`
    } else if (b) {
      const dentro = mismo && s.linea >= b.desde && s.linea <= b.hasta
      tono = dentro ? 'si' : 'no'
      if (b.tipo === 'for') {
        const m = s.marcos[r.marcos.length - 1]
        const datos = (b.vars ?? []).filter(n => m?.vars[n]).map(n => `${n} = ${textoValor(m.vars[n])}`).join(', ')
        texto = dentro ? `Toma el siguiente elemento${datos ? `: ${datos}` : ''}.` : 'No quedan más elementos: sale del bucle.'
      } else if (b.tipo === 'while') texto = dentro ? 'La condición es verdadera: da otra vuelta.' : 'La condición es falsa: sale del bucle.'
      else texto = dentro ? 'La condición es verdadera: entra al bloque.' : 'La condición es falsa: se salta el bloque.'
    } else if (frases.length) texto = `${frases.join('. ')}.`
    else if (nuevo) texto = 'Muestra un texto en la pantalla.'
    else texto = 'Ejecuta esta línea.'
    if (nuevo && frases.length && !b) texto += ' También muestra un texto.'
    pasos.push({ linea: r.linea, texto, tono, marcos: s.marcos, cambios, salida: hasta(s.salida), nuevo })
  }
  if (tr.cortado) {
    const u = pasos[pasos.length - 1]
    if (u) pasos.push({ ...u, texto: `La animación muestra los primeros ${MAX_PASOS} pasos. El programa completo sigue; usa «Ejecutar» para ver toda la salida.`, tono: 'fin', cambios: [], nuevo: '' })
  }
  return pasos
}

const limpiar = (s: string) => s.replace(/\s+/g, ' ').trim()

export interface Revision { linea: string; ok: boolean }

/**
 * Compara la salida con la esperada, línea por línea y en orden. «[nombre]» acepta
 * cualquier texto (el alumno pone el suyo) y «...» quiere decir «y así sigue».
 */
export function revisarReto(esperado: string, salida: string): Revision[] {
  const real = salida.split('\n').map(limpiar).filter(Boolean)
  let desde = 0
  return esperado.split('\n').map(limpiar).filter(l => l && l !== '...' && l !== '…').map(linea => {
    // Los corchetes de una lista de Python ([1, 2] o [{'a': 1}]) no son un espacio para completar.
    const patron = linea.split(/(\[[A-Za-zÁÉÍÓÚÑáéíóúñ/ _]+\])/).map((t, i) => (i % 2 ? '.+' : t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))).join('')
    const er = new RegExp(`(^|[^\\w.,])${patron}($|[^\\w])`)
    const k = real.findIndex((r, i) => i >= desde && er.test(r))
    if (k >= 0) desde = k + 1
    return { linea, ok: k >= 0 }
  })
}

/** ¿El código es Python? Los cursos de Linux y Hacking mezclan comandos de terminal con Python. */
export function pareceCodigoPython(codigo: string): boolean {
  return /^\s*(def \w+\(|class \w+|from \w[\w.]* import |import \w+|for .+ in .+:|while .+:|if .+:|print\()/m.test(codigo)
    && !/^\s*(sudo|ls|cd|cat|nmap|curl|grep|chmod|python3?|ssh|whois|dig) /m.test(codigo)
}

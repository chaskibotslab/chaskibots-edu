/**
 * Prueba automática de las clases de WeDo 2.0: ejecuta la solución de cada actividad sin dibujar
 * nada y dice si se logra. Solo para desarrollo: no la usa la app.
 *
 * Uso (no necesita navegador):
 *   npx esbuild src/components/lego/wedo/probarWeDo.ts --bundle --platform=node --packages=external --outfile=<tmp>/probar.cjs
 *   node -e "require('<tmp>/probar.cjs').probarWeDo(1).then(console.table)"
 * `pasosPorCuadro` imita una máquina lenta o la simulación acelerada: una buena solución pasa con 1, 2 y 4.
 */
import { WeDoMotor } from './engineWeDo'
import { crearApiWeDo } from './apiWeDo'
import { definirBloquesWeDo, crearGeneradorWeDo } from './bloquesWeDo'
import { MISIONES_W } from './misionesWeDo'

const AsyncFunction = Object.getPrototypeOf(async function () { /* molde */ }).constructor

export interface ResultadoW { id: string; logrado: boolean; segundos: number; nota: string }

export async function probarWeDo(pasosPorCuadro = 1, soloId?: string, maxSeg = 60): Promise<ResultadoW[]> {
  const Blockly: any = await import('blockly')
  const jsMod: any = await import('blockly/javascript')
  definirBloquesWeDo(Blockly)
  const gen = crearGeneradorWeDo(jsMod)
  const ceder = () => new Promise<void>(ok => setImmediate(ok))

  const resultados: ResultadoW[] = []
  for (const m of MISIONES_W) {
    if (soloId ? m.id !== soloId : !m.solucion) continue
    let nota = ''
    let logrado = false
    const motor = new WeDoMotor()
    try {
      const ws = new Blockly.Workspace()
      Blockly.serialization.workspaces.load(m.solucion, ws)
      const codigo: string = gen.workspaceToCode(ws)
      ws.dispose()
      motor.cargar(m.mundo)
      motor.auto = true
      const token = motor.nuevaEjecucion()
      motor.alPaso = () => { if (m.logro(motor)) { logrado = true; motor.detener() } }
      let terminado = false
      ;(async () => {
        await new AsyncFunction('api', codigo)(crearApiWeDo(motor, token))
        // el programa terminó: el mundo sigue hasta que pase todo lo que tenía que pasar
        if (motor.vivo(token)) { motor.encendido = false; if (m.duracion && motor.tiempo < m.duracion) await motor.pausa(token, (m.duracion - motor.tiempo) * 1000 + 200) }
      })().catch((e: any) => { if (e?.name !== 'Detenido') nota = String(e?.message || e) }).finally(() => { terminado = true })
      while (motor.activo && !terminado && motor.tiempo < maxSeg) {
        for (let i = 0; i < pasosPorCuadro && motor.activo; i++) motor.tick()
        await ceder()
      }
      if (motor.activo) {
        motor.encendido = false
        if (m.logro(motor)) logrado = true
        else if (!nota) nota = terminado ? 'el programa terminó sin lograrlo' : 'se acabó el tiempo'
        motor.detener()
      }
    } catch (e: any) { nota = 'error: ' + (e?.message || e) }
    resultados.push({ id: m.id, logrado, segundos: Math.round(motor.tiempo * 10) / 10, nota: `${nota} (x=${motor.x.toFixed(1)} apertura=${motor.apertura.toFixed(0)} luz=${motor.luz} sonidos=${motor.sonidos})` })
  }
  return resultados
}

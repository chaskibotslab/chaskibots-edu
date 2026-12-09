'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { 
  Play, Pause, RotateCcw, Zap, Gauge, Thermometer, 
  Radio, Volume2, Lightbulb, Eye, ArrowUp, ArrowDown,
  ArrowLeft, ArrowRight, Square, Activity
} from 'lucide-react'

interface RobotState {
  x: number
  y: number
  angle: number
  speed: number
  leftMotor: number
  rightMotor: number
  leds: { [pin: number]: boolean }
  buzzerFreq: number
  ultrasonicDistance: number
  irSensor: boolean
  servoAngle: number
  isMoving: boolean
}

interface SimulatorCommand {
  type: 'move_forward' | 'move_backward' | 'turn_left' | 'turn_right' | 'stop' | 
        'led_on' | 'led_off' | 'buzzer' | 'servo' | 'delay' | 'motor'
  params: any
  duration?: number
}

interface RobotSimulatorProps {
  commands?: SimulatorCommand[]
  onStateChange?: (state: RobotState) => void
}

export default function RobotSimulator({ commands = [], onStateChange }: RobotSimulatorProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const logoRef = useRef<HTMLImageElement | null>(null)
  const animationRef = useRef<number | undefined>(undefined)
  const [isRunning, setIsRunning] = useState(false)
  const [currentCommandIndex, setCurrentCommandIndex] = useState(0)
  const [logoLoaded, setLogoLoaded] = useState(false)
  const [robotState, setRobotState] = useState<RobotState>({
    x: 200,
    y: 200,
    angle: -90, // Apuntando hacia arriba
    speed: 0,
    leftMotor: 0,
    rightMotor: 0,
    leds: { 13: false, 12: false, 11: false, 10: false },
    buzzerFreq: 0,
    ultrasonicDistance: 100,
    irSensor: false,
    servoAngle: 90,
    isMoving: false
  })

  // Cargar logo al montar
  useEffect(() => {
    const img = new Image()
    img.src = '/chaski.png'
    img.onload = () => {
      logoRef.current = img
      setLogoLoaded(true)
    }
  }, [])

  // Dibujar el robot y el escenario
  const draw = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    // Limpiar canvas con fondo oscuro
    ctx.fillStyle = '#1a1a2e'
    ctx.fillRect(0, 0, canvas.width, canvas.height)

    // Dibujar logo de ChaskiBots como fondo (centrado y con opacidad)
    if (logoRef.current && logoLoaded) {
      ctx.save()
      ctx.globalAlpha = 0.08
      const logoSize = 200
      const logoX = (canvas.width - logoSize) / 2
      const logoY = (canvas.height - logoSize) / 2
      ctx.drawImage(logoRef.current, logoX, logoY, logoSize, logoSize)
      ctx.restore()
    }

    // Dibujar grid
    ctx.strokeStyle = '#2a2a4a'
    ctx.lineWidth = 1
    for (let i = 0; i < canvas.width; i += 40) {
      ctx.beginPath()
      ctx.moveTo(i, 0)
      ctx.lineTo(i, canvas.height)
      ctx.stroke()
    }
    for (let i = 0; i < canvas.height; i += 40) {
      ctx.beginPath()
      ctx.moveTo(0, i)
      ctx.lineTo(canvas.width, i)
      ctx.stroke()
    }

    // Dibujar obstáculos con estilo mejorado
    ctx.fillStyle = '#3a3a5a'
    ctx.strokeStyle = '#5a5a7a'
    ctx.lineWidth = 2
    
    // Obstáculo 1
    ctx.fillRect(50, 50, 60, 60)
    ctx.strokeRect(50, 50, 60, 60)
    // Obstáculo 2
    ctx.fillRect(300, 100, 80, 40)
    ctx.strokeRect(300, 100, 80, 40)
    // Obstáculo 3
    ctx.fillRect(100, 280, 50, 80)
    ctx.strokeRect(100, 280, 50, 80)
    // Obstáculo 4
    ctx.fillRect(320, 280, 70, 70)
    ctx.strokeRect(320, 280, 70, 70)

    // Calcular distancia al obstáculo más cercano (simulación simple)
    const obstacles = [
      { x: 50, y: 50, w: 60, h: 60 },
      { x: 300, y: 100, w: 80, h: 40 },
      { x: 100, y: 280, w: 50, h: 80 },
      { x: 320, y: 280, w: 70, h: 70 }
    ]

    // Dibujar robot
    ctx.save()
    ctx.translate(robotState.x, robotState.y)
    ctx.rotate((robotState.angle * Math.PI) / 180)

    // Cuerpo del robot (rectángulo redondeado)
    ctx.fillStyle = '#16213e'
    ctx.strokeStyle = '#00f5d4'
    ctx.lineWidth = 3
    roundRect(ctx, -30, -25, 60, 50, 8)
    ctx.fill()
    ctx.stroke()

    // Ruedas
    ctx.fillStyle = robotState.leftMotor > 0 ? '#00f5d4' : '#3a3a5a'
    ctx.fillRect(-35, -20, 8, 15)
    ctx.fillRect(-35, 5, 8, 15)
    
    ctx.fillStyle = robotState.rightMotor > 0 ? '#00f5d4' : '#3a3a5a'
    ctx.fillRect(27, -20, 8, 15)
    ctx.fillRect(27, 5, 8, 15)

    // Sensor ultrasónico (frente)
    ctx.fillStyle = '#9333ea'
    ctx.beginPath()
    ctx.arc(0, -25, 8, 0, Math.PI * 2)
    ctx.fill()
    
    // Ojos del sensor
    ctx.fillStyle = '#c084fc'
    ctx.beginPath()
    ctx.arc(-3, -25, 3, 0, Math.PI * 2)
    ctx.fill()
    ctx.beginPath()
    ctx.arc(3, -25, 3, 0, Math.PI * 2)
    ctx.fill()

    // LEDs en el robot
    const ledPositions = [
      { pin: 13, x: -15, y: -10 },
      { pin: 12, x: -5, y: -10 },
      { pin: 11, x: 5, y: -10 },
      { pin: 10, x: 15, y: -10 }
    ]
    
    ledPositions.forEach(led => {
      ctx.beginPath()
      ctx.arc(led.x, led.y, 4, 0, Math.PI * 2)
      if (robotState.leds[led.pin]) {
        ctx.fillStyle = led.pin === 13 ? '#ef4444' : 
                        led.pin === 12 ? '#22c55e' : 
                        led.pin === 11 ? '#3b82f6' : '#eab308'
        ctx.shadowColor = ctx.fillStyle
        ctx.shadowBlur = 10
      } else {
        ctx.fillStyle = '#3a3a5a'
        ctx.shadowBlur = 0
      }
      ctx.fill()
      ctx.shadowBlur = 0
    })

    // Servo (brazo)
    ctx.save()
    ctx.translate(0, 10)
    ctx.rotate(((robotState.servoAngle - 90) * Math.PI) / 180)
    ctx.fillStyle = '#f59e0b'
    ctx.fillRect(-3, 0, 6, 20)
    ctx.beginPath()
    ctx.arc(0, 20, 5, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()

    // Dirección (flecha)
    ctx.fillStyle = '#00f5d4'
    ctx.beginPath()
    ctx.moveTo(0, -35)
    ctx.lineTo(-8, -25)
    ctx.lineTo(8, -25)
    ctx.closePath()
    ctx.fill()

    ctx.restore()

    // Dibujar rayo del sensor ultrasónico
    if (robotState.ultrasonicDistance < 150) {
      ctx.save()
      ctx.translate(robotState.x, robotState.y)
      ctx.rotate((robotState.angle * Math.PI) / 180)
      
      const gradient = ctx.createLinearGradient(0, -30, 0, -30 - robotState.ultrasonicDistance)
      gradient.addColorStop(0, 'rgba(147, 51, 234, 0.8)')
      gradient.addColorStop(1, 'rgba(147, 51, 234, 0)')
      
      ctx.strokeStyle = gradient
      ctx.lineWidth = 20
      ctx.lineCap = 'round'
      ctx.beginPath()
      ctx.moveTo(0, -30)
      ctx.lineTo(0, -30 - Math.min(robotState.ultrasonicDistance, 100))
      ctx.stroke()
      
      ctx.restore()
    }

  }, [robotState, logoLoaded])

  // Función para dibujar rectángulo redondeado
  const roundRect = (ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) => {
    ctx.beginPath()
    ctx.moveTo(x + r, y)
    ctx.lineTo(x + w - r, y)
    ctx.quadraticCurveTo(x + w, y, x + w, y + r)
    ctx.lineTo(x + w, y + h - r)
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h)
    ctx.lineTo(x + r, y + h)
    ctx.quadraticCurveTo(x, y + h, x, y + h - r)
    ctx.lineTo(x, y + r)
    ctx.quadraticCurveTo(x, y, x + r, y)
    ctx.closePath()
  }

  // Animación
  useEffect(() => {
    draw()
  }, [draw])

  // Obstáculos del escenario (constante)
  const obstacles = useRef([
    { x: 50, y: 50, w: 60, h: 60 },
    { x: 300, y: 100, w: 80, h: 40 },
    { x: 100, y: 280, w: 50, h: 80 },
    { x: 320, y: 280, w: 70, h: 70 }
  ]).current

  // Función para detectar colisión con obstáculos
  const checkCollision = useCallback((x: number, y: number, robotRadius: number = 35): boolean => {
    // Verificar límites del canvas
    if (x < robotRadius || x > 400 - robotRadius || y < robotRadius || y > 400 - robotRadius) {
      return true
    }
    
    // Verificar colisión con cada obstáculo
    for (const obs of obstacles) {
      // Encontrar el punto más cercano del rectángulo al centro del robot
      const closestX = Math.max(obs.x, Math.min(x, obs.x + obs.w))
      const closestY = Math.max(obs.y, Math.min(y, obs.y + obs.h))
      
      // Calcular distancia al punto más cercano
      const distanceX = x - closestX
      const distanceY = y - closestY
      const distance = Math.sqrt(distanceX * distanceX + distanceY * distanceY)
      
      if (distance < robotRadius) {
        return true
      }
    }
    
    return false
  }, [obstacles])

  // Calcular distancia ultrasónica real
  const calculateUltrasonicDistance = useCallback((x: number, y: number, angle: number): number => {
    const radAngle = (angle * Math.PI) / 180
    const maxDistance = 150
    
    for (let dist = 0; dist < maxDistance; dist += 5) {
      const checkX = x + Math.sin(radAngle) * dist
      const checkY = y - Math.cos(radAngle) * dist
      
      // Verificar límites
      if (checkX < 0 || checkX > 400 || checkY < 0 || checkY > 400) {
        return dist
      }
      
      // Verificar obstáculos
      for (const obs of obstacles) {
        if (checkX >= obs.x && checkX <= obs.x + obs.w &&
            checkY >= obs.y && checkY <= obs.y + obs.h) {
          return dist
        }
      }
    }
    
    return maxDistance
  }, [obstacles])

  // Ejecutar comandos
  const executeCommand = useCallback((cmd: SimulatorCommand) => {
    setRobotState(prev => {
      const newState = { ...prev }
      
      switch (cmd.type) {
        case 'move_forward':
          newState.isMoving = true
          newState.leftMotor = cmd.params.speed || 150
          newState.rightMotor = cmd.params.speed || 150
          const radForward = (prev.angle * Math.PI) / 180
          const newXForward = prev.x + Math.sin(radForward) * 3
          const newYForward = prev.y - Math.cos(radForward) * 3
          
          // Solo mover si no hay colisión
          if (!checkCollision(newXForward, newYForward)) {
            newState.x = newXForward
            newState.y = newYForward
          } else {
            // Colisión detectada - activar sensor IR
            newState.irSensor = true
          }
          break
          
        case 'move_backward':
          newState.isMoving = true
          newState.leftMotor = cmd.params.speed || 150
          newState.rightMotor = cmd.params.speed || 150
          const radBackward = (prev.angle * Math.PI) / 180
          const newXBackward = prev.x - Math.sin(radBackward) * 3
          const newYBackward = prev.y + Math.cos(radBackward) * 3
          
          // Solo mover si no hay colisión
          if (!checkCollision(newXBackward, newYBackward)) {
            newState.x = newXBackward
            newState.y = newYBackward
          } else {
            newState.irSensor = true
          }
          break
          
        case 'turn_left':
          newState.angle -= 3
          newState.leftMotor = 0
          newState.rightMotor = 150
          break
          
        case 'turn_right':
          newState.angle += 3
          newState.leftMotor = 150
          newState.rightMotor = 0
          break
          
        case 'stop':
          newState.isMoving = false
          newState.leftMotor = 0
          newState.rightMotor = 0
          break
          
        case 'led_on':
          newState.leds[cmd.params.pin] = true
          break
          
        case 'led_off':
          newState.leds[cmd.params.pin] = false
          break
          
        case 'buzzer':
          newState.buzzerFreq = cmd.params.freq || 1000
          break
          
        case 'servo':
          newState.servoAngle = cmd.params.angle || 90
          break
          
        case 'motor':
          if (cmd.params.motor === 'A') {
            newState.leftMotor = cmd.params.speed
          } else {
            newState.rightMotor = cmd.params.speed
          }
          break
      }
      
      // Calcular distancia ultrasónica real basada en posición y ángulo
      newState.ultrasonicDistance = calculateUltrasonicDistance(newState.x, newState.y, newState.angle)
      
      // Resetear sensor IR si no hay colisión
      if (!checkCollision(newState.x, newState.y)) {
        newState.irSensor = false
      }
      
      return newState
    })
  }, [checkCollision, calculateUltrasonicDistance])

  // Demo de movimiento mejorado
  const runDemo = () => {
    if (isRunning) return
    setIsRunning(true)
    
    // Secuencia de demo con repeticiones para movimiento fluido
    const sequence = [
      // Encender LED rojo y avanzar
      { action: 'led_on', pin: 13, repeat: 1 },
      { action: 'move_forward', repeat: 30 },
      // Encender LED verde y girar derecha
      { action: 'led_on', pin: 12, repeat: 1 },
      { action: 'turn_right', repeat: 30 },
      // Encender LED azul y avanzar
      { action: 'led_on', pin: 11, repeat: 1 },
      { action: 'move_forward', repeat: 25 },
      // Encender LED amarillo y girar izquierda
      { action: 'led_on', pin: 10, repeat: 1 },
      { action: 'turn_left', repeat: 30 },
      // Mover servo
      { action: 'servo', angle: 45, repeat: 1 },
      { action: 'move_forward', repeat: 20 },
      { action: 'servo', angle: 135, repeat: 1 },
      // Parar
      { action: 'stop', repeat: 1 },
    ]
    
    let seqIndex = 0
    let repeatCount = 0
    
    const interval = setInterval(() => {
      if (seqIndex >= sequence.length) {
        clearInterval(interval)
        setIsRunning(false)
        // Apagar LEDs
        setRobotState(prev => ({
          ...prev,
          isMoving: false,
          leftMotor: 0,
          rightMotor: 0,
          buzzerFreq: 0,
          leds: { 13: false, 12: false, 11: false, 10: false }
        }))
        return
      }
      
      const current = sequence[seqIndex]
      
      switch (current.action) {
        case 'led_on':
          executeCommand({ type: 'led_on', params: { pin: current.pin } })
          break
        case 'move_forward':
          executeCommand({ type: 'move_forward', params: { speed: 150 } })
          break
        case 'move_backward':
          executeCommand({ type: 'move_backward', params: { speed: 150 } })
          break
        case 'turn_left':
          executeCommand({ type: 'turn_left', params: { angle: 15 } })
          break
        case 'turn_right':
          executeCommand({ type: 'turn_right', params: { angle: 15 } })
          break
        case 'servo':
          executeCommand({ type: 'servo', params: { angle: current.angle } })
          break
        case 'stop':
          executeCommand({ type: 'stop', params: {} })
          break
      }
      
      repeatCount++
      if (repeatCount >= current.repeat) {
        seqIndex++
        repeatCount = 0
      }
    }, 50)

    return () => clearInterval(interval)
  }

  const resetRobot = () => {
    setIsRunning(false)
    setRobotState({
      x: 200,
      y: 200,
      angle: -90,
      speed: 0,
      leftMotor: 0,
      rightMotor: 0,
      leds: { 13: false, 12: false, 11: false, 10: false },
      buzzerFreq: 0,
      ultrasonicDistance: 100,
      irSensor: false,
      servoAngle: 90,
      isMoving: false
    })
  }

  // Controles manuales
  const handleManualControl = (direction: string) => {
    switch (direction) {
      case 'up':
        executeCommand({ type: 'move_forward', params: { speed: 150 } })
        break
      case 'down':
        executeCommand({ type: 'move_backward', params: { speed: 150 } })
        break
      case 'left':
        executeCommand({ type: 'turn_left', params: { angle: 15 } })
        break
      case 'right':
        executeCommand({ type: 'turn_right', params: { angle: 15 } })
        break
      case 'stop':
        executeCommand({ type: 'stop', params: {} })
        break
    }
  }

  const toggleLed = (pin: number) => {
    if (robotState.leds[pin]) {
      executeCommand({ type: 'led_off', params: { pin } })
    } else {
      executeCommand({ type: 'led_on', params: { pin } })
    }
  }

  const btnFlecha = 'grid h-9 place-items-center rounded-md border border-slate-300 bg-white text-slate-700 transition-colors hover:bg-slate-100 active:bg-slate-200'
  const tituloPanel = 'mb-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400'
  const pct = (v: number) => `${Math.min(100, (Math.abs(v) / 255) * 100)}%`

  return (
    <div className="flex h-full flex-col overflow-hidden bg-white text-slate-900">
      {/* Barra de ejecución */}
      <div className="flex flex-shrink-0 flex-wrap items-center gap-1.5 border-b border-slate-200 px-2.5 py-1.5">
        <button onClick={runDemo} disabled={isRunning}
          className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-bold transition-colors ${isRunning ? 'bg-amber-500 text-white' : 'bg-green-600 text-white hover:bg-green-700'}`}>
          {isRunning ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5 fill-current" />}
          {isRunning ? 'Ejecutando…' : 'Demostración'}
        </button>
        <button onClick={resetRobot} className="flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 transition-colors hover:bg-slate-50">
          <RotateCcw className="h-3.5 w-3.5" /> Reiniciar
        </button>
        <span className="flex items-center gap-1.5 px-1 text-[11px] font-semibold text-slate-600">
          <span className={`h-2 w-2 rounded-full ${isRunning ? 'animate-pulse bg-green-500' : 'bg-slate-300'}`} />
          {isRunning ? 'En ejecución' : 'Detenido'}
        </span>
        <span className="ml-auto text-[11px] text-slate-500">Plano de práctica: usa el control manual. Los retos están en «Vista 3D».</span>
      </div>

      <div className="flex min-h-0 flex-1">
        {/* Plano */}
        <div className="grid min-w-0 flex-1 place-items-center overflow-auto bg-slate-100 p-3">
          <canvas ref={canvasRef} width={400} height={400} className="w-full rounded-lg border border-slate-300" style={{ maxWidth: '460px' }} />
        </div>

        {/* Telemetría y control manual */}
        <div className="w-[188px] flex-shrink-0 space-y-3 overflow-y-auto border-l border-slate-200 bg-white p-2.5">
          <div>
            <p className={tituloPanel}>Control manual</p>
            <div className="grid grid-cols-3 gap-1">
              <div />
              <button onMouseDown={() => handleManualControl('up')} onMouseUp={() => handleManualControl('stop')} onMouseLeave={() => handleManualControl('stop')} aria-label="Avanzar" className={btnFlecha}><ArrowUp className="h-4 w-4" /></button>
              <div />
              <button onMouseDown={() => handleManualControl('left')} onMouseUp={() => handleManualControl('stop')} onMouseLeave={() => handleManualControl('stop')} aria-label="Girar a la izquierda" className={btnFlecha}><ArrowLeft className="h-4 w-4" /></button>
              <button onClick={() => handleManualControl('stop')} aria-label="Detener" className="grid h-9 place-items-center rounded-md border border-red-200 bg-red-50 text-red-600 transition-colors hover:bg-red-100"><Square className="h-3.5 w-3.5 fill-current" /></button>
              <button onMouseDown={() => handleManualControl('right')} onMouseUp={() => handleManualControl('stop')} onMouseLeave={() => handleManualControl('stop')} aria-label="Girar a la derecha" className={btnFlecha}><ArrowRight className="h-4 w-4" /></button>
              <div />
              <button onMouseDown={() => handleManualControl('down')} onMouseUp={() => handleManualControl('stop')} onMouseLeave={() => handleManualControl('stop')} aria-label="Retroceder" className={btnFlecha}><ArrowDown className="h-4 w-4" /></button>
              <div />
            </div>
          </div>

          <div>
            <p className={tituloPanel}>Motores (PWM 0–255)</p>
            <div className="space-y-1.5">
              {([['Izq', robotState.leftMotor], ['Der', robotState.rightMotor]] as const).map(([nombre, v]) => (
                <div key={nombre} className="flex items-center gap-2 text-[11px]">
                  <span className="w-6 font-medium text-slate-500">{nombre}</span>
                  <div className="h-2 flex-1 overflow-hidden rounded-sm bg-slate-100"><div className={`h-full rounded-sm transition-all ${v < 0 ? 'bg-amber-500' : 'bg-blue-600'}`} style={{ width: pct(v) }} /></div>
                  <span className="w-8 text-right font-mono tabular-nums text-slate-700">{Math.round(v)}</span>
                </div>
              ))}
            </div>
          </div>

          <div>
            <p className={tituloPanel}>Sensores</p>
            <dl className="space-y-1 text-[11px]">
              <div className="flex items-center justify-between rounded-md border border-slate-200 px-2 py-1">
                <dt className="text-slate-600">Ultrasónico</dt>
                <dd className="font-mono font-semibold tabular-nums text-slate-900">{Math.round(robotState.ultrasonicDistance)} cm</dd>
              </div>
              <div className="flex items-center justify-between rounded-md border border-slate-200 px-2 py-1">
                <dt className="text-slate-600">Infrarrojo</dt>
                <dd className={`font-semibold ${robotState.irSensor ? 'text-red-600' : 'text-green-700'}`}>{robotState.irSensor ? 'Obstáculo' : 'Libre'}</dd>
              </div>
            </dl>
          </div>

          <div>
            <p className={tituloPanel}>LEDs (pin)</p>
            <div className="flex gap-1.5">
              {[13, 12, 11, 10].map(pin => {
                const color = pin === 13 ? '#ef4444' : pin === 12 ? '#22c55e' : pin === 11 ? '#3b82f6' : '#eab308'
                const encendido = robotState.leds[pin]
                return (
                  <button key={pin} onClick={() => toggleLed(pin)} aria-pressed={!!encendido} aria-label={`LED del pin ${pin}`}
                    className="grid h-8 w-8 place-items-center rounded-md border font-mono text-[10px] font-bold transition-all"
                    style={encendido ? { background: color, borderColor: color, color: '#fff', boxShadow: `0 0 10px ${color}99` } : { background: '#f8fafc', borderColor: '#cbd5e1', color: '#64748b' }}>
                    {pin}
                  </button>
                )
              })}
            </div>
          </div>

          <div>
            <p className={`${tituloPanel} flex items-center`}>Servo <span className="ml-auto font-mono text-[11px] normal-case tracking-normal text-slate-700">{robotState.servoAngle}°</span></p>
            <input
              type="range" min="0" max="180" value={robotState.servoAngle} aria-label="Ángulo del servo"
              onChange={(e) => executeCommand({ type: 'servo', params: { angle: parseInt(e.target.value) } })}
              className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-slate-200 accent-slate-900"
            />
          </div>
        </div>
      </div>
    </div>
  )
}

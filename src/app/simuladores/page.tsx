'use client'

import { useState } from 'react'
import dynamic from 'next/dynamic'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import { Copy, Check, Lightbulb, BookOpen, Loader2, ChevronDown } from 'lucide-react'

const LoadingSpinner = () => (
  <div className="flex items-center justify-center p-8">
    <Loader2 className="w-8 h-8 animate-spin text-chaski-primary" />
    <span className="ml-2 text-slate-400">Cargando simulador...</span>
  </div>
)

const SimulatorTabsDynamic = dynamic(() => import('@/components/SimulatorTabsDynamic'), {
  loading: () => <LoadingSpinner />,
  ssr: false
})





const pythonChapters = [
  {
    id: 'ch1',
    chapter: 1,
    title: 'Variables y Tipos de Datos',
    description: 'Las variables son como cajas donde guardamos datos. Pueden ser números, texto o valores verdadero/falso.',
    code: `# Variables en Python
# Una variable guarda información

nombre = "María"      # Texto (string)
edad = 12             # Número entero (int)
altura = 1.45         # Número decimal (float)
le_gusta_robotica = True  # Verdadero o Falso (boolean)

# Mostrar las variables
print("Hola, me llamo", nombre)
print("Tengo", edad, "años")
print("Mido", altura, "metros")`
  },
  {
    id: 'ch2',
    chapter: 2,
    title: 'Imprimir - Mostrar mensajes',
    description: 'print() muestra mensajes en la pantalla. Es como hablar con la computadora.',
    code: `# La función print() muestra texto en pantalla

print("¡Hola Mundo!")
print("Bienvenido a Python")

# Puedes imprimir números
print(10)
print(5 + 3)

# Puedes combinar texto y números
nombre = "Carlos"
print("Hola", nombre, "¿cómo estás?")`
  },
  {
    id: 'ch3',
    chapter: 3,
    title: 'Operaciones Matemáticas',
    description: 'Python puede hacer cálculos como una calculadora súper poderosa.',
    code: `# Operaciones básicas en Python

a = 10
b = 5

suma = a + b          # Suma: 15
resta = a - b         # Resta: 5
multiplicacion = a * b # Multiplicación: 50
division = a / b      # División: 2.0

print("Suma:", suma)
print("Resta:", resta)
print("Multiplicación:", multiplicacion)
print("División:", division)

# También puedes hacer esto directamente
print("10 + 20 =", 10 + 20)`
  },
  {
    id: 'ch4',
    chapter: 4,
    title: 'Pedir Datos al Usuario',
    description: 'input() permite que el usuario escriba algo y lo guardamos en una variable.',
    code: `# Pedir información al usuario

nombre = input("¿Cómo te llamas? ")
print("¡Hola", nombre + "!")

# Para números, convertimos el texto a número
edad_texto = input("¿Cuántos años tienes? ")
edad = int(edad_texto)  # Convertir a número

print("En 5 años tendrás", edad + 5, "años")`
  },
  {
    id: 'ch5',
    chapter: 5,
    title: 'Decisiones con if / elif / else',
    description: 'if permite que el programa tome decisiones según condiciones.',
    code: `# Tomar decisiones con if

edad = 12

if edad >= 18:
    print("Eres mayor de edad")
else:
    print("Eres menor de edad")

# Ejemplo con nota
nota = 85

if nota >= 90:
    print("¡Excelente! Tienes A")
elif nota >= 80:
    print("¡Muy bien! Tienes B")
elif nota >= 70:
    print("Bien, tienes C")
else:
    print("Necesitas estudiar más")`
  },
  {
    id: 'ch6',
    chapter: 6,
    title: 'Bucles - Repetir con for',
    description: 'for repite acciones varias veces. Muy útil para no escribir lo mismo muchas veces.',
    code: `# Repetir acciones con for

# Contar del 1 al 5
for numero in range(1, 6):
    print("Número:", numero)

print("---")

# Recorrer una lista
frutas = ["manzana", "banana", "naranja"]
for fruta in frutas:
    print("Me gusta la", fruta)

print("---")

# Tabla de multiplicar del 3
for i in range(1, 11):
    print("3 x", i, "=", 3 * i)`
  }
]

export default function SimuladoresPage() {
  const [copiedCode, setCopiedCode] = useState<string | null>(null)
  const [openChapter, setOpenChapter] = useState<string | null>(null)

  const copyCode = (code: string, id: string) => {
    navigator.clipboard.writeText(code)
    setCopiedCode(id)
    setTimeout(() => setCopiedCode(null), 2000)
  }

  const toggleChapter = (id: string) => {
    setOpenChapter(openChapter === id ? null : id)
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Header />

      <main className="flex-1 px-4 py-8">
        <div className="mx-auto max-w-6xl space-y-12">

          {/* Encabezado */}
          <div className="animate-fade-in">
            <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-chaski-primary">Laboratorio en línea</p>
            <h1 className="mt-1 text-4xl font-black tracking-tight text-slate-900 md:text-5xl">Simuladores</h1>
            <p className="mt-3 max-w-2xl text-lg text-slate-600">
              Programa, arma y prueba robots, circuitos e inteligencia artificial dentro de tu navegador, sin instalar nada. Elige un tema y abre un simulador.
            </p>
          </div>

          {/* Todos los simuladores */}
          <SimulatorTabsDynamic />

          {/* Libro de Python */}
          <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
            <div className="mb-5 flex flex-wrap items-center gap-4">
              <div className="grid h-14 w-14 place-items-center rounded-2xl bg-emerald-50 ring-1 ring-emerald-200">
                <BookOpen className="h-7 w-7 text-emerald-600" />
              </div>
              <div className="min-w-0 flex-1">
                <h2 className="text-2xl font-black tracking-tight text-slate-900">Libro de Python</h2>
                <p className="text-sm text-slate-600">{pythonChapters.length} capítulos desde cero. Copia el código y pruébalo en el simulador de Python (tema «Python», arriba).</p>
              </div>
            </div>

            <div className="space-y-2">
              {pythonChapters.map(ch => {
                const isOpen = openChapter === ch.id
                return (
                  <div key={ch.id} className={`overflow-hidden rounded-2xl border transition ${isOpen ? 'border-emerald-300 bg-emerald-50/40' : 'border-slate-200 bg-white hover:border-slate-300'}`}>
                    <button onClick={() => toggleChapter(ch.id)} aria-expanded={isOpen} className="flex w-full items-center gap-4 px-4 py-3.5 text-left">
                      <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl text-sm font-black ${isOpen ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-600'}`}>{ch.chapter}</span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-base font-extrabold text-slate-900">{ch.title}</span>
                        <span className="block truncate text-sm text-slate-500">{ch.description}</span>
                      </span>
                      <ChevronDown className={`h-5 w-5 shrink-0 text-slate-400 transition-transform ${isOpen ? 'rotate-180 text-emerald-600' : ''}`} />
                    </button>
                    {isOpen && (
                      <div className="animate-fade-in px-4 pb-4">
                        <div className="overflow-hidden rounded-xl bg-slate-900">
                          <div className="flex items-center justify-between border-b border-white/10 px-4 py-2">
                            <span className="font-mono text-xs text-slate-400">cap{ch.chapter}.py</span>
                            <button onClick={() => copyCode(ch.code, ch.id)} title="Copiar código" className="flex items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1.5 text-xs font-bold text-white hover:bg-white/20">
                              {copiedCode === ch.id ? <><Check className="h-3.5 w-3.5 text-emerald-400" /> Copiado</> : <><Copy className="h-3.5 w-3.5" /> Copiar</>}
                            </button>
                          </div>
                          <pre className="overflow-x-auto p-4 font-mono text-sm leading-relaxed text-slate-200"><code>{ch.code}</code></pre>
                        </div>
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          </section>

          {/* Consejo */}
          <div className="flex items-start gap-4 rounded-2xl border border-amber-200 bg-amber-50 p-5">
            <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-white ring-1 ring-amber-200">
              <Lightbulb className="h-5 w-5 text-amber-600" />
            </div>
            <p className="text-sm leading-relaxed text-slate-700">
              <strong className="text-slate-900">Si un simulador de otra página no carga</strong>, usa el botón «Abrir en su web» que aparece arriba al abrirlo. Los simuladores hechos por ChaskiBots funcionan completos aquí mismo.
            </p>
          </div>

        </div>
      </main>

      <Footer />
    </div>
  )
}

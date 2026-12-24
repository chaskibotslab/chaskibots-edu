'use client'

import { Fragment, useState, useEffect, useRef } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import dynamic from 'next/dynamic'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import {
  BookOpen, Code, Play, ChevronRight, ChevronLeft, Copy, Check,
  Lightbulb, Terminal, ArrowLeft, Loader2, RotateCcw, Zap,
  CheckCircle2, ChevronDown, Brain, Circle, Footprints
} from 'lucide-react'
import { useAuth } from '@/components/AuthProvider'

import { trazarPython } from '@/lib/pythonRunner'
import { pareceCodigoPython, revisarReto, type Revision } from '@/lib/pythonPasos'

const PasoAPaso = dynamic(() => import('@/components/PasoAPaso'), { ssr: false })
const AILab = dynamic(() => import('@/components/AILab'), { ssr: false })

interface Example {
  title: string
  code: string
  explanation: string
}

interface Challenge {
  title: string
  description: string
  starter_code: string
  expected_output: string
  hints: string[]
}

interface Lesson {
  id: string
  slug: string
  title: string
  description: string
  theory: string
  examples: Example[]
  challenges: Challenge[]
  difficulty: string
  estimated_minutes: number
  activity_type?: string | null
}

interface Module {
  id: string
  slug: string
  title: string
}

interface Course {
  id: string
  slug: string
  title: string
}

interface Salida { texto: string; error: string | null }

// Solo el curso de Python corre siempre aquí; en Linux y Hacking hay comandos de terminal.
const TERMINALES: Record<string, { sim: string; nombre: string }> = {
  linux: { sim: 'linux-terminal', nombre: 'Terminal de Linux' },
  hacking: { sim: 'hacking-terminal', nombre: 'Terminal de Hacking' },
  'hacking-etico': { sim: 'linux-terminal', nombre: 'Terminal de Linux' },
}

export default function LessonPage() {
  const params = useParams()
  const { courseSlug, moduleSlug, lessonSlug } = params as { courseSlug: string; moduleSlug: string; lessonSlug: string }
  const { user } = useAuth()
  
  const [lesson, setLesson] = useState<Lesson | null>(null)
  const [module, setModule] = useState<Module | null>(null)
  const [course, setCourse] = useState<Course | null>(null)
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState<'theory' | 'examples' | 'challenges'>('theory')
  
  // Code editor state
  const [code, setCode] = useState('')
  const [output, setOutput] = useState<Salida | null>(null)
  const [isRunning, setIsRunning] = useState(false)
  const [copied, setCopied] = useState<number | null>(null)
  const [activeChallenge, setActiveChallenge] = useState(0)
  const [showHints, setShowHints] = useState(false)
  const [challengeCode, setChallengeCode] = useState('')
  const [challengeOutput, setChallengeOutput] = useState<Salida | null>(null)
  const [revision, setRevision] = useState<Revision[] | null>(null)
  const [pasoAPaso, setPasoAPaso] = useState<{ codigo: string; titulo: string } | null>(null)
  const [lessonCompleted, setLessonCompleted] = useState(false)

  const textareaRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    fetch(`/api/academy?course=${courseSlug}&module=${moduleSlug}`)
      .then(r => r.json())
      .then(data => {
        setCourse(data.course)
        setModule(data.module)
        const foundLesson = data.lessons?.find((l: any) => l.slug === lessonSlug)
        if (foundLesson) {
          // Parse JSON fields if they're strings
          if (typeof foundLesson.examples === 'string') foundLesson.examples = JSON.parse(foundLesson.examples)
          if (typeof foundLesson.challenges === 'string') foundLesson.challenges = JSON.parse(foundLesson.challenges)
          setLesson(foundLesson)
          if (foundLesson.examples?.[0]) {
            setCode(foundLesson.examples[0].code)
          }
          if (foundLesson.challenges?.[0]) {
            setChallengeCode(foundLesson.challenges[0].starter_code)
          }
        }
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [courseSlug, moduleSlug, lessonSlug])

  // Progreso: refleja si esta lección ya fue marcada como completada por el usuario
  useEffect(() => {
    if (!user?.id) return
    fetch(`/api/academy/progress?userId=${user.id}&courseSlug=${courseSlug}`)
      .then(r => r.json())
      .then(data => {
        const done = (data.progress || []).some((p: any) => p.completed && p.lesson?.slug === lessonSlug)
        setLessonCompleted(done)
      })
      .catch(() => {})
  }, [user?.id, courseSlug, lessonSlug])

  const markComplete = () => {
    if (!lesson || !user?.id) return
    setLessonCompleted(true)
    fetch('/api/academy/progress', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        userId: user.id,
        lessonId: lesson.id,
        completed: true,
        score: 100,
        codeSubmitted: challengeCode || code || '',
      }),
    }).catch(() => {})
  }

  const correr = async (fuente: string): Promise<Salida> => {
    setIsRunning(true)
    try {
      const t = await trazarPython(fuente, false)
      return { texto: t.salida, error: t.error }
    } catch {
      return { texto: '', error: 'No se pudo cargar Python. Revisa tu conexión a internet e inténtalo otra vez.' }
    } finally {
      setIsRunning(false)
    }
  }

  const handleRun = async () => { setOutput(null); setOutput(await correr(code)) }

  const handleRunChallenge = async () => {
    setChallengeOutput(null)
    setRevision(null)
    const esperado = lesson?.challenges?.[activeChallenge]?.expected_output
    const r = await correr(challengeCode)
    setChallengeOutput(r)
    const lineas = esperado && !r.error ? revisarReto(esperado, r.texto) : []
    if (lineas.length) setRevision(lineas)
  }

  const loadExample = (idx: number) => {
    if (lesson?.examples?.[idx]) {
      setCode(lesson.examples[idx].code)
      setOutput(null)
    }
  }

  const copyCode = (text: string, idx: number) => {
    navigator.clipboard.writeText(text)
    setCopied(idx)
    setTimeout(() => setCopied(null), 2000)
  }

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-white">
        <Header />
        <div className="flex-1 flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-chaski-primary" />
        </div>
      </div>
    )
  }

  if (!lesson) {
    return (
      <div className="min-h-screen flex flex-col bg-white">
        <Header />
        <div className="flex-1 flex items-center justify-center flex-col gap-4">
          <p className="text-slate-500">Lección no encontrada</p>
          <Link href={`/academy/${courseSlug}`} className="text-chaski-primary hover:underline text-sm">
            ← Volver al curso
          </Link>
        </div>
      </div>
    )
  }

  // Render markdown-like theory (simple)
  const renderTheory = (text: string) => {
    return text.replace(/\r\n/g, '\n').split(/^```\w*[ \t]*$/m).map((parte, n) => n % 2
      ? <pre key={n} className="my-3 overflow-x-auto rounded-xl bg-[#1e1e2e] p-4 font-mono text-sm leading-6 text-[#cdd6f4]">{parte.replace(/^\n|\n$/g, '')}</pre>
      : <Fragment key={n}>{renderTexto(parte)}</Fragment>)
  }

  const renderTexto = (text: string) => {
    return text.split('\n').map((line, i) => {
      if (line.startsWith('# ')) return <h1 key={i} className="text-2xl font-black text-slate-900 mt-6 mb-3">{line.slice(2)}</h1>
      if (line.startsWith('## ')) return <h2 key={i} className="text-xl font-bold text-slate-800 mt-5 mb-2">{line.slice(3)}</h2>
      if (line.startsWith('### ')) return <h3 key={i} className="text-lg font-semibold text-slate-700 mt-4 mb-2">{line.slice(4)}</h3>
      if (line.startsWith('- ')) return <li key={i} className="text-slate-600 ml-4 mb-1 list-disc">{formatInline(line.slice(2))}</li>
      if (line.startsWith('|')) {
        const cells = line.split('|').filter(c => c.trim())
        if (cells.every(c => c.trim().match(/^-+$/))) return null
        return (
          <div key={i} className="flex gap-0 text-sm">
            {cells.map((cell, ci) => (
              <div key={ci} className="flex-1 px-3 py-1.5 border border-slate-200 bg-slate-50 text-slate-700">
                {formatInline(cell.trim())}
              </div>
            ))}
          </div>
        )
      }
      if (line.trim() === '') return <div key={i} className="h-2" />
      return <p key={i} className="text-slate-600 leading-relaxed mb-2">{formatInline(line)}</p>
    })
  }

  const formatInline = (text: string) => {
    // El texto de la lección puede traer <etiquetas> como ejemplo: se muestran, no se interpretan.
    text = text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    // Bold
    text = text.replace(/\*\*(.+?)\*\*/g, '<strong class="text-slate-900">$1</strong>')
    // Inline code
    text = text.replace(/`([^`]+)`/g, '<code class="px-1.5 py-0.5 bg-slate-100 text-chaski-primary rounded text-sm font-mono">$1</code>')
    return <span dangerouslySetInnerHTML={{ __html: text }} />
  }

  const courseGradient = courseSlug === 'python' ? 'from-chaski-primary to-chaski-secondary' : 'from-emerald-500 to-teal-600'

  // ═══ IA lessons: embed the AILab activity instead of the Python code editor ═══
  if (lesson.activity_type) {
    const challenge = lesson.challenges?.[0]
    return (
      <div className="min-h-screen flex flex-col bg-white">
        <Header />
        <main className="flex-1 py-4 px-4">
          <div className="max-w-5xl mx-auto animate-fade-in">
            <div className="flex items-center gap-2 text-sm text-slate-500 mb-4 flex-wrap">
              <Link href="/academy" className="hover:text-slate-700">Academy</Link>
              <ChevronRight className="w-3 h-3" />
              <Link href={`/academy/${courseSlug}`} className="hover:text-slate-700">{course?.title}</Link>
              <ChevronRight className="w-3 h-3" />
              <span className="text-slate-400">{module?.title}</span>
              <ChevronRight className="w-3 h-3" />
              <span className="text-slate-900 font-medium">{lesson.title}</span>
            </div>

            <div className="bg-gradient-to-r from-chaski-primary to-chaski-accent rounded-xl p-5 mb-4 shadow-sm text-white">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center flex-shrink-0">
                  <Brain className="w-5 h-5" />
                </div>
                <div>
                  <h1 className="text-xl font-bold">{lesson.title}</h1>
                  <p className="text-white/80 text-sm">{lesson.description}</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl border border-slate-200 p-6 mb-4 shadow-sm prose-slate max-w-none">
              {renderTheory(lesson.theory)}
            </div>

            {challenge && (
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-4">
                <h3 className="font-bold text-amber-900 text-sm flex items-center gap-2 mb-1">
                  <Zap className="w-4 h-4" /> {challenge.title}
                </h3>
                <p className="text-amber-800 text-sm">{challenge.description}</p>
              </div>
            )}

            <AILab initialMode={lesson.activity_type as any} hideTabs />
          </div>
        </main>
        <Footer />
      </div>
    )
  }

  const terminal = TERMINALES[courseSlug]
  /** Python se ejecuta en la página; los comandos se practican en su terminal. */
  const botones = (fuente: string, titulo: string, ejecutar: () => void) => terminal && !pareceCodigoPython(fuente) ? (
    <Link href={`/simuladores?sim=${terminal.sim}`} className="flex min-h-[2.5rem] items-center gap-1.5 rounded-lg bg-chaski-dark px-4 text-sm font-medium text-white">
      <Terminal className="h-4 w-4" /> Abrir {terminal.nombre}
    </Link>
  ) : (
    <>
      <button onClick={() => setPasoAPaso({ codigo: fuente, titulo })} disabled={isRunning || !fuente.trim()} className="flex min-h-[2.5rem] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 text-sm font-medium text-slate-700 transition-transform duration-150 hover:bg-slate-50 active:scale-[0.97] disabled:opacity-50">
        <Footprints className="h-4 w-4" /> Paso a paso
      </button>
      <button onClick={ejecutar} disabled={isRunning || !fuente.trim()} className="flex min-h-[2.5rem] items-center gap-1.5 rounded-lg bg-chaski-dark px-4 text-sm font-medium text-white transition-transform duration-150 active:scale-[0.97] disabled:opacity-50">
        {isRunning ? <Loader2 className="h-4 w-4 animate-spin" /> : <Play className="h-4 w-4" />} {isRunning ? 'Ejecutando' : 'Ejecutar'}
      </button>
    </>
  )

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Header />
      {pasoAPaso && <PasoAPaso codigo={pasoAPaso.codigo} titulo={pasoAPaso.titulo} onCerrar={() => setPasoAPaso(null)} />}
      <main className="flex-1 py-4 px-4">
        <div className="max-w-6xl mx-auto animate-fade-in">
          {/* Breadcrumb */}
          <div className="flex items-center gap-2 text-sm text-slate-500 mb-4 flex-wrap">
            <Link href="/academy" className="hover:text-slate-700">Academy</Link>
            <ChevronRight className="w-3 h-3" />
            <Link href={`/academy/${courseSlug}`} className="hover:text-slate-700">{course?.title}</Link>
            <ChevronRight className="w-3 h-3" />
            <span className="text-slate-400">{module?.title}</span>
            <ChevronRight className="w-3 h-3" />
            <span className="text-slate-900 font-medium">{lesson.title}</span>
          </div>

          {/* Lesson header */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 mb-4 shadow-sm">
            <div className="flex items-center justify-between flex-wrap gap-3">
              <div>
                <h1 className="text-xl font-bold text-slate-900">{lesson.title}</h1>
                <p className="text-sm text-slate-500 mt-0.5">{lesson.description}</p>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs px-2.5 py-1 rounded-full bg-slate-100 text-slate-600">
                  ⏱ {lesson.estimated_minutes} min
                </span>
                {user?.id && (
                  <button
                    onClick={markComplete}
                    disabled={lessonCompleted}
                    className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium transition-all active:scale-[0.98] disabled:cursor-default ${
                      lessonCompleted
                        ? 'bg-green-100 text-green-700'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {lessonCompleted ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Circle className="w-3.5 h-3.5" />}
                    {lessonCompleted ? 'Completada' : 'Marcar como completada'}
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Tabs */}
          <div className="flex gap-1 mb-4 bg-white rounded-xl border border-slate-200 p-1.5 shadow-sm">
            {[
              { key: 'theory', label: 'Teoría', icon: <BookOpen className="w-4 h-4" /> },
              { key: 'examples', label: 'Ejemplos', icon: <Code className="w-4 h-4" /> },
              { key: 'challenges', label: 'Desafíos', icon: <Zap className="w-4 h-4" /> },
            ].map(tab => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key as any)}
                className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg text-sm font-medium transition-all active:scale-[0.98] ${
                  activeTab === tab.key
                    ? 'bg-gradient-to-r ' + courseGradient + ' text-white shadow-sm'
                    : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                {tab.icon}
                {tab.label}
                {tab.key === 'challenges' && lesson.challenges?.length > 0 && (
                  <span className={`text-xs px-1.5 py-0.5 rounded-full ${activeTab === 'challenges' ? 'bg-white/20' : 'bg-slate-200'}`}>
                    {lesson.challenges.length}
                  </span>
                )}
              </button>
            ))}
          </div>

          {/* Theory tab */}
          {activeTab === 'theory' && (
            <div className="bg-white rounded-xl border border-slate-200 p-6 md:p-8 shadow-sm prose-slate max-w-none">
              {renderTheory(lesson.theory)}
            </div>
          )}

          {/* Examples tab */}
          {activeTab === 'examples' && (
            <div className="grid lg:grid-cols-2 gap-4">
              {/* Left: Examples list */}
              <div className="space-y-3">
                <h3 className="font-bold text-slate-900 text-sm px-1">Ejemplos ({lesson.examples?.length})</h3>
                {lesson.examples?.map((ex, idx) => (
                  <div
                    key={idx}
                    className={`bg-white rounded-xl border p-4 cursor-pointer transition-all hover:shadow-sm ${
                      code === ex.code ? 'border-chaski-primary/40 bg-chaski-primary/5' : 'border-slate-200'
                    }`}
                    onClick={() => loadExample(idx)}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-medium text-slate-900 text-sm">{ex.title}</h4>
                      <button
                        onClick={(e) => { e.stopPropagation(); copyCode(ex.code, idx) }}
                        className="p-1.5 hover:bg-slate-100 rounded-lg transition-all active:scale-[0.98]"
                      >
                        {copied === idx ? <Check className="w-3.5 h-3.5 text-green-500" /> : <Copy className="w-3.5 h-3.5 text-slate-400" />}
                      </button>
                    </div>
                    <p className="text-xs text-slate-500">{ex.explanation}</p>
                  </div>
                ))}
              </div>

              {/* Right: Code Editor */}
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 px-1">
                  <h3 className="font-bold text-slate-900 text-sm">Editor</h3>
                  <div className="flex gap-2">{botones(code, lesson.examples?.find(e => e.code === code)?.title ?? lesson.title, handleRun)}</div>
                </div>
                <div className="bg-[#1e1e2e] rounded-xl overflow-hidden border border-slate-700 shadow-lg">
                  <div className="flex items-center gap-1.5 px-4 py-2 bg-[#181825] border-b border-slate-700">
                    <div className="w-2.5 h-2.5 rounded-full bg-red-400" />
                    <div className="w-2.5 h-2.5 rounded-full bg-yellow-400" />
                    <div className="w-2.5 h-2.5 rounded-full bg-green-400" />
                    <span className="text-slate-500 text-xs ml-2 font-mono">main.py</span>
                  </div>
                  <textarea
                    ref={textareaRef}
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    className="w-full bg-transparent text-[#cdd6f4] font-mono text-sm p-4 outline-none resize-none leading-6"
                    rows={Math.max(8, code.split('\n').length + 1)}
                    spellCheck={false}
                  />
                </div>

                {/* Output */}
                {output && (
                  <div className="bg-[#1e1e2e] rounded-xl overflow-hidden border border-slate-700">
                    <div className="flex items-center gap-2 px-4 py-2 bg-[#181825] border-b border-slate-700">
                      <Terminal className="w-3.5 h-3.5 text-green-400" />
                      <span className="text-xs text-slate-400 font-mono">Salida</span>
                    </div>
                    <div className="p-4 font-mono text-sm max-h-48 overflow-y-auto">
                      <TextoSalida r={output} />
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Challenges tab */}
          {activeTab === 'challenges' && lesson.challenges && lesson.challenges.length > 0 && (
            <div className="space-y-4">
              {/* Challenge selector */}
              {lesson.challenges.length > 1 && (
                <div className="flex gap-2">
                  {lesson.challenges.map((_, idx) => (
                    <button
                      key={idx}
                      onClick={() => {
                        setActiveChallenge(idx)
                        setChallengeCode(lesson.challenges[idx].starter_code)
                        setChallengeOutput(null)
                        setRevision(null)
                        setShowHints(false)
                      }}
                      className={`px-4 py-2 rounded-lg text-sm font-medium transition-all active:scale-[0.98] ${
                        activeChallenge === idx
                          ? 'bg-gradient-to-r ' + courseGradient + ' text-white'
                          : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      Desafío {idx + 1}
                    </button>
                  ))}
                </div>
              )}

              <div className="grid lg:grid-cols-2 gap-4">
                {/* Challenge description */}
                <div className="space-y-3">
                  <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
                    <div className="flex items-center gap-2 mb-3">
                      <Zap className="w-5 h-5 text-amber-500" />
                      <h3 className="font-bold text-slate-900">{lesson.challenges[activeChallenge].title}</h3>
                    </div>
                    <p className="text-slate-600 text-sm leading-relaxed mb-4">
                      {lesson.challenges[activeChallenge].description}
                    </p>
                    
                    <div className={`bg-slate-50 rounded-lg p-3 border border-slate-200 ${lesson.challenges[activeChallenge].expected_output ? '' : 'hidden'}`}>
                      <p className="text-xs font-medium text-slate-500 mb-1">Salida esperada:</p>
                      <pre className="text-sm font-mono text-slate-700 whitespace-pre-wrap">
                        {lesson.challenges[activeChallenge].expected_output}
                      </pre>
                    </div>
                  </div>

                  {/* Hints */}
                  <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
                    <button
                      onClick={() => setShowHints(!showHints)}
                      className="flex items-center gap-2 text-sm font-medium text-amber-600 hover:text-amber-700 transition-all active:scale-[0.98]"
                    >
                      <Lightbulb className="w-4 h-4" />
                      {showHints ? 'Ocultar pistas' : 'Ver pistas'}
                      <ChevronDown className={`w-4 h-4 transition-transform ${showHints ? 'rotate-180' : ''}`} />
                    </button>
                    {showHints && (
                      <ul className="mt-3 space-y-2">
                        {lesson.challenges[activeChallenge].hints.map((hint, hi) => (
                          <li key={hi} className="flex items-start gap-2 text-sm text-slate-600">
                            <span className="text-amber-500 font-bold mt-0.5">💡</span>
                            {hint}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>

                {/* Challenge editor */}
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 px-1">
                    <h3 className="font-bold text-slate-900 text-sm">Tu solución</h3>
                    <div className="flex flex-wrap gap-2">
                      <button
                        onClick={() => { setChallengeCode(lesson.challenges[activeChallenge].starter_code); setChallengeOutput(null); setRevision(null) }}
                        className="flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg transition-all active:scale-[0.98]"
                      >
                        <RotateCcw className="w-3 h-3" /> Empezar de nuevo
                      </button>
                      {botones(challengeCode, lesson.challenges[activeChallenge].title, handleRunChallenge)}
                    </div>
                  </div>
                  <div className="bg-[#1e1e2e] rounded-xl overflow-hidden border border-slate-700 shadow-lg">
                    <div className="flex items-center gap-1.5 px-4 py-2 bg-[#181825] border-b border-slate-700">
                      <div className="w-2.5 h-2.5 rounded-full bg-red-400" />
                      <div className="w-2.5 h-2.5 rounded-full bg-yellow-400" />
                      <div className="w-2.5 h-2.5 rounded-full bg-green-400" />
                      <span className="text-slate-500 text-xs ml-2 font-mono">challenge.py</span>
                    </div>
                    <textarea
                      value={challengeCode}
                      onChange={(e) => setChallengeCode(e.target.value)}
                      className="w-full bg-transparent text-[#cdd6f4] font-mono text-sm p-4 outline-none resize-none leading-6"
                      rows={Math.max(8, challengeCode.split('\n').length + 1)}
                      spellCheck={false}
                    />
                  </div>

                  {revision && <Resultado revision={revision} onCompletar={user?.id && !lessonCompleted ? markComplete : undefined} />}
                  {challengeOutput && (
                    <div className="bg-[#1e1e2e] rounded-xl overflow-hidden border border-slate-700">
                      <div className="flex items-center gap-2 px-4 py-2 bg-[#181825] border-b border-slate-700">
                        <Terminal className="w-3.5 h-3.5 text-green-400" />
                        <span className="text-xs text-slate-400 font-mono">Resultado</span>
                      </div>
                      <div className="p-4 font-mono text-sm max-h-48 overflow-y-auto">
                        <TextoSalida r={challengeOutput} />
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Navigation */}
          <div className="flex items-center justify-between mt-8 pt-4 border-t border-slate-200">
            <Link
              href={`/academy/${courseSlug}`}
              className="flex items-center gap-2 text-sm text-slate-500 hover:text-slate-700 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Volver al curso
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  )
}

function TextoSalida({ r }: { r: Salida }) {
  return (
    <>
      {r.texto && <pre className="whitespace-pre-wrap text-green-300">{r.texto}</pre>}
      {r.error && <p className="mt-1 whitespace-pre-wrap text-red-300">{r.error}</p>}
      {!r.texto && !r.error && <p className="text-slate-400">El programa terminó sin mostrar nada. Usa print() para ver un resultado.</p>}
    </>
  )
}

/** Compara lo que imprimió el alumno con lo que pide el desafío, línea por línea. */
function Resultado({ revision, onCompletar }: { revision: Revision[]; onCompletar?: () => void }) {
  const bien = revision.every(r => r.ok)
  return (
    <div role="status" className={`rounded-xl border p-4 ${bien ? 'border-emerald-300 bg-emerald-50' : 'border-amber-300 bg-amber-50'}`}>
      <p className={`text-sm font-semibold ${bien ? 'text-emerald-900' : 'text-amber-900'}`}>
        {bien ? 'Desafío resuelto: tu salida coincide con la esperada.' : `Vas ${revision.filter(r => r.ok).length} de ${revision.length} líneas. Revisa las marcadas.`}
      </p>
      <ul className="mt-2 space-y-1 font-mono text-sm">
        {revision.slice(0, 16).map((r, i) => (
          <li key={i} className="reto-linea flex items-start gap-2" style={{ animationDelay: `${i * 45}ms` }}>
            {r.ok ? <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-label="Correcta" /> : <Circle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" aria-label="Falta" />}
            <span className={r.ok ? 'text-emerald-900' : 'text-amber-900'}>{r.linea}</span>
          </li>
        ))}
      </ul>
      {bien && onCompletar && <button onClick={onCompletar} className="mt-3 flex min-h-[2.5rem] items-center gap-1.5 rounded-lg bg-emerald-700 px-4 text-sm font-medium text-white transition-transform duration-150 active:scale-[0.97]"><CheckCircle2 className="h-4 w-4" /> Marcar la clase como completada</button>}
      <style>{`
        .reto-linea { animation: reto-linea .3s cubic-bezier(.22,1,.36,1) backwards; }
        @keyframes reto-linea { from { opacity: 0; transform: translateY(6px); } }
        @media (prefers-reduced-motion: reduce) { .reto-linea { animation: none; } }
      `}</style>
    </div>
  )
}

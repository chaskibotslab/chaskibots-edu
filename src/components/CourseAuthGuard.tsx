'use client'

import { useState, useEffect } from 'react'
import Image from 'next/image'
import { Loader2, Shield } from 'lucide-react'
import { useAuth } from './AuthProvider'

interface CourseAuthGuardProps {
  levelId: string
  levelName: string
  children: React.ReactNode
}

export default function CourseAuthGuard({ levelId, levelName, children }: CourseAuthGuardProps) {
  const { isAuthenticated, user } = useAuth()
  const [isAuthorized, setIsAuthorized] = useState(false)
  const [isCheckingAccess, setIsCheckingAccess] = useState(true)

  // Verificar si ya está autenticado para este curso
  useEffect(() => {
    // Niveles de la persona según el servidor (grupo, ficha y asignaciones).
    async function nivelAsignado(): Promise<boolean> {
      try {
        const res = await fetch('/api/me/scope')
        const data = await res.json()
        return Array.isArray(data?.scope?.levelIds) && data.scope.levelIds.includes(levelId)
      } catch {
        return false
      }
    }

    async function checkAccess() {
      setIsCheckingAccess(true)
      
      if (!isAuthenticated || !user) {
        setIsCheckingAccess(false)
        return
      }

      // Admin siempre tiene acceso a todos los cursos
      if (user.role === 'admin') {
        setIsAuthorized(true)
        setIsCheckingAccess(false)
        return
      }

      // Teacher: verificar acceso
      if (user.role === 'teacher') {
        // Primero verificar si el levelId del usuario coincide
        if (user.levelId === levelId) {
          setIsAuthorized(true)
          setIsCheckingAccess(false)
          return
        }
        
        // Buscar asignaciones por accessCode Y nombre (OR en API)
        try {
          let assignments: any[] = []
          const params = new URLSearchParams()
          if (user.accessCode) params.append('teacherId', user.accessCode)
          if (user.name) params.append('teacherName', user.name)
          
          const res = await fetch(`/api/teacher-courses?${params.toString()}`)
          const data = await res.json()
          if (data.assignments?.length > 0) assignments = data.assignments
          
          if (assignments.length > 0) {
            const hasAccess = assignments.some((a: any) => a.levelId === levelId)
            if (hasAccess) {
              setIsAuthorized(true)
              setIsCheckingAccess(false)
              return
            }
          }
        } catch (error) {
          console.error('Error checking teacher access:', error)
        }

        if (await nivelAsignado()) setIsAuthorized(true)
        setIsCheckingAccess(false)
        return
      }
      
      // Estudiante: verificar si su levelId coincide con el curso
      const userLevel = user.levelId || ''
      if (userLevel === levelId) {
        setIsAuthorized(true)
        setIsCheckingAccess(false)
        return
      }
      
      // Su grupo puede ser de un nivel distinto al de su ficha: se pregunta
      // al servidor qué niveles le corresponden de verdad.
      if (await nivelAsignado()) setIsAuthorized(true)

      setIsCheckingAccess(false)
    }
    
    checkAccess()
  }, [isAuthenticated, user, levelId])

  // Mostrar loading mientras se verifica acceso
  if (isCheckingAccess) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-chaski-light">
        <div className="text-center">
          <Loader2 className="w-10 h-10 text-slate-900 animate-spin mx-auto mb-4" />
          <p className="text-slate-900/80">Verificando acceso...</p>
        </div>
      </div>
    )
  }

  // Si ya está autorizado, mostrar el contenido
  if (isAuthorized) {
    return <>{children}</>
  }

  // Si no está logueado, redirigir al login
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-chaski-light px-4">
        <div className="bg-white rounded-3xl shadow-2xl p-8 max-w-md w-full text-center">
          <Image 
            src="/chaski.png" 
            alt="ChaskiBots Logo" 
            width={80} 
            height={80}
            className="mx-auto mb-6 rounded-2xl"
          />
          <h2 className="text-2xl font-bold text-chaski-dark mb-4">Acceso Requerido</h2>
          <p className="text-slate-600 mb-6">
            Debes iniciar sesión para acceder a este curso.
          </p>
          <a 
            href={`/login?redirect=/nivel/${levelId}`}
            className="btn-primary inline-block px-8 py-3"
          >
            Iniciar Sesión
          </a>
        </div>
      </div>
    )
  }

  // Sin acceso: solo entra quien tiene el nivel asignado en su cuenta
  return (
    <div className="min-h-screen flex items-center justify-center bg-chaski-light px-4">
      <div className="bg-white rounded-3xl shadow-2xl p-8 max-w-md w-full">
        <div className="text-center mb-8">
          <div className="w-20 h-20 bg-gradient-to-br from-chaski-accent to-chaski-secondary rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Shield className="w-10 h-10 text-white" />
          </div>
          <h2 className="text-2xl font-bold text-chaski-dark mb-2">
            Acceso al Curso
          </h2>
          <p className="text-slate-600">
            <span className="font-semibold text-chaski-primary">{levelName}</span>
          </p>
        </div>

        {/* Mensaje informativo */}
        <div className="bg-amber-50 border border-amber-200 text-amber-800 px-4 py-3 rounded-xl text-sm mb-6">
          <p className="font-medium mb-1">Tu cuenta está registrada para:</p>
          <p className="text-amber-700">{user?.levelId || 'Sin nivel asignado'}</p>
          <p className="mt-2 text-xs">Si necesitas acceso a este curso, pide a tu profesor o al administrador que te lo asigne.</p>
        </div>

        <a href="/dashboard" className="w-full btn-primary py-3 flex items-center justify-center gap-2">
          Volver a mi panel
        </a>
      </div>
    </div>
  )
}

import { redirect } from 'next/navigation'

// El catálogo suelto de cursos se unificó con los cursos de cada colegio.
export default function CursosPage() {
  redirect('/admin/academia')
}

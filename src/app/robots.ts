import type { MetadataRoute } from 'next'

// Lo que pueden recorrer los buscadores: las páginas públicas sí; el panel, la administración y la API no.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: '*', allow: '/', disallow: ['/api/', '/admin', '/dashboard', '/tareas'] }],
  }
}

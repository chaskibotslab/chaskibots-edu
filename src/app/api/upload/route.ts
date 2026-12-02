import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'
import { requireSession } from '@/lib/requireAdmin'

const DEFAULT_BUCKET = 'submissions'

// Buckets cuyo contenido es para mostrar públicamente en el sitio (no documentos
// privados de estudiantes), así que se crean con URL pública fija en vez de
// signed URL que expira.
const PUBLIC_BUCKETS = ['experiencias']

// Únicos buckets a los que la app sube archivos. Antes el nombre venía
// libre del formulario y el endpoint creaba cualquier bucket que le pidieran.
const ALLOWED_BUCKETS = ['submissions', 'experiencias', 'lesson-images']

async function ensureBucket(bucket: string) {
  try {
    const { data: buckets, error: listError } = await supabaseAdmin.storage.listBuckets()
    if (listError) throw listError
    if (buckets?.some(b => b.id === bucket)) return true
    const { error: createError } = await supabaseAdmin.storage.createBucket(bucket, { public: PUBLIC_BUCKETS.includes(bucket) })
    if (createError) throw createError
    console.log(`🪣 Bucket '${bucket}' creado`)
    return true
  } catch (err: any) {
    console.error(`❌ Error verificando/creando bucket '${bucket}':`, err.message)
    return false
  }
}

async function isPublicBucket(bucket: string): Promise<boolean> {
  try {
    const { data: buckets, error } = await supabaseAdmin.storage.listBuckets()
    if (error) throw error
    const b = buckets?.find(x => x.id === bucket)
    return b?.public ?? false
  } catch {
    return false
  }
}

export async function POST(request: NextRequest) {
  const auth = await requireSession(request)
  if (!auth.ok) return auth.response
  try {
    const formData = await request.formData()
    const file = formData.get('file') as File
    const bucket = (formData.get('bucket') as string) || DEFAULT_BUCKET

    if (!ALLOWED_BUCKETS.includes(bucket)) {
      return NextResponse.json({ error: 'Bucket no permitido' }, { status: 400 })
    }

    // Un estudiante solo sube sus entregas. Las imágenes de lecciones y de
    // experiencias quedan publicadas en el sitio: eso es de docentes y admin.
    const esPersonal = auth.session.role === 'admin' || auth.session.role === 'teacher'
    if (bucket !== DEFAULT_BUCKET && !esPersonal) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 403 })
    }

    if (!file) {
      return NextResponse.json({ error: 'No se proporcionó archivo' }, { status: 400 })
    }

    // Validar tipo de archivo - permitir imágenes, videos, PDFs, documentos
    const allowedTypes = [
      'image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/svg+xml',
      'video/mp4', 'video/webm', 'video/quicktime', 'video/x-msvideo',
      'application/pdf',
      'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/vnd.ms-excel', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'text/plain', 'text/csv'
    ]
    const isImage = file.type.startsWith('image/')
    const isVideo = file.type.startsWith('video/')
    // Un SVG puede llevar código dentro: solo lo sube el personal.
    if (file.type === 'image/svg+xml' && !esPersonal) {
      return NextResponse.json({ error: 'Tipo de archivo no permitido. Usa JPG, PNG o WebP.' }, { status: 400 })
    }
    if (!allowedTypes.includes(file.type) && !isImage) {
      return NextResponse.json({ error: 'Tipo de archivo no permitido. Usa imágenes, video, PDF, Word o Excel.' }, { status: 400 })
    }

    // Validar tamaño (10MB para imágenes/documentos, 100MB para video)
    const maxSize = isVideo ? 100 * 1024 * 1024 : 10 * 1024 * 1024
    if (file.size > maxSize) {
      const limitLabel = isVideo ? '100MB' : '10MB'
      return NextResponse.json({ error: `Archivo muy grande. Máximo ${limitLabel}.` }, { status: 400 })
    }

    const bucketReady = await ensureBucket(bucket)
    if (!bucketReady) {
      return NextResponse.json({ error: 'Bucket de almacenamiento no disponible' }, { status: 500 })
    }

    const arrayBuffer = await file.arrayBuffer()
    const buffer = Buffer.from(arrayBuffer)

    const timestamp = Date.now()
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_').slice(-120)
    const fileName = `${timestamp}-${safeName}`
    const filePath = `uploads/${fileName}`

    const { error: uploadError } = await supabaseAdmin.storage
      .from(bucket)
      .upload(filePath, buffer, { contentType: file.type, upsert: true })

    if (uploadError) throw uploadError

    let url: string
    if (await isPublicBucket(bucket)) {
      const { data } = supabaseAdmin.storage.from(bucket).getPublicUrl(filePath)
      url = data.publicUrl
    } else {
      const { data: signedData, error: signedError } = await supabaseAdmin.storage
        .from(bucket)
        .createSignedUrl(filePath, 60 * 60 * 24 * 365)
      if (signedError) throw signedError
      url = signedData.signedUrl
    }

    return NextResponse.json({
      success: true,
      fileId: filePath,
      fileName,
      url,
      thumbnailUrl: url,
    })
  } catch (error: any) {
    console.error('Upload error:', error)

    return NextResponse.json({
      error: error.message || 'Error al subir archivo',
      details: error.message,
      code: error.code,
    }, { status: 500 })
  }
}

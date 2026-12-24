/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    // Apaga el optimizador de imágenes del servidor (/_next/image responde 404).
    // Next.js 14 tiene fallos graves conocidos en ese servicio que solo se
    // corrigen en versiones mayores; mientras no se actualice, las imágenes
    // se sirven tal cual. Quitar esta línea al pasar a una versión corregida.
    unoptimized: true,
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**.supabase.co',
      },
      {
        protocol: 'https',
        hostname: 'i.ytimg.com',
      },
      {
        protocol: 'https',
        hostname: 'chaskibots.com',
      },
    ],
  },
  webpack: (config, { isServer }) => {
    // Some browser-only ML packages (@tensorflow-models/speech-commands) reference
    // Node built-ins in unused code paths; stub them out for the client bundle.
    if (!isServer) {
      config.resolve.fallback = { ...config.resolve.fallback, fs: false, path: false, crypto: false, module: false }
    }
    // @tensorflow-models/pose-detection statically references optional runtime
    // backends (MediaPipe, WebGPU) we never use (we only use the 'tfjs' runtime
    // with MoveNet) — alias them away so webpack doesn't try to resolve them.
    config.resolve.alias = {
      ...config.resolve.alias,
      '@mediapipe/pose': false,
      '@mediapipe/hands': false,
      '@tensorflow/tfjs-backend-webgpu': false,
    }
    return config
  },
  async headers() {
    return [
      // Los modelos de IA pesan varios megas y no cambian: se guardan en el navegador una semana.
      { source: '/modelos-ia/:path*', headers: [{ key: 'Cache-Control', value: 'public, max-age=604800' }] },
      {
        source: '/:path*',
        headers: [
          // Solo el propio sitio y chaskibots.com pueden mostrar la plataforma
          // dentro de un marco (antes: cualquier página, lo que permite engañar
          // a un usuario para que haga clic sin saberlo).
          { key: 'Content-Security-Policy', value: "frame-ancestors 'self' https://chaskibots.com https://*.chaskibots.com" },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains' },
          // Cámara, micrófono, USB/serie y Bluetooth: solo el propio sitio (IA, carga a placas, LEGO).
          { key: 'Permissions-Policy', value: 'camera=(self), microphone=(self), serial=(self), usb=(self), bluetooth=(self), geolocation=(), payment=()' },
        ],
      },
    ];
  },
}

module.exports = nextConfig

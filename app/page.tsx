import Link from 'next/link'

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-blue-50 to-purple-50">
      <main className="text-center px-4">
        <h1 className="text-6xl font-bold mb-4 bg-gradient-to-r from-blue-600 to-purple-600 text-transparent bg-clip-text">
          KeepITtogheter
        </h1>
        <p className="text-xl text-gray-600 mb-8 max-w-2xl">
          Tu tablero visual para organizar ideas, colaborar con tu equipo y mantener todo en un solo lugar
        </p>
        <div className="flex gap-4 justify-center">
          <Link
            href="/auth/login"
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
          >
            Iniciar sesión
          </Link>
          <Link
            href="/auth/register"
            className="px-6 py-3 bg-white text-blue-600 border-2 border-blue-600 rounded-lg hover:bg-blue-50 transition-colors font-medium"
          >
            Registrarse
          </Link>
        </div>
        
        <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
          <div className="p-6 bg-white rounded-lg shadow-sm">
            <div className="text-4xl mb-3">📝</div>
            <h3 className="text-lg font-semibold mb-2">Notas adhesivas</h3>
            <p className="text-gray-600 text-sm">
              Crea y organiza notas visuales con colores y etiquetas
            </p>
          </div>
          
          <div className="p-6 bg-white rounded-lg shadow-sm">
            <div className="text-4xl mb-3">🎨</div>
            <h3 className="text-lg font-semibold mb-2">Tableros infinitos</h3>
            <p className="text-gray-600 text-sm">
              Zoom, paneo y espacio ilimitado para tus ideas
            </p>
          </div>
          
          <div className="p-6 bg-white rounded-lg shadow-sm">
            <div className="text-4xl mb-3">👥</div>
            <h3 className="text-lg font-semibold mb-2">Colaboración</h3>
            <p className="text-gray-600 text-sm">
              Comparte tableros y trabaja con tu equipo
            </p>
          </div>
        </div>
      </main>
    </div>
  )
}

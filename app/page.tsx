import Link from 'next/link'

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center">
      <main className="text-center px-4">
        <h1 className="text-6xl font-bold mb-4 bg-gradient-to-r from-primary to-green-400 text-transparent bg-clip-text tracking-tight">
          KeepITtogheter
        </h1>
        <p className="text-xl text-foreground/70 mb-8 max-w-2xl font-medium">
          Tu tablero visual para organizar ideas, colaborar con tu equipo y mantener todo en un solo lugar
        </p>
        <div className="flex gap-4 justify-center">
          <Link
            href="/auth/login"
            className="px-8 py-3 bg-primary text-primary-foreground rounded-full hover:opacity-90 transition-all font-semibold shadow-lg shadow-primary/20 active:scale-95"
          >
            Iniciar sesión
          </Link>
          <Link
            href="/auth/register"
            className="px-8 py-3 bg-white/50 backdrop-blur-md text-primary border border-primary/20 rounded-full hover:bg-white/80 transition-all font-semibold active:scale-95"
          >
            Registrarse
          </Link>
        </div>
        
        <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
          <div className="p-8 glass-card rounded-3xl">
            <div className="text-4xl mb-4">📝</div>
            <h3 className="text-xl font-bold mb-2">Notas adhesivas</h3>
            <p className="text-foreground/60 text-sm font-medium">
              Crea y organiza notas visuales con colores y etiquetas con estilo Apple
            </p>
          </div>
          
          <div className="p-8 glass-card rounded-3xl">
            <div className="text-4xl mb-4">🎨</div>
            <h3 className="text-xl font-bold mb-2">Tableros infinitos</h3>
            <p className="text-foreground/60 text-sm font-medium">
              Zoom, paneo y espacio ilimitado para tus ideas con fluidez
            </p>
          </div>
          
          <div className="p-8 glass-card rounded-3xl">
            <div className="text-4xl mb-4">👥</div>
            <h3 className="text-xl font-bold mb-2">Colaboración</h3>
            <p className="text-foreground/60 text-sm font-medium">
              Comparte tableros y trabaja con tu equipo en tiempo real
            </p>
          </div>
        </div>
      </main>
    </div>
  )
}

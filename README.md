# KeepITtogheter

Aplicación web de tablero visual para pegar notas adhesivas y tomar notas colaborativas.

## 🚀 Características

- 📝 Notas adhesivas con colores personalizables
- 🎨 Tableros infinitos con zoom y paneo
- 🔒 Sistema de autenticación seguro
- 👥 Compartir tableros con permisos (Owner/Editor/Viewer)
- ⌨️ Atajos de teclado para productividad
- 💾 Guardado automático
- 📱 Responsive design

## 🛠️ Stack Tecnológico

- **Frontend**: Next.js 15 + React 19 + TypeScript
- **UI**: TailwindCSS
- **Estado**: Zustand
- **Backend**: Next.js API Routes
- **Base de datos**: PostgreSQL + Prisma ORM
- **Autenticación**: Cookies HTTP-only

## 📦 Instalación

1. Clonar el repositorio
2. Instalar dependencias:
```bash
npm install
```

3. Iniciar PostgreSQL con Docker:
```bash
docker-compose up -d
```

4. Configurar variables de entorno (copiar .env.example a .env)

5. Ejecutar migraciones de base de datos:
```bash
npm run db:push
```

6. Iniciar el servidor de desarrollo:
```bash
npm run dev
```

La aplicación estará disponible en http://localhost:3000

## ⌨️ Atajos de Teclado

- `N` - Nueva nota
- `Enter` - Editar nota seleccionada
- `Esc` - Salir de edición
- `Del` - Eliminar nota seleccionada
- `+` / `-` - Zoom in/out
- `0` - Reset zoom

## 🗄️ Scripts Disponibles

- `npm run dev` - Iniciar servidor de desarrollo
- `npm run build` - Construir para producción
- `npm run start` - Iniciar servidor de producción
- `npm run lint` - Ejecutar ESLint
- `npm run db:generate` - Generar cliente Prisma
- `npm run db:push` - Sincronizar esquema con BD
- `npm run db:migrate` - Crear migración
- `npm run db:studio` - Abrir Prisma Studio

## 📁 Estructura del Proyecto

```
├── app/
│   ├── api/              # API Routes
│   ├── auth/             # Páginas de autenticación
│   ├── boards/           # Páginas de tableros
│   ├── layout.tsx
│   ├── page.tsx
│   └── globals.css
├── components/
│   ├── note/             # Componentes de notas
│   ├── board/            # Componentes de tablero
│   ├── ui/               # Componentes UI reutilizables
│   └── auth/             # Componentes de autenticación
├── lib/
│   ├── prisma.ts         # Cliente Prisma
│   ├── auth.ts           # Utilidades de autenticación
│   ├── validations.ts    # Esquemas Zod
│   └── utils.ts          # Utilidades generales
├── store/
│   └── board-store.ts    # Estado global con Zustand
├── prisma/
│   └── schema.prisma     # Esquema de base de datos
└── public/               # Archivos estáticos
```

## 🔐 Seguridad

- Contraseñas hasheadas con bcrypt
- Sesiones con cookies HTTP-only
- Validación de entrada con Zod
- RBAC (Role-Based Access Control) en tableros
- CSRF protection
- Sanitización de contenido

## 📝 Licencia

MIT
# KeepITtogheter

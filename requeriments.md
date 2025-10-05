# Requeriments: KeepITtogheter

Documento de requerimientos para una app web tipo tablero (mural) para pegar notas y tomar notas.

## 1. Objetivo
Construir una aplicación web que permita crear tableros visuales con notas adhesivas (stickies) y notas de texto estructurado, enfocada en simplicidad, velocidad y colaboración básica. Debe ser usable desde escritorio y móviles, con posibilidad de trabajar de forma individual y compartir con otros con permisos.

## 2. Alcance
- MVP incluye: autenticación, creación de tableros, CRUD de notas, arrastrar/soltar, etiquetas/colores, búsqueda, filtros, atajos de teclado, compartir con permisos básicos (lector/editor), historial mínimo de cambios, y soporte básico offline (caché + reintentos).
- Fase siguiente: colaboración en tiempo real (presencia, cursor), plantillas, adjuntos, comentarios/hilos, versiones avanzadas, exportación e importación.

## 3. Roles de usuario
- Invitado: solo ver tableros públicos.
- Usuario autenticado: crear/editar sus tableros y notas.
- Miembro de tablero: permisos según rol asignado por el propietario (Viewer, Editor, Owner).

## 4. Funcionalidades core (MVP)
- Tableros
  - Crear/renombrar/eliminar tablero.
  - Configurar color/fondo del tablero.
  - Compartir por invitación (email o link con token) con roles: Viewer/Editor. Owner siempre puede revocar.
- Notas adhesivas (stickies)
  - Crear/editar/eliminar nota.
  - Arrastrar y soltar para mover y reordenar.
  - Redimensionar nota (ancho/alto mínimos, con autoajuste de texto).
  - Color de nota (paleta predefinida) y etiquetas múltiples.
  - Contenido de texto con formato básico (Markdown ligero: títulos, negrita, listas, links) y checklists.
  - Duplicar nota y bloquear nota (read-only) para evitar cambios accidentales.
- Notas largas (modo “nota”)
  - Editor enriquecido (Markdown/Tiptap) con autosave.
  - Permitir convertir una sticky a nota larga y viceversa conservando el contenido.
- Organización y vista
  - Zoom y paneo del tablero (canvas infinito).
  - Agrupar por etiqueta o color; ordenar por fecha, título, color.
  - Filtros por texto, etiqueta, autor, color; búsqueda global en tablero.
  - Alineación magnética y guías.
- Historial y deshacer
  - Undo/redo local por sesión.
  - Historial mínimo por nota (últimos 10 cambios) con timestamp y autor.
- Accesos y permisos
  - Compartir tablero por email/invitación; gestionar miembros y roles.
- Accesibilidad y usabilidad
  - Navegación por teclado; atajos para crear nota (N), buscar (Ctrl/Cmd+K), guardar (Ctrl/Cmd+S), deshacer (Ctrl/Cmd+Z), duplicar (D), borrar (Del), zoom (+/-), reset zoom (0).
- Offline básico (opcional en MVP si complica el alcance)
  - PWA con caché estático y cola de reintentos para operaciones CRUD cuando vuelva la conexión.

## 5. Funcionalidades futuras (no-MVP)
- Colaboración en tiempo real: presencia de usuarios, cursores, bloqueo optimista de notas, edición concurrente.
- Comentarios/hilos por nota y menciones @usuario.
- Adjuntos (imágenes, pdf) con miniaturas.
- Plantillas de tablero (brainstorming, kanban simple, 2x2, retrospectiva).
- Exportar (PNG/PDF/JSON) e importar (JSON)
- Versionado de tablero y restauración.

## 6. Requisitos no funcionales
- Rendimiento: LCP < 2.5s en 4G; 60 fps en drag&drop en equipos promedio.
- Compatibilidad: Chrome/Edge/Firefox/Safari últimas 2 versiones; iOS/Android móviles recientes.
- Accesibilidad: WCAG 2.1 AA (contraste, foco visible, labels, ARIA en drag&drop, soporte lector pantalla básico).
- Internacionalización: ES/EN desde el inicio (infra lista, contenidos al menos en ES).
- Escalabilidad: 10k usuarios, 100 usuarios concurrentes por tablero (en fase colaborativa).
- Observabilidad: logs estructurados, métricas básicas y tracing ligero en backend.

## 7. Seguridad y privacidad
- Autenticación: email+password y OAuth (Google). Hash de passwords con bcrypt/argon2. Política de contraseñas.
- Autorización: RBAC por tablero (Owner, Editor, Viewer). En backend se valida en cada petición.
- Sesiones: JWT de corta duración + refresh tokens revocables. Rotación de tokens. Almacenados en cookies httpOnly + SameSite=Lax; CSRF para mutaciones si no se usa SameSite=Strict.
- Transporte: HTTPS, HSTS.
- Protección OWASP: rate limiting, antifuerza bruta/login, validación/escapado de entrada/salida, sanitización HTML de notas, CSP estricta, SRI para recursos externos, CORS mínimo.
- Datos: PII mínima, derecho al olvido, retención y backups cifrados. Encriptar secretos en servidor. No registrar contenido de notas en logs.
- Auditoría básica: registrar acceso y cambios sensibles (compartir, borrar tablero, roles).

## 8. Arquitectura sugerida
- Opción A (recomendada, monorepo)
  - Frontend: React + Next.js (App Router). Estado: Zustand/Redux. UI: TailwindCSS + Headless UI. Drag&drop: dnd-kit. Editor: Tiptap (o Markdown + remark). 
  - Backend: Node.js + NestJS (REST + WebSocket). ORM: Prisma. DB: PostgreSQL. Cache: Redis (opcional). Almacenamiento de archivos: S3 compatible (MinIO en dev). 
  - Realtime (fase 2): Gateway WS en NestJS con rooms por tablero. CRDT para notas largas opcional.
- Opción B (alternativa, serverless)
  - Frontend Next.js + Auth con NextAuth; backend BaaS (Supabase: Postgres, Auth, Realtime, Storage). Reduce complejidad inicial.

## 9. Modelo de datos (base)
- User(id, email, name, avatarUrl, createdAt)
- Board(id, ownerId -> User, title, background, isPublic, createdAt, updatedAt)
- BoardMember(userId -> User, boardId -> Board, role: 'owner'|'editor'|'viewer', addedAt)
- Note(id, boardId -> Board, authorId -> User, type: 'sticky'|'doc', title, content (JSON/Markdown), x, y, width, height, color, isLocked, createdAt, updatedAt)
- Label(id, boardId -> Board, name, color)
- NoteLabel(noteId -> Note, labelId -> Label)
- Attachment(id, noteId -> Note, url, mime, size, createdAt)
- ActivityLog(id, boardId, userId, type, payload JSON, createdAt)

## 10. API (REST) propuesta
- Auth
  - POST /api/auth/register
  - POST /api/auth/login
  - POST /api/auth/refresh
  - POST /api/auth/logout
- Boards
  - GET /api/boards
  - POST /api/boards
  - GET /api/boards/:id
  - PATCH /api/boards/:id
  - DELETE /api/boards/:id
  - POST /api/boards/:id/share (añadir/quitar miembros, generar link)
- Notes
  - GET /api/boards/:id/notes
  - POST /api/boards/:id/notes
  - PATCH /api/notes/:noteId
  - DELETE /api/notes/:noteId
- Labels
  - GET/POST /api/boards/:id/labels
  - DELETE /api/labels/:labelId
- Search
  - GET /api/search?boardId=&q=

Errores en formato JSON con código, mensaje, detalles y campo.

## 11. Eventos tiempo real (fase 2)
- ws:board:{boardId}
  - note.created|updated|deleted
  - board.updated
  - presence.joined|left
  - cursor.moved

## 12. Estructura sugerida del repo (monorepo)
- apps/
  - web/ (Next.js)
    - app/ (rutas)
    - components/
    - hooks/
    - lib/
    - store/
    - styles/
    - public/
  - api/ (NestJS)
    - src/
      - main.ts
      - app.module.ts
      - modules/
        - auth/
        - boards/
        - notes/
        - labels/
        - members/
        - uploads/
      - common/ (guards, interceptors, dto, pipes)
    - prisma/
      - schema.prisma
- packages/
  - ui/ (componentes compartidos)
  - types/ (tipos compartidos: DTOs, zod)
  - config/ (eslint, tsconfig, tailwind)
- .github/workflows/
- docker/
- .env.example (sin secretos)

## 13. Calidad, pruebas y CI
- Lint y formato: ESLint, Prettier, Husky pre-commit.
- Tipado: TypeScript en todo el repo.
- Validación: Zod/DTOs para entradas/salidas.
- Pruebas: 
  - Unitarias (Jest) en backend y frontend.
  - E2E (Playwright) para flujos: login, crear tablero, CRUD de notas, compartir.
- CI: GitHub Actions con jobs de lint, build, test y docker build.

## 14. Deploy
- Dev: docker-compose con servicios (api, web, db, redis, minio).
- Prod: Docker images; Postgres gestionado; S3 compatible; Nginx como reverse proxy; HTTPS con Let’s Encrypt.
- Variables de entorno documentadas en .env.example.

## 15. Criterios de aceptación (MVP)
- Crear tablero: desde “Nuevo tablero”, aparece en listado; puede abrirse y renombrarse.
- Crear nota: atajo N o botón; se posiciona en el canvas; persiste tras recargar.
- Editar nota: doble clic o Enter; autosave en <500ms.
- Mover/redimensionar: fluido sin saltos; guarda nueva posición/tamaño.
- Etiquetas y color: aplicables y filtrables; filtro activo reduce el conjunto visible.
- Búsqueda: Ctrl/Cmd+K abre buscador; resultados en <150ms con 500 notas.
- Deshacer: Ctrl/Cmd+Z revierte última acción local.
- Compartir: invitar email con rol; usuario invitado accede y respeta permisos.
- Seguridad básica: no se puede leer/editar tablero sin permiso; reglas verificadas en API.

## 16. Atajos sugeridos
- N: nueva nota
- Enter: editar nota seleccionada
- Esc: salir de edición
- D: duplicar
- Del/Backspace: eliminar
- Ctrl/Cmd+K: buscar
- Ctrl/Cmd+S: guardar
- Ctrl/Cmd+Z / Ctrl/Cmd+Shift+Z: deshacer/rehacer
- + / - / 0: zoom in/out/reset

## 17. Definición de hecho (DoD)
- Lint y tests pasando; cobertura mínima 70% backend crítico.
- Accesibilidad básica validada; sin errores Lighthouse severos.
- Documentación de API y variables de entorno actualizada.
- Sin PII en logs; manejo de errores consistente.

## 18. Anexos
- Paleta de colores por defecto: amarillo, rosa, verde, azul, violeta, gris (contraste AA sobre blanco/negro).
- Tipografía recomendada: sistema (Inter/Sego UI/Roboto/SF) para rendimiento.


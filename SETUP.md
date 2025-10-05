# Guía de Configuración - KeepITtogheter

## Configuración Inicial

### 1. Verificar requisitos previos
```bash
node --version  # v18 o superior
npm --version   # v9 o superior
docker --version # Docker instalado
```

### 2. Instalar dependencias
Las dependencias ya están instaladas. Si necesitas reinstalar:
```bash
npm install
```

### 3. Iniciar PostgreSQL
```bash
sudo docker-compose up -d
```

### 4. Verificar que PostgreSQL esté listo
```bash
# Opción 1: Usar el script
./scripts/wait-for-db.sh

# Opción 2: Verificar manualmente
sudo docker exec keepittogheter-db pg_isready -U postgres

# Opción 3: Ver logs
sudo docker logs keepittogheter-db

# Opción 4: Ver contenedores activos
sudo docker ps
```

### 5. Configurar variables de entorno
El archivo `.env` ya está configurado con valores por defecto.
Si necesitas cambiar algo, edita `.env`:
```bash
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/keepittogheter?schema=public"
NEXTAUTH_SECRET="tu-secreto-aqui"
```

### 6. Crear la base de datos (Prisma)
```bash
# Sincronizar el esquema con la base de datos
npm run db:push

# O crear una migración (recomendado para producción)
npm run db:migrate
```

### 7. Iniciar el servidor de desarrollo
```bash
npm run dev
```

La aplicación estará disponible en: http://localhost:3000

## Comandos Útiles

### Base de datos
```bash
# Generar cliente Prisma después de cambiar schema.prisma
npm run db:generate

# Sincronizar esquema (desarrollo)
npm run db:push

# Crear migración (producción)
npm run db:migrate

# Abrir Prisma Studio (GUI para la BD)
npm run db:studio

# Ver logs de PostgreSQL
sudo docker logs -f keepittogheter-db

# Detener PostgreSQL
sudo docker-compose down

# Detener y eliminar datos
sudo docker-compose down -v
```

### Desarrollo
```bash
# Iniciar servidor de desarrollo
npm run dev

# Compilar para producción
npm run build

# Iniciar servidor de producción
npm run start

# Ejecutar linter
npm run lint
```

## Solución de Problemas

### PostgreSQL no inicia
```bash
# Ver logs
sudo docker logs keepittogheter-db

# Reiniciar contenedor
sudo docker restart keepittogheter-db

# Recrear contenedor
sudo docker-compose down
sudo docker-compose up -d
```

### Error de conexión a la base de datos
1. Verificar que PostgreSQL esté corriendo: `sudo docker ps`
2. Verificar variables de entorno en `.env`
3. Verificar que el puerto 5432 no esté en uso: `sudo lsof -i :5432`

### Error "Cannot find module '@prisma/client'"
```bash
npm run db:generate
```

### Puerto 3000 ya en uso
```bash
# Cambiar puerto
PORT=3001 npm run dev

# O encontrar y matar el proceso
lsof -ti:3000 | xargs kill -9
```

## Primeros Pasos

1. Abre http://localhost:3000
2. Haz clic en "Registrarse"
3. Crea una cuenta con tu email y contraseña
4. Crea tu primer tablero
5. Presiona `N` o haz clic en "Nueva nota" para crear notas
6. Arrastra las notas para moverlas
7. Doble clic en una nota para editarla
8. Usa los atajos de teclado (ver README.md)

## Atajos de Teclado

- `N` - Nueva nota
- `Enter` - Editar nota seleccionada
- `Esc` - Salir de edición
- `Del` - Eliminar nota seleccionada
- `+` / `-` - Zoom in/out
- `0` - Reset zoom

¡Listo para empezar a usar KeepITtogheter! 🚀

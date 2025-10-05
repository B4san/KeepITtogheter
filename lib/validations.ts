import { z } from 'zod'

export const registerSchema = z.object({
  name: z.string().min(2, 'El nombre debe tener al menos 2 caracteres'),
  email: z.string().email('Email inválido'),
  password: z.string().min(8, 'La contraseña debe tener al menos 8 caracteres'),
})

export const loginSchema = z.object({
  email: z.string().email('Email inválido'),
  password: z.string().min(1, 'La contraseña es requerida'),
})

export const boardSchema = z.object({
  title: z.string().min(1, 'El título es requerido').max(100),
  background: z.string().optional(),
  isPublic: z.boolean().optional(),
})

export const noteSchema = z.object({
  type: z.enum(['sticky', 'doc']).optional(),
  title: z.string().optional(),
  content: z.string().optional(),
  x: z.number().optional(),
  y: z.number().optional(),
  width: z.number().min(100).optional(),
  height: z.number().min(100).optional(),
  color: z.string().optional(),
  isLocked: z.boolean().optional(),
})

export const labelSchema = z.object({
  name: z.string().min(1, 'El nombre es requerido').max(50),
  color: z.string().optional(),
})

export const shareBoardSchema = z.object({
  email: z.string().email('Email inválido'),
  role: z.enum(['viewer', 'editor']),
})

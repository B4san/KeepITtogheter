export const NOTE_COLORS = [
  { name: 'Amarillo', value: '#FFF9C4', text: '#000000' },
  { name: 'Rosa', value: '#FCE4EC', text: '#000000' },
  { name: 'Verde', value: '#C8E6C9', text: '#000000' },
  { name: 'Azul', value: '#BBDEFB', text: '#000000' },
  { name: 'Violeta', value: '#E1BEE7', text: '#000000' },
  { name: 'Gris', value: '#F5F5F5', text: '#000000' },
] as const

export const BOARD_BACKGROUNDS = [
  { name: 'Blanco', value: '#FFFFFF' },
  { name: 'Gris claro', value: '#F5F5F5' },
  { name: 'Azul claro', value: '#E3F2FD' },
  { name: 'Verde claro', value: '#E8F5E9' },
  { name: 'Rosa claro', value: '#FCE4EC' },
] as const

export const ROLES = {
  OWNER: 'owner',
  EDITOR: 'editor',
  VIEWER: 'viewer',
} as const

export const NOTE_TYPES = {
  STICKY: 'sticky',
  DOC: 'doc',
} as const

export const DEFAULT_NOTE_SIZE = {
  width: 250,
  height: 250,
  minWidth: 150,
  minHeight: 150,
} as const

export const ZOOM_LIMITS = {
  min: 0.1,
  max: 3,
  step: 0.1,
} as const

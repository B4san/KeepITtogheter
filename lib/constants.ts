export const NOTE_COLORS = [
  { name: 'Menta', value: '#F1F8E9', text: '#2d5a3f' },
  { name: 'Sabio', value: '#DCEDC8', text: '#2d5a3f' },
  { name: 'Verde', value: '#C8E6C9', text: '#1b5e20' },
  { name: 'Esmeralda', value: '#A5D6A7', text: '#1b5e20' },
  { name: 'Bosque', value: '#E8F5E9', text: '#2e7d32' },
  { name: 'Minimal', value: '#ffffff', text: '#1c2b21' },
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

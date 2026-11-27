export const INPUT_PATTERN = /^T(\d+):\s*(.+)$/i;

export const INVALID_ANSWER_FORMAT = 'Formato errato. Usa T{n}: {parola chiave}'

export const EVENT_TYPES = {
  'PUZZLE': 'puzzle',
  'NARRATIVE': 'narrative'
} as const

export const STATUS_TYPES = {
  'success': 'success',
  'fail': 'fail',
  'locked': 'locked',
  'invalid': 'invalid',
  'error': 'error'
} as const

export const MEDIA_TYPES = {
  'image': 'image',
  'pdf': 'pdf',
  'audio': 'audio'
} as const

export const SENDER_TYPES = {
  'user': 'user',
  'contact': 'contact'
} as const

export const CALL_STATUS = {
  'idle': 'idle',
  'dialing': 'dialing',
  'accepted': 'accepted',
  'rejected': 'rejected',
  'notFound': 'not-found'
} as const

export const LOCAL_STORAGE_KEYS = {
  'hasBeenUnlocked': 'has_been_unlocked',
  'chatLocked': 'chat_locked',
  'save': 'project_detective_save_v3'
}

import { CALL_STATUS, MEDIA_TYPES, SENDER_TYPES, STATUS_TYPES } from "../composables/constants"

export type MediaType = typeof MEDIA_TYPES[keyof typeof MEDIA_TYPES]
// Message Types
export type Media = {
  type: MediaType
  src: string
  alt?: string
}

export type Document = {
  id: string
  type: MediaType
  src: string
  alt?: string
  initial: boolean
  triggerMessageId?: string
  contactId?: string
}

export type SenderTypes = typeof SENDER_TYPES[keyof typeof SENDER_TYPES]

export type Message = {
  id: string
  content: string
  sender: SenderTypes
  timestamp: number
  media?: Media[]
  isRead?: boolean
}

export type ContactHistory = Message[]

// Helper type used when scheduling/creating messages before timestamp is assigned
export type MessageData = Omit<Message, 'timestamp'>

// Phone Types
export type CallStatus = typeof CALL_STATUS[keyof typeof CALL_STATUS]

// Puzzle Types
export type PuzzleStatus = {
  failedAttempts: number
  lockedUntil: number | null
  preQuestionShown: boolean
}

// Notification Types
export type Toast = {
  id: number
  text: string
  contactId?: string
  createdAt: number
  ttl: number
}

// Contact Types
export interface Contact {
  id: string
  file: string
  name: string
  avatar: string
  description: string
  phoneNumber?: string
  visibleAtTurn: number
}

// Game State Types
export interface CallHistoryEntry {
  number: string
  timestamp: number
  contactName?: string
  outcome: Exclude<CallStatus, 'idle' | 'dialing'> | 'cancelled'
}

export interface GameState {
  version: 3
  completed: boolean
  unlockedDocumentIds: string[]
  pinnedDocumentIds: string[]
  currentGlobalTurn: number
  chatHistories: Record<string, ContactHistory>
  callHistory: CallHistoryEntry[]
  puzzleStatus: Record<string, PuzzleStatus>
  phoneUnlockedContacts: string[]
  totalHintsUsed: number
  usedHintsPerPuzzle: Record<string, number>
  deliveredStoryItems: Record<string, true>
  notifications: Record<string, boolean>
}

// Story Validation Types
export interface StoryResponse {
  messageId?: string
  nextTurn?: number
  text?: string | string[]
  mediaId?: string | string[]
  evidenceText?: string | string[]
  evidenceMediaId?: string | string[]
}

export interface StoryEvent {
  id?: string
  type?: string
  turnId?: number
  closesCase?: boolean
  triggerAfter?: string | null
  triggerContactId?: string
  preQuestion?: string
  maxAttempts?: number
  penaltySeconds?: number
  fallbacks?: string[]
  hints?: string[]
  triggerRandom?: boolean
  probability?: number
  notification?: {
    notificationContact?: string
    notificationMessage?: string
  }
  messages?: string[]
  mediaId?: string | string[]
  solution?: {
    keywords?: string[]
    response?: StoryResponse
  }
}

export interface StoryContact {
  id?: string
  initialMessage?: string
  timeline?: StoryEvent[]
}

export type ContactGameData = StoryContact & { id: string }

export interface NarrativeDelivery {
  eventId: string
  targetContactId: string
  messages: MessageData[]
  media: MessageData[]
  documentIds: string[]
  deliveryIds: string[]
}

export type ParsedAnswer = {
  turnId: number
  answer: string
}

export type SubmissionStatus = typeof STATUS_TYPES[keyof typeof STATUS_TYPES]
export type SubmissionFailureStatus = Exclude<
  SubmissionStatus,
  typeof STATUS_TYPES.success
>

export type SubmissionResult =
  | {
    status: SubmissionFailureStatus
    text: string
  }
  | {
    status: typeof STATUS_TYPES.success
    responseMessageId: string
    responseMessages: MessageData[]
    nextTurn: number
    closesCase: boolean
    documentIds: string[]
    notification?: {
      contactId: string
      message: string
    }
    triggeredNarratives: NarrativeDelivery[]
  }

export interface AnswerEvaluationContext {
  currentGlobalTurn: number
  puzzleStatus?: Pick<PuzzleStatus, 'failedAttempts' | 'lockedUntil'>
  now?: number
}

export type GameEngineResult = SubmissionResult & {
  failedAttempts?: number
  lockedUntil?: number | null
}

// Component Types
export interface FullscreenMediaModalProps {
  media: any
  imageElement: HTMLImageElement | null
  imageTransform: Record<string, any>
  zoomLevel: number
}

export interface FullscreenMediaModalEmits {
  (event: 'close'): void
  (event: 'zoom-in'): void
  (event: 'zoom-out'): void
  (event: 'reset-zoom'): void
  (event: 'start-drag', eventData: MouseEvent | TouchEvent): void
}

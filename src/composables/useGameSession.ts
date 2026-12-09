import registry from '../data/registry.json'
import { contactDataMap } from '../data/contactDataMap'
import { useDocuments } from './useDocuments'
import { useGameEngine } from './useGameEngine'
import { useNotification } from './useNotification'
import { useSaveManager } from './useSaveManager'
import type {
  ContactHistory,
  Message,
  NarrativeDelivery,
  StoryContact,
  SubmissionResult,
  SubmissionStatus
} from '../types'
import { SENDER_TYPES, STATUS_TYPES } from './constants'
import { createMsgHintId, createMsgInitialId, createMsgPrequestionId, createMsgStatusId, createNextMessageId } from '../utils/IdFactory'

let messageSequence = 0

const storyForContact = (contactId: string): StoryContact | null => {
  const contact = registry.find(item => item.id === contactId)
  if (!contact) return null
  return (contactDataMap[contact.file] as StoryContact | undefined) || null
}

export function useGameSession() {
  const save = useSaveManager()
  const engine = useGameEngine()
  const documents = useDocuments()
  const { show } = useNotification()

  const { state } = save

  const hasMessage = (contactId: string, messageId: string) =>
    save.getMessages(contactId).some(message => message.id === messageId)

  const ensureInitialMessage = (contactId: string) => {
    const contact = storyForContact(contactId)
    if (!contact?.initialMessage || hasMessage(contactId, createMsgInitialId(contactId))) return

    save.addMessage(contactId, {
      id: createMsgInitialId(contactId),
      content: contact.initialMessage,
      sender: SENDER_TYPES.contact,
      isRead: false
    })
  }

  const preQuestionKey = (contactId: string, turn: number) => `${contactId}_${turn}`

  const ensurePreQuestion = (contactId: string, turn: number) => {
    const puzzle = engine.getPuzzleForTurn(contactId, turn)
    if (!puzzle?.preQuestion) return

    const key = preQuestionKey(contactId, turn)
    const messageId = createMsgPrequestionId(key)
    if (save.isPreQuestionShown(key) || hasMessage(contactId, messageId)) {
      save.setPreQuestionShown(key, true)
      return
    }

    save.addMessage(contactId, {
      id: messageId,
      content: puzzle.preQuestion,
      sender: SENDER_TYPES.contact,
      isRead: false
    })
    save.setPreQuestionShown(key, true)
  }

  const commitNarrative = (delivery: NarrativeDelivery) => {
    ensureInitialMessage(delivery.targetContactId)

    let deliveryIndex = 0
    delivery.messages.forEach(message => {
      const deliveryId = delivery.deliveryIds[deliveryIndex++]
      if (save.isStoryItemDelivered(deliveryId)) return

      save.addMessage(delivery.targetContactId, { ...message, isRead: false })
      save.markStoryItemDelivered(deliveryId)
    })

    delivery.media.forEach(message => {
      const deliveryId = delivery.deliveryIds[deliveryIndex++]
      if (save.isStoryItemDelivered(deliveryId)) return

      save.addMessage(delivery.targetContactId, { ...message, isRead: false })
      save.markStoryItemDelivered(deliveryId)
    })

    if (delivery.documentIds.length > 0) {
      documents.unlockDocuments(delivery.documentIds)
    }
  }

  const deliverTurnStartContent = (turn: number) => {
    engine.getTurnInitialData(turn).forEach(commitNarrative)

    // Prequestions are part of the committed turn content. Initial messages
    // are ensured first so a contact opened later retains the story order.
    registry.forEach(contact => {
      if (!engine.getPuzzleForTurn(contact.id, turn)?.preQuestion) return
      ensureInitialMessage(contact.id)
      ensurePreQuestion(contact.id, turn)
    })
  }

  function initializeContact(contactId: string) {
    if (!storyForContact(contactId)) return

    ensureInitialMessage(contactId)
    engine.getTurnInitialData(state.currentGlobalTurn)
      .filter(delivery => delivery.targetContactId === contactId)
      .forEach(commitNarrative)
    ensurePreQuestion(contactId, state.currentGlobalTurn)
  }

  const addUserMessage = (contactId: string, content: string) => {
    save.addMessage(contactId, {
      id: createNextMessageId('msg_user', messageSequence++),
      content,
      sender: SENDER_TYPES.user
    })
  }

  const addFeedback = (contactId: string, text: string, status: SubmissionStatus) => {
    save.addMessage(contactId, {
      id: createNextMessageId(createMsgStatusId(status), messageSequence++),
      content: text,
      sender: SENDER_TYPES.contact
    })
  }

  function submitAnswer(contactId: string, input: string, message = input): SubmissionResult {
    if (state.completed) return { status: STATUS_TYPES.error, text: 'Caso chiuso' }

    const contact = registry.find(item => item.id === contactId)
    if (!contact || contact.visibleAtTurn > state.currentGlobalTurn ||
        (contact.phoneNumber && !state.phoneUnlockedContacts.includes(contactId))) {
      return { status: STATUS_TYPES.error, text: 'Contatto non disponibile' }
    }

    initializeContact(contactId)
    addUserMessage(contactId, message)

    const turn = state.currentGlobalTurn
    const key = preQuestionKey(contactId, turn)
    const evaluation = engine.evaluateAnswer(contactId, input, {
      currentGlobalTurn: turn,
      puzzleStatus: state.puzzleStatus[key]
    })

    if (evaluation.status !== STATUS_TYPES.success) {
      if (evaluation.status === STATUS_TYPES.fail || (
        evaluation.status === STATUS_TYPES.locked && evaluation.lockedUntil !== undefined
      )) {
        save.setPuzzleStatus(key, {
          failedAttempts: evaluation.failedAttempts ?? 0,
          lockedUntil: evaluation.lockedUntil ?? null
        })
      }

      addFeedback(contactId, evaluation.text, evaluation.status)
      if (evaluation.status === STATUS_TYPES.locked) show(evaluation.text)

      return { status: evaluation.status, text: evaluation.text }
    }

    save.setPuzzleStatus(key, { failedAttempts: 0, lockedUntil: null })
    save.advanceTurn(evaluation.nextTurn)

    evaluation.responseMessages.forEach(message => save.addMessage(contactId, message))
    documents.unlockDocuments(evaluation.documentIds)

    evaluation.triggeredNarratives.forEach(commitNarrative)
    if (evaluation.closesCase) state.completed = true
    else deliverTurnStartContent(evaluation.nextTurn)

    if (evaluation.notification) {
      save.setNotificationForContact(evaluation.notification.contactId)
      show(evaluation.notification.message, evaluation.notification.contactId)
    }

    return evaluation
  }

  function useHint(contactId: string, turn: number): Message | null {
    if (state.completed || turn !== state.currentGlobalTurn) return null

    const puzzle = engine.getPuzzleForTurn(contactId, turn)
    if (!puzzle?.hints?.length) return null

    const key = preQuestionKey(contactId, turn)
    const hintIndex = save.getUsedHintsForPuzzle(key)
    const content = puzzle.hints[hintIndex]
    if (!content) return null

    initializeContact(contactId)
    const message: Message = {
      id: createMsgHintId(key, hintIndex),
      content,
      sender: SENDER_TYPES.contact,
      timestamp: Date.now()
    }
    save.addMessage(contactId, message)
    save.recordHint(key)
    return message
  }

  function unlockContactByPhone(contactId: string) {
    save.unlockContactByPhone(contactId)
  }

  function markContactRead(contactId: string) {
    save.markMessagesAsRead(contactId)
  }

  function resetProgress() {
    save.resetState()
  }

  function resetProgressForDebug(level: number) {
    save.resetState(level)
  }

  const getMessages = (contactId: string): ContactHistory => save.getMessages(contactId)
  const getPuzzleStatus = (contactId: string, turn: number) =>
    state.puzzleStatus[preQuestionKey(contactId, turn)]
  const getUsedHintsForPuzzle = (contactId: string, turn: number) =>
    save.getUsedHintsForPuzzle(preQuestionKey(contactId, turn))

  return {
    state,
    getMessages,
    hasUnread: (contactId: string) => Boolean(state.notifications[contactId]) ||
      getMessages(contactId).some(message => message.isRead === false),
    initializeContact,
    submitAnswer,
    useHint,
    unlockContactByPhone,
    markContactRead,
    resetProgress,
    resetProgressForDebug,
    getPuzzleForTurn: engine.getPuzzleForTurn,
    getPuzzleStatus,
    getUsedHintsForPuzzle,
    getLockedUntil: save.getLockedUntil
  }
}

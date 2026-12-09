import { reactive, watch } from 'vue'
import type { ContactHistory, GameState, Message, MessageData, PuzzleStatus } from '../types'
import allDocuments from '../data/documents.json'
import { LOCAL_STORAGE_KEYS } from './constants'

const createDefaultState = (): GameState => ({
  version: 3,
  currentGlobalTurn: 1,
  completed: false,
  unlockedDocumentIds: allDocuments.filter(document => document.initial).map(document => document.id),
  pinnedDocumentIds: [],
  chatHistories: {},
  callHistory: [],
  puzzleStatus: {},
  phoneUnlockedContacts: [],
  totalHintsUsed: 0,
  usedHintsPerPuzzle: {},
  deliveredStoryItems: {},
  notifications: {}
})

const load = (): GameState => {

  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEYS.save)
    if (!raw) return createDefaultState()

    const loaded = JSON.parse(raw) as Partial<GameState>
    if (loaded.version !== 3) return createDefaultState()

    return {
      ...createDefaultState(),
      ...loaded,
      version: 3,
      pinnedDocumentIds: Array.isArray(loaded.pinnedDocumentIds) ? loaded.pinnedDocumentIds : [],
      chatHistories: loaded.chatHistories || {},
      callHistory: Array.isArray(loaded.callHistory) ? loaded.callHistory : [],
      puzzleStatus: loaded.puzzleStatus || {},
      phoneUnlockedContacts: loaded.phoneUnlockedContacts || [],
      totalHintsUsed: loaded.totalHintsUsed || 0,
      usedHintsPerPuzzle: loaded.usedHintsPerPuzzle || {},
      deliveredStoryItems: loaded.deliveredStoryItems || {},
      notifications: loaded.notifications || {}
    }
  } catch {
    return createDefaultState()
  }
}

const state = reactive(load())
const legacyRestart = (() => {
  try {
    return !localStorage.getItem(LOCAL_STORAGE_KEYS.save) &&
      ['project_detective_save_v1', 'save', 'investigation_unlocked_documents']
        .some(key => localStorage.getItem(key) !== null)
  } catch {
    return false
  }
})()

watch(state, value => {
  try {
    localStorage.setItem(LOCAL_STORAGE_KEYS.save, JSON.stringify(value))
  } catch {
    // Persistence is optional in non-browser/test environments.
  }
}, { deep: true, immediate: true })

const createPuzzleStatus = (): PuzzleStatus => ({
  failedAttempts: 0,
  lockedUntil: null,
  preQuestionShown: false
})

export function useSaveManager() {
  function addMessage(contactId: string, message: MessageData | Message) {
    if (!state.chatHistories[contactId]) state.chatHistories[contactId] = []

    const messageWithTimestamp = 'timestamp' in message
      ? message
      : { ...message, timestamp: Date.now() }

    state.chatHistories[contactId].push({
      ...messageWithTimestamp,
      isRead: message.sender === 'user' ? true : (message.isRead ?? true)
    })
  }

  function getMessages(contactId: string): ContactHistory {
    return state.chatHistories[contactId] || []
  }

  function getPuzzleStatus(key: string): PuzzleStatus {
    if (!state.puzzleStatus[key]) state.puzzleStatus[key] = createPuzzleStatus()
    return state.puzzleStatus[key]
  }

  function setPuzzleStatus(key: string, status: Partial<PuzzleStatus>) {
    Object.assign(getPuzzleStatus(key), status)
  }

  function getLockedUntil(key: string) {
    return getPuzzleStatus(key).lockedUntil
  }

  function isPreQuestionShown(key: string) {
    return getPuzzleStatus(key).preQuestionShown
  }

  function setPreQuestionShown(key: string, shown = true) {
    getPuzzleStatus(key).preQuestionShown = shown
  }

  function advanceTurn(nextTurn: number) {
    state.currentGlobalTurn = Math.max(state.currentGlobalTurn, nextTurn)
  }

  function markStoryItemDelivered(deliveryId: string) {
    state.deliveredStoryItems[deliveryId] = true
  }

  function isStoryItemDelivered(deliveryId: string) {
    return state.deliveredStoryItems[deliveryId] === true
  }

  function markMessagesAsRead(contactId: string) {
    getMessages(contactId).forEach(message => {
      if (message.sender === 'contact') message.isRead = true
    })
    state.notifications[contactId] = false
  }

  function setNotificationForContact(contactId: string) {
    state.notifications[contactId] = true
  }

  function unlockContactByPhone(contactId: string) {
    if (!state.phoneUnlockedContacts.includes(contactId)) {
      state.phoneUnlockedContacts.push(contactId)
    }
  }

  function getUsedHintsForPuzzle(puzzleKey: string) {
    return state.usedHintsPerPuzzle[puzzleKey] || 0
  }

  function recordHint(puzzleKey: string) {
    state.usedHintsPerPuzzle[puzzleKey] = getUsedHintsForPuzzle(puzzleKey) + 1
    state.totalHintsUsed++
  }

  function resetState(level = 1) {
    Object.assign(state, createDefaultState(), {
      currentGlobalTurn: Math.max(1, Math.floor(Number.isFinite(level) ? level : 1))
    })
  }

  return {
    state,
    legacyRestart,
    addMessage,
    getMessages,
    getPuzzleStatus,
    setPuzzleStatus,
    getLockedUntil,
    isPreQuestionShown,
    setPreQuestionShown,
    advanceTurn,
    markStoryItemDelivered,
    isStoryItemDelivered,
    markMessagesAsRead,
    setNotificationForContact,
    unlockContactByPhone,
    getUsedHintsForPuzzle,
    recordHint,
    resetState
  }
}

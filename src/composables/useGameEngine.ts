import type {
  AnswerEvaluationContext,
  GameEngineResult,
  NarrativeDelivery,
  StoryEvent
} from '../types'
import { createMsgTurnId } from '../utils/IdFactory'
import { INVALID_ANSWER_FORMAT, STATUS_TYPES } from './constants'
import { useGameEngineHelper } from './useGameEngineHelper'

const {
  penaltyResponses,
  getContactGameData,
  buildResponseMessages,
  getTurnDeliveries,
  parseAnswer,
  findPuzzleForContact,
  answerSolvesPuzzle
} = useGameEngineHelper()

export function useGameEngine() {
  const getPuzzleForTurn = (contactId: string, turn: number): StoryEvent | null => {
    const contactGameData = getContactGameData(contactId)
    return contactGameData ? findPuzzleForContact(contactGameData, turn) : null
  }

  // Get data that should be triggered at the start of a turn
  const getTurnInitialData = (turn: number): NarrativeDelivery[] => {
    const condition = (event: StoryEvent) => event.turnId === turn && event.triggerAfter === null
    return getTurnDeliveries(condition)
  }

  const getLockedPuzzleResult = (
    context: AnswerEvaluationContext,
    now: number
  ): GameEngineResult | null => {
    const puzzleStatus = context.puzzleStatus
    if (!puzzleStatus?.lockedUntil || now >= puzzleStatus.lockedUntil) {
      return null
    }

    return {
      status: STATUS_TYPES.locked,
      text: penaltyResponses[0],
      failedAttempts: puzzleStatus.failedAttempts,
      lockedUntil: puzzleStatus.lockedUntil
    }
  }

  const buildSuccessResult = (
    contactId: string,
    turnId: number,
    puzzleEvent: StoryEvent
  ): GameEngineResult => {
    const response = puzzleEvent.solution?.response || {}
    const responseMessageId = response.messageId || createMsgTurnId(turnId, STATUS_TYPES.success)
    const responseBatch = buildResponseMessages(responseMessageId, puzzleEvent)
    const notificationContact = puzzleEvent.notification?.notificationContact
    const notificationMessage = puzzleEvent.notification?.notificationMessage

    return {
      status: STATUS_TYPES.success,
      responseMessageId,
      responseMessages: responseBatch.messages,
      nextTurn: puzzleEvent.closesCase ? turnId : (response.nextTurn ?? turnId + 1),
      closesCase: puzzleEvent.closesCase === true,
      documentIds: responseBatch.documentIds,
      ...(notificationContact && notificationMessage
        ? { notification: { contactId: notificationContact, message: notificationMessage } }
        : {}),
      triggeredNarratives: getTurnDeliveries(event =>
        event.triggerAfter === responseMessageId && event.triggerContactId === contactId
      )
    }
  }

  const buildFailureResult = (
    puzzleEvent: StoryEvent,
    context: AnswerEvaluationContext,
    now: number
  ): GameEngineResult => {
    const failedAttempts = (context.puzzleStatus?.failedAttempts || 0) + 1
    const maxAttempts = puzzleEvent.maxAttempts || 3

    if (failedAttempts >= maxAttempts) {
      return {
        status: STATUS_TYPES.locked,
        text: penaltyResponses[0],
        failedAttempts: 0,
        lockedUntil: now + (puzzleEvent.penaltySeconds || 10) * 1000
      }
    }

    const fallback = puzzleEvent.fallbacks?.[failedAttempts - 1] || 'Wrong.'
    return { status: STATUS_TYPES.fail, text: fallback, failedAttempts, lockedUntil: null }
  }

  const evaluateAnswer = (
    contactId: string,
    input: string,
    context: AnswerEvaluationContext
  ): GameEngineResult => {
    const parsedAnswer = parseAnswer(input)
    if (!parsedAnswer) return { status: STATUS_TYPES.invalid, text: INVALID_ANSWER_FORMAT }

    const { turnId, answer } = parsedAnswer
    const now = context.now ?? Date.now()

    const lockedResult = getLockedPuzzleResult(context, now)
    if (lockedResult) return lockedResult

    if (turnId !== context.currentGlobalTurn) {
      return { status: STATUS_TYPES.error, text: 'Questo enigma non è disponibile nel turno corrente' }
    }

    const contact = getContactGameData(contactId)

    if (!contact) return { status: STATUS_TYPES.error, text: 'Contatto non trovato' }

    const puzzleForThisTurn = findPuzzleForContact(contact, turnId)

    if (!puzzleForThisTurn) return { status: STATUS_TYPES.error, text: 'Nessun puzzle per questo turno' }

    const answerIsCorrect = answerSolvesPuzzle(answer, puzzleForThisTurn)

    if (answerIsCorrect) {
      return buildSuccessResult(contactId, turnId, puzzleForThisTurn)
    } else {
      return buildFailureResult(puzzleForThisTurn, context, now)
    }
  }

  return {
    evaluateAnswer,
    getPuzzleForTurn,
    getTurnInitialData
  }
}

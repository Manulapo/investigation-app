import { describe, expect, it } from 'vitest'
import { useGameEngine } from '../src/composables/useGameEngine'

describe('pure game evaluation', () => {
  const engine = useGameEngine()

  it('rejects a puzzle submitted before the active global turn without mutating state', () => {
    const result = engine.evaluateAnswer('martha', 'T2: 1368', {
      currentGlobalTurn: 1
    })

    expect(result).toEqual({
      status: 'error',
      text: 'Questo enigma non è disponibile nel turno corrente'
    })
  })

  it('returns a complete deterministic response batch for a solved puzzle', () => {
    const result = engine.evaluateAnswer('robert', 'T1: Jerry Thompson', {
      currentGlobalTurn: 1
    })

    expect(result.status).toBe('success')
    if (result.status !== 'success') return

    expect(result.responseMessageId).toBe('msg_turn1_success')
    expect(result.nextTurn).toBe(2)
    expect(result.responseMessages.map(message => message.id)).toEqual([
      'msg_turn1_success',
      'msg_msg_turn1_success_text_1',
      'msg_msg_turn1_success_text_2',
      'msg_msg_turn1_success_text_3',
      'msg_msg_turn1_success_media_0',
      'msg_msg_turn1_success_media_1',
      'msg_msg_turn1_success_evidence_0'
    ])
    expect(result.documentIds).toEqual(['i3', 'd2'])
  })

  it('returns failure and cooldown results from supplied puzzle status', () => {
    const first = engine.evaluateAnswer('robert', 'T1: wrong', {
      currentGlobalTurn: 1,
      puzzleStatus: { failedAttempts: 0, lockedUntil: null },
      now: 1000
    })
    const locked = engine.evaluateAnswer('robert', 'T1: wrong', {
      currentGlobalTurn: 1,
      puzzleStatus: { failedAttempts: 2, lockedUntil: null },
      now: 1000
    })
    const cooldown = engine.evaluateAnswer('robert', 'T1: Jerry Thompson', {
      currentGlobalTurn: 1,
      puzzleStatus: { failedAttempts: 0, lockedUntil: 2000 },
      now: 1000
    })

    expect(first).toMatchObject({ status: 'fail', failedAttempts: 1, lockedUntil: null })
    expect(locked).toMatchObject({ status: 'locked', failedAttempts: 0, lockedUntil: 11000 })
    expect(cooldown.status).toBe('locked')
  })
})

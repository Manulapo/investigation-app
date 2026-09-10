import { beforeEach, describe, expect, it } from 'vitest'
import { useGameEngine } from '../src/composables/useGameEngine'
import { useSaveManager } from '../src/composables/useSaveManager'

describe('game progression', () => {
  const save = useSaveManager()
  const engine = useGameEngine()

  beforeEach(() => {
    save.setLevel(1)
    save.resetChatHistories()
  })

  it('rejects a puzzle submitted before the active global turn', () => {
    const result = engine.parseInput('martha', 'T2: 1368')

    expect(result.status).toBe('error')
    expect(save.state.currentGlobalTurn).toBe(1)
  })

  it('does not process a solved puzzle twice after the turn advances', () => {
    save.setPreQuestionShown('robert_1')

    const firstAttempt = engine.parseInput('robert', 'T1: Jerry Thompson')
    const replay = engine.parseInput('robert', 'T1: Jerry Thompson')

    expect(firstAttempt.status).toBe('success')
    expect(replay.status).toBe('error')
    expect(save.state.currentGlobalTurn).toBe(2)
  })

  it('never regresses the global turn when a stale next turn is requested', () => {
    save.setLevel(5)

    save.advanceTurn(4)

    expect(save.state.currentGlobalTurn).toBe(5)
  })

  it('normalizes debug level changes and clears progression state', () => {
    save.setLevel(8)
    save.addMessage('robert', {
      id: 'debug-message',
      content: 'temporary state',
      sender: 'contact',
      timestamp: Date.now()
    })
    save.incrementFailed('robert_8')
    save.useHint('robert_8')
    save.unlockContactByPhone('bank')
    save.setNarrativeShown('event_robert_1')

    save.resetProgressForDebug(2.9)

    expect(save.state.currentGlobalTurn).toBe(2)
    expect(save.getMessages('robert')).toEqual([])
    expect(save.state.puzzleStatus).toEqual({})
    expect(save.state.phoneUnlockedContacts).toEqual([])
    expect(save.state.totalHintsUsed).toBe(0)
    expect(save.state.usedHintsPerPuzzle).toEqual({})
    expect(save.isNarrativeShown('event_robert_1')).toBe(false)
  })
})

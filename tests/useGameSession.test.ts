import registry from '../src/data/registry.json'
import { contactDataMap } from '../src/data/contactDataMap'
import { usePhone } from '../src/composables/usePhone'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { useDocuments } from '../src/composables/useDocuments'
import { useGameSession } from '../src/composables/useGameSession'

describe('game session', () => {
  const session = useGameSession()
  const documents = useDocuments()

  beforeEach(() => {
    session.resetProgress()
  })

  it('initializes a contact idempotently', () => {
    session.initializeContact('robert')
    session.initializeContact('robert')

    const messages = session.getMessages('robert')
    expect(messages.map(message => message.id)).toEqual([
      'msg_initial_robert',
      'msg_prequestion_robert_1'
    ])
  })

  it('initializes a contact correctly when reached directly', () => {
    session.resetProgressForDebug(2)
    session.initializeContact('martha')
    session.initializeContact('martha')

    expect(session.getMessages('martha')).toHaveLength(2)
    expect(session.getMessages('martha')[1].id).toBe('msg_prequestion_martha_2')
  })

  it('advances the global turn exactly once and commits the full response batch', () => {
    session.initializeContact('robert')
    const result = session.submitAnswer('robert', 'T1: Jerry Thompson')

    expect(result.status).toBe('success')
    expect(session.state.currentGlobalTurn).toBe(2)
    expect(session.getMessages('robert').map(message => message.id)).toEqual([
      'msg_initial_robert',
      'msg_prequestion_robert_1',
      expect.stringMatching(/^msg_user_/),
      'msg_turn1_success',
      'msg_msg_turn1_success_text_1',
      'msg_msg_turn1_success_text_2',
      'msg_msg_turn1_success_text_3',
      'msg_msg_turn1_success_media_0',
      'msg_msg_turn1_success_media_1',
      'msg_msg_turn1_success_evidence_0'
    ])
    expect(documents.isDocumentUnlocked('i3')).toBe(true)
    expect(documents.isDocumentUnlocked('d2')).toBe(true)

    const replay = session.submitAnswer('robert', 'T1: Jerry Thompson')
    expect(replay.status).toBe('error')
    expect(session.state.currentGlobalTurn).toBe(2)
  })

  it('tracks failed attempts and cooldown state', () => {
    session.initializeContact('robert')

    expect(session.submitAnswer('robert', 'T1: wrong').status).toBe('fail')
    expect(session.state.puzzleStatus.robert_1.failedAttempts).toBe(1)
    expect(session.submitAnswer('robert', 'T1: wrong').status).toBe('fail')
    expect(session.submitAnswer('robert', 'T1: wrong').status).toBe('locked')
    expect(session.state.puzzleStatus.robert_1.lockedUntil).toBeGreaterThan(Date.now())
    expect(session.submitAnswer('robert', 'T1: Jerry Thompson').status).toBe('locked')
    expect(session.state.currentGlobalTurn).toBe(1)
  })

  it('increments hints and stops at the available hint count', () => {
    session.initializeContact('robert')

    expect(session.useHint('robert', 1)?.content).toContain('nome e cognome')
    expect(session.useHint('robert', 1)?.content).toContain('persona giusta')
    expect(session.useHint('robert', 1)?.content).toContain('fascicolo')
    expect(session.useHint('robert', 1)).toBeNull()
    expect(session.state.totalHintsUsed).toBe(3)
    expect(session.getUsedHintsForPuzzle('robert', 1)).toBe(3)
  })

  it('delivers cross-contact narratives and turn-start narratives once', () => {
    session.resetProgressForDebug(2)
    session.initializeContact('martha')
    session.submitAnswer('martha', 'T2: 1368')

    const robertMessages = session.getMessages('robert')
    expect(robertMessages.filter(message => message.content.includes('biglietto')).length).toBe(1)
    expect(session.state.deliveredStoryItems).toHaveProperty(
      'narrative_robert_event_robert_2_message_0',
      true
    )
    expect(session.state.notifications.robert).toBe(true)
    expect(documents.isDocumentUnlocked('i4')).toBe(false)
    session.markContactRead('robert')
    expect(session.state.notifications.robert).toBe(false)

    session.resetProgressForDebug(1)
    session.initializeContact('robert')
    session.submitAnswer('robert', 'T1: Jerry Thompson')

    expect(session.getMessages('beatrice').some(message => message.content.includes('Beatrice'))).toBe(true)
    expect(session.getMessages('edgar').some(message => message.content.includes('Edgar'))).toBe(true)
    expect(documents.isDocumentUnlocked('i4')).toBe(true)
    expect(documents.isDocumentUnlocked('i5')).toBe(true)
  })

  it('plays all 31 story turns through the final dialogue', async () => {
    const phone = usePhone()
    const calledContacts: string[] = []
    vi.useFakeTimers()
    try {
      for (let turn = 1; turn <= 31; turn++) {
        expect(session.state.currentGlobalTurn).toBe(turn)
        const contact = registry.find(item => session.getPuzzleForTurn(item.id, turn))
        if (!contact) throw new Error(`Missing puzzle for turn ${turn}`)
        const puzzle = contactDataMap[contact.file].timeline?.find(event =>
          event.type === 'puzzle' && event.turnId === turn
        )
        const answer = `T${turn}: ${puzzle?.solution?.keywords?.join(' ')}`

        if (contact.phoneNumber && !calledContacts.includes(contact.id)) {
          expect(session.submitAnswer(contact.id, answer).status).toBe('error')
          const call = phone.makeCall(contact.phoneNumber)
          await vi.advanceTimersByTimeAsync(4000)
          await call
          expect(phone.callStatus.value).toBe('accepted')
          calledContacts.push(contact.id)
        }

        const result = session.submitAnswer(contact.id, answer)
        expect(result.status, `Turn ${turn}`).toBe('success')
        if (result.status === 'success') {
          for (const id of result.documentIds) expect(documents.isDocumentUnlocked(id)).toBe(true)
        }
      }
    } finally {
      vi.useRealTimers()
    }

    expect(calledContacts.sort()).toEqual(['bank', 'edonispharma'])
    expect(session.state.phoneUnlockedContacts).toEqual(expect.arrayContaining(calledContacts))
    expect(documents.isDocumentUnlocked('i18')).toBe(true)
    expect(session.state.completed).toBe(true)
    expect(session.state.currentGlobalTurn).toBe(31)
    const ending = session.getMessages('rusty').slice()
    expect(ending.at(-1)?.content).toContain('Grazie, detective.')
    expect(session.submitAnswer('rusty', 'T31: clara zafferano').status).toBe('error')
    expect(session.getMessages('rusty')).toEqual(ending)
  })

  it('pins only unlocked evidence and clears pins on case reset', () => {
    documents.togglePin('i3')
    expect(documents.pinnedDocumentIds.value).toEqual([])

    documents.togglePin('i_i1')
    expect(documents.pinnedDocumentIds.value).toEqual(['i_i1'])
    documents.togglePin('i_i1')
    expect(documents.pinnedDocumentIds.value).toEqual([])

    documents.togglePin('i_i1')
    session.resetProgress()
    expect(documents.pinnedDocumentIds.value).toEqual([])
  })

  it('unlocks phone contacts and resets all progression state', () => {
    session.unlockContactByPhone('bank')
    expect(session.state.phoneUnlockedContacts).toEqual(['bank'])
    session.initializeContact('robert')
    session.useHint('robert', 1)
    session.submitAnswer('robert', 'T1: Jerry Thompson')
    session.resetProgress()

    expect(session.state.version).toBe(3)
    expect(session.state.currentGlobalTurn).toBe(1)
    expect(session.state.chatHistories).toEqual({})
    expect(session.state.puzzleStatus).toEqual({})
    expect(session.state.phoneUnlockedContacts).toEqual([])
    expect(session.state.totalHintsUsed).toBe(0)
    expect(session.state.usedHintsPerPuzzle).toEqual({})
    expect(session.state.deliveredStoryItems).toEqual({})
    expect(session.state.notifications).toEqual({})
    expect(documents.visibleDocs.value.every(document => document.initial)).toBe(true)
  })
})

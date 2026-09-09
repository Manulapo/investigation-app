import { ref } from 'vue'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { useMessageQueue } from '../src/composables/useMessageQueue'

describe('delayed message callbacks', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it('keeps the contact and turn captured when the response was queued', () => {
    vi.useFakeTimers()
    const contactId = ref('robert')
    const currentTurn = ref(2)
    const addMessage = vi.fn()
    const setPreQuestionShown = vi.fn()
    const show = vi.fn()

    const queue = useMessageQueue({
      contactId,
      currentTurn,
      addMessage,
      addDelayedMessage: vi.fn(),
      unlockDocuments: vi.fn(),
      findMediaArray: vi.fn(() => []),
      show,
      getPuzzleForTurn: vi.fn((id: string, turn: number) =>
        id === 'robert' && turn === 2 ? { preQuestion: 'Question for Robert' } : null
      ),
      isPreQuestionShown: vi.fn(() => false),
      setPreQuestionShown
    })

    queue.handleSuccessActions({
      notificationContact: 'lab',
      notificationMessage: 'Laboratory notification'
    }, 0)

    contactId.value = 'lab'
    currentTurn.value = 5
    vi.advanceTimersByTime(4000)

    expect(addMessage).toHaveBeenCalledWith('robert', expect.objectContaining({
      content: 'Question for Robert'
    }))
    expect(setPreQuestionShown).toHaveBeenCalledWith('robert_2', true)
    expect(show).toHaveBeenCalledWith('Laboratory notification', 'lab')
  })
})

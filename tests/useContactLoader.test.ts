import { computed, ref } from 'vue'
import { describe, expect, it, vi } from 'vitest'
import { useContactLoader } from '../src/composables/useContactLoader'

describe('contact narrative triggers', () => {
  it('only follows a trigger from the declared source contact', () => {
    const contactId = ref('lab')
    const targetContact = {
      id: 'lab',
      timeline: [{
        id: 'event_lab_test',
        type: 'narrative',
        triggerAfter: 'msg_turn2_success',
        triggerContactId: 'martha',
        messages: ['Martha has supplied the evidence.'],
        mediaId: []
      }]
    }

    const loader = useContactLoader({
      contactId: computed(() => contactId.value),
      contact: computed(() => targetContact),
      messages: computed(() => []),
      state: {
        chatHistories: {
          slick: [{ id: 'msg_turn2_success' }],
          martha: []
        }
      }
    } as any)

    expect(loader.checkTriggeredNarratives(targetContact).events).toEqual([])

    const stateWithSourceMessage = {
      ...targetContact,
      timeline: targetContact.timeline
    }
    const loaderWithSourceMessage = useContactLoader({
      contactId: computed(() => contactId.value),
      contact: computed(() => stateWithSourceMessage),
      messages: computed(() => []),
      state: {
        chatHistories: {
          martha: [{ id: 'msg_turn2_success' }]
        }
      }
    } as any)

    expect(loaderWithSourceMessage.checkTriggeredNarratives(stateWithSourceMessage).events).toHaveLength(1)
  })

  it('scopes turn-start delivery IDs to the target contact and event', () => {
    const createLoader = (id: string, eventId: string) => {
      const shown: string[] = []
      const loader = useContactLoader({
        contactId: computed(() => id),
        contact: computed(() => ({ id, file: id })),
        messages: computed(() => [{ id: `msg_initial_${id}` }]),
        state: { chatHistories: {} },
        addMessage: vi.fn(),
        addDelayedMessage: vi.fn(),
        unlockDocuments: vi.fn(),
        findMediaArray: vi.fn(() => []),
        getNarrativeMessagesForTurnStart: vi.fn(),
        getPuzzleForTurn: vi.fn(() => null),
        isNarrativeShown: (key: string) => shown.includes(key),
        setNarrativeShown: (key: string) => shown.push(key),
        isPreQuestionShown: vi.fn(() => false),
        setPreQuestionShown: vi.fn(),
        getCurrentTurnForContact: vi.fn(() => 2),
        isTyping: ref(false)
      } as any)

      loader.scheduleNarratives({
        id,
        timeline: [{
          id: eventId,
          type: 'narrative',
          turnId: 2,
          triggerAfter: null,
          messages: ['turn start']
        }]
      }, 2, { includeTriggered: false })

      return shown
    }

    const beatriceIds = createLoader('beatrice', 'event_beatrice_1')
    const edgarIds = createLoader('edgar', 'event_edgar_1')

    expect(beatriceIds[0]).toContain('narrative_beatrice_event_beatrice_1')
    expect(edgarIds[0]).toContain('narrative_edgar_event_edgar_1')
    expect(beatriceIds[0]).not.toBe(edgarIds[0])
  })

  it('keeps triggered messages and media owned by their event', () => {
    const contactId = ref('lab')
    const targetContact = {
      id: 'lab',
      timeline: [
        {
          id: 'event_lab_from_martha',
          type: 'narrative',
          triggerAfter: 'msg_turn2_success',
          triggerContactId: 'martha',
          messages: ['Martha message'],
          mediaId: ['martha_media']
        },
        {
          id: 'event_lab_from_robert',
          type: 'narrative',
          triggerAfter: 'msg_turn3_success',
          triggerContactId: 'robert',
          messages: ['Robert message'],
          mediaId: ['robert_media']
        }
      ]
    }

    const loader = useContactLoader({
      contactId: computed(() => contactId.value),
      contact: computed(() => targetContact),
      messages: computed(() => [{ id: 'existing' }]),
      state: {
        chatHistories: {
          martha: [{ id: 'msg_turn2_success' }],
          robert: [{ id: 'msg_turn3_success' }]
        }
      }
    } as any)

    const events = loader.checkTriggeredNarratives(targetContact).events

    expect(events).toHaveLength(2)
    expect(events[0].messages[0].eventId).toBe('event_lab_from_martha')
    expect(events[0].media[0].eventId).toBe('event_lab_from_martha')
    expect(events[1].messages[0].eventId).toBe('event_lab_from_robert')
    expect(events[1].media[0].eventId).toBe('event_lab_from_robert')
    expect(events[0].media[0].deliveryId).not.toBe(events[1].media[0].deliveryId)
  })
})

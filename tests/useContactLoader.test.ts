import { computed, ref } from 'vue'
import { describe, expect, it } from 'vitest'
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
})

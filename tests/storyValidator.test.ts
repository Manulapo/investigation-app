import { describe, expect, it } from 'vitest'
import { contactDataMap } from '../src/data/contactDataMap'
import { validateStoryData } from '../src/utils/storyValidator'

describe('story content graph', () => {
  it('has complete, source-scoped narrative links', () => {
    expect(validateStoryData(contactDataMap)).toEqual([])
  })

  it('reports an unscoped or missing narrative source', () => {
    const errors = validateStoryData({
      source: {
        id: 'source',
        timeline: [{
          type: 'puzzle',
          turnId: 1,
          solution: { response: { messageId: 'msg_turn1_success' } }
        }]
      },
      target: {
        id: 'target',
        timeline: [{
          type: 'narrative',
          id: 'target_narrative',
          triggerAfter: 'msg_turn1_success',
          messages: []
        }]
      }
    })

    expect(errors).toEqual(expect.arrayContaining([
      expect.stringContaining('triggerContactId')
    ]))
  })
})

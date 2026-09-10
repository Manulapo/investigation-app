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

  it('reports duplicate event IDs and puzzle turns', () => {
    const errors = validateStoryData({
      source: {
        id: 'source',
        timeline: [
          { id: 'duplicate', type: 'narrative', turnId: 1, triggerAfter: null },
          { id: 'duplicate', type: 'narrative', turnId: 2, triggerAfter: null },
          { id: 'puzzle_one', type: 'puzzle', turnId: 3, solution: { response: { messageId: 'one' } } },
          { id: 'puzzle_two', type: 'puzzle', turnId: 3, solution: { response: { messageId: 'two' } } }
        ]
      }
    })

    expect(errors).toEqual(expect.arrayContaining([
      expect.stringContaining('duplicate event id'),
      expect.stringContaining('duplicate puzzle turn')
    ]))
  })

  it('reports invalid and retreating next turns', () => {
    const errors = validateStoryData({
      source: {
        id: 'source',
        timeline: [
          { id: 'retreat', type: 'puzzle', turnId: 4, solution: { response: { messageId: 'retreat', nextTurn: 3 } } },
          { id: 'invalid', type: 'puzzle', turnId: 5, solution: { response: { messageId: 'invalid', nextTurn: 5.5 } } }
        ]
      }
    })

    expect(errors).toEqual(expect.arrayContaining([
      expect.stringContaining('invalid nextTurn 3'),
      expect.stringContaining('invalid nextTurn 5.5')
    ]))
  })

  it('reports unknown media IDs when a document catalog is supplied', () => {
    const errors = validateStoryData({
      source: {
        id: 'source',
        timeline: [{
          id: 'media_event',
          type: 'narrative',
          turnId: 1,
          triggerAfter: null,
          mediaId: ['missing_media']
        }]
      }
    }, [{ id: 'known_media' }])

    expect(errors).toEqual(expect.arrayContaining([
      expect.stringContaining('unknown mediaId missing_media')
    ]))
  })
})

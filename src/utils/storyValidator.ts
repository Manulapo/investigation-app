import type { StoryContact, StoryEvent } from '../types'

type DocumentCatalog = Record<string, { id?: string }> | Array<{ id?: string }>

const asArray = <T>(value: T | T[] | undefined): T[] => {
  if (value === undefined) return []
  return Array.isArray(value) ? value : [value]
}

const getDocumentIds = (documents?: DocumentCatalog) => {
  if (!documents) return null
  if (Array.isArray(documents)) return new Set(documents.map(document => document.id).filter(Boolean))
  return new Set(Object.keys(documents))
}

export function validateStoryData(
  contactDataMap: Record<string, StoryContact>,
  documents?: DocumentCatalog
): string[] {
  const errors: string[] = []
  const messageIdsByContact = new Map<string, Set<string>>()
  const documentIds = getDocumentIds(documents)

  const validateMediaIds = (contactId: string, event: StoryEvent, mediaIds: string | string[] | undefined) => {
    if (!documentIds) return
    asArray(mediaIds).forEach(mediaId => {
      if (!documentIds.has(mediaId)) {
        errors.push(`${contactId}/${event.id || 'unknown'}: unknown mediaId ${mediaId}`)
      }
    })
  }

  for (const [contactId, contact] of Object.entries(contactDataMap)) {
    if (contact.id && contact.id !== contactId) {
      errors.push(`${contactId}: contact id is ${contact.id}`)
    }

    const messageIds = new Set<string>()
    const eventIds = new Set<string>()
    const puzzleTurns = new Set<number>()
    messageIdsByContact.set(contactId, messageIds)

    for (const event of contact.timeline || []) {
      if (event.id) {
        if (eventIds.has(event.id)) {
          errors.push(`${contactId}/${event.id}: duplicate event id ${event.id}`)
        }
        eventIds.add(event.id)
      }

      validateMediaIds(contactId, event, event.mediaId)

      if (event.type !== 'puzzle') continue

      if (event.turnId !== undefined) {
        if (puzzleTurns.has(event.turnId)) {
          errors.push(`${contactId}/${event.id || 'unknown'}: duplicate puzzle turn ${event.turnId}`)
        }
        puzzleTurns.add(event.turnId)
      }

      const nextTurn = event.solution?.response?.nextTurn
      if (nextTurn !== undefined && (!Number.isInteger(nextTurn) || event.turnId === undefined || nextTurn <= event.turnId)) {
        errors.push(`${contactId}/${event.id || 'unknown'}: invalid nextTurn ${nextTurn}`)
      }

      const messageId = event.solution?.response?.messageId
      if (!messageId) {
        errors.push(`${contactId}/${event.id || 'unknown'}: puzzle response is missing messageId`)
      } else {
        if (messageIds.has(messageId)) {
          errors.push(`${contactId}/${event.id || 'unknown'}: duplicate messageId ${messageId}`)
        }
        messageIds.add(messageId)
      }

      validateMediaIds(contactId, event, event.solution?.response?.mediaId)
    }
  }

  for (const [contactId, contact] of Object.entries(contactDataMap)) {
    for (const event of contact.timeline || []) {
      if (event.type !== 'narrative' || !event.triggerAfter) continue

      if (!event.triggerContactId) {
        errors.push(`${contactId}/${event.id || 'unknown'}: narrative trigger requires triggerContactId`)
        continue
      }

      if (!messageIdsByContact.has(event.triggerContactId)) {
        errors.push(`${contactId}/${event.id || 'unknown'}: unknown triggerContactId ${event.triggerContactId}`)
        continue
      }

      if (!messageIdsByContact.get(event.triggerContactId)?.has(event.triggerAfter)) {
        errors.push(
          `${contactId}/${event.id || 'unknown'}: orphan trigger ${event.triggerContactId}:${event.triggerAfter}`
        )
      }
    }
  }

  return errors
}

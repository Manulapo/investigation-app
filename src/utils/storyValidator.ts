import type { StoryContact } from '../types'

export function validateStoryData(contactDataMap: Record<string, StoryContact>): string[] {
  const errors: string[] = []
  const messageIdsByContact = new Map<string, Set<string>>()

  for (const [contactId, contact] of Object.entries(contactDataMap)) {
    if (contact.id && contact.id !== contactId) {
      errors.push(`${contactId}: contact id is ${contact.id}`)
    }

    const messageIds = new Set<string>()
    messageIdsByContact.set(contactId, messageIds)

    for (const event of contact.timeline || []) {
      if (event.type !== 'puzzle') continue

      const messageId = event.solution?.response?.messageId
      if (!messageId) {
        errors.push(`${contactId}/${event.id || 'unknown'}: puzzle response is missing messageId`)
        continue
      }

      if (messageIds.has(messageId)) {
        errors.push(`${contactId}/${event.id || 'unknown'}: duplicate messageId ${messageId}`)
      }
      messageIds.add(messageId)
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

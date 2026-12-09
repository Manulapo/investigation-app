import { contactDataMap } from '../data/contactDataMap'
import allDocuments from '../data/documents.json'
import penaltyResponsesData from '../data/penaltyResponses.json'
import registry from '../data/registry.json'
import type {
  ContactGameData,
  Media,
  MessageData,
  NarrativeDelivery,
  ParsedAnswer,
  StoryEvent
} from '../types'
import { asArray } from '../utils/arrayHelpers'
import { EVENT_TYPES, INPUT_PATTERN } from './constants'

const englishAnswerAliases: Readonly<Record<string, readonly string[]>> = {
  allergia: ['allergy', 'allergic'],
  bngum: ['bnjvm'],
  dissanguamento: ['exsanguination', 'bleeding'],
  grezzo: ['raw', 'unprocessed'],
  scantinato: ['basement', 'cellar'],
  si: ['yes'],
  tallio: ['thallium'],
  volpe: ['fox'],
  zafferano: ['saffron'],
  zinco: ['zinc']
}

export const useGameEngineHelper = () => {

  const penaltyResponses: string[] = penaltyResponsesData

  // Retrieve all the contact data from the registry
  const getContactGameData = (contactId: string): ContactGameData | null => {
    const contact = registry.find(item => item.id === contactId)
    if (!contact) return null

    const story = contactDataMap[contact.file] as ContactGameData | undefined
    return story ? { ...story, id: story.id || contactId } : null
  }

  const getEventId = (contactId: string, event: StoryEvent, index: number) =>
    event.id || `${contactId}_event_${index}`

  const getDocument = (id: string) => allDocuments.find(document => document.id === id)

  const toMessage = (
    id: string,
    content: string,
    media?: MessageData['media']
  ): MessageData => ({
    id,
    content,
    sender: 'contact',
    ...(media ? { media } : {})
  })

  const buildResponseMessages = (
    responseMessageId: string,
    event: StoryEvent
  ): { messages: MessageData[]; documentIds: string[] } => {
    const response = event.solution?.response || {}
    const messages: MessageData[] = []
    const documentIds: string[] = []
    const text = asArray(response.text)

    // A response ID is part of the story graph even when the response has no
    // visible text, so retain an empty anchor message in that case.
    if (text.length === 0) {
      messages.push(toMessage(responseMessageId, ''))
    } else {
      text.forEach((content, index) => {
        messages.push(toMessage(
          index === 0 ? responseMessageId : `msg_${responseMessageId}_text_${index}`,
          content
        ))
      })
    }

    const addMedia = (ids: string | string[] | undefined, prefix: string) => {
      asArray(ids).forEach((id, index) => {
        const document = getDocument(id)
        if (!document) return

        documentIds.push(id)
        messages.push(toMessage(
          `msg_${responseMessageId}_${prefix}_${index}`,
          '',
          [{ type: document.type as Media['type'], src: document.src, alt: document.alt }]
        ))
      })
    }

    addMedia(response.mediaId, 'media')

    asArray(response.evidenceText).forEach((content, index) => {
      messages.push(toMessage(`msg_${responseMessageId}_evidence_${index}`, content))
    })

    addMedia(response.evidenceMediaId, 'evidence_media')

    return { messages, documentIds }
  }

  const projectNarrative = (
    targetContactId: string,
    event: StoryEvent,
    eventIndex: number
  ): NarrativeDelivery => {
    const eventId = getEventId(targetContactId, event, eventIndex)
    const deliveryIds: string[] = []
    const messages = (event.messages || []).map((content, index) => ({
      id: `msg_narrative_${targetContactId}_${eventId}_message_${index}`,
      content,
      sender: 'contact' as const
    }))
    const media: MessageData[] = []
    const documentIds: string[] = []

    messages.forEach((_message, index) => {
      deliveryIds.push(`narrative_${targetContactId}_${eventId}_message_${index}`)
    })

    asArray(event.mediaId).forEach((mediaId, index) => {
      const document = getDocument(mediaId)
      if (!document) return

      documentIds.push(mediaId)
      deliveryIds.push(`narrative_${targetContactId}_${eventId}_media_${index}`)
      media.push({
        id: `msg_narrative_${targetContactId}_${eventId}_media_${index}`,
        content: '',
        sender: 'contact',
        media: [{ type: document.type as Media['type'], src: document.src, alt: document.alt }]
      })
    })

    return { eventId, targetContactId, messages, media, documentIds, deliveryIds }
  }

  const getTurnDeliveries = (
    condition: (event: StoryEvent) => boolean
  ): NarrativeDelivery[] => {
    const deliveries: NarrativeDelivery[] = []

    Object.entries(contactDataMap as Record<string, ContactGameData>).forEach(([contactId, contact]) => {
      const timeline = contact.timeline || []
      timeline
        .map((event, index) => ({ event, index }))
        .filter(({ event }) => event.type === EVENT_TYPES.NARRATIVE && condition(event))
        .forEach(({ event, index }) => {
          deliveries.push(projectNarrative(contactId, event, index))
        })
    })

    return deliveries
  }

  const parseAnswer = (input: string): ParsedAnswer | null => {
    const match = input.match(INPUT_PATTERN)
    if (!match) return null

    return {
      turnId: Number(match[1]),
      answer: match[2].trim()
    }
  }

  const findPuzzleForContact = (contact: ContactGameData, turnId: number): StoryEvent | null =>
    contact.timeline?.find(event => event.type === EVENT_TYPES.PUZZLE && event.turnId === turnId) || null

  const answerSolvesPuzzle = (answer: string, puzzleEvent: StoryEvent): boolean => {
    const words = answer.toLowerCase().split(/\W+/).filter(Boolean)
    const keywords = (puzzleEvent.solution?.keywords || []).map(keyword => keyword.toLowerCase())

    const usesQueensTears = /\bqueen(?:['’]s|s) tears\b/i.test(answer)
    return keywords.length > 0 && keywords.every(keyword =>
      words.includes(keyword) ||
      englishAnswerAliases[keyword]?.some(alias => words.includes(alias)) ||
      (usesQueensTears && ['lacrime', 'della', 'regina'].includes(keyword))
    )
  }

  return {
    penaltyResponses,
    getContactGameData,
    buildResponseMessages,
    getTurnDeliveries,
    parseAnswer,
    findPuzzleForContact,
    answerSolvesPuzzle
  }
}

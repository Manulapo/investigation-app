import { contactDataMap } from '../data/contactDataMap'
import type {
  ContactLoaderDependencies,
  MessageData,
  NarrativeEventProjection,
  NarrativeMediaItem,
  StoryEvent
} from '../types'

type NarrativeScheduleOptions = {
  includeTurnStart?: boolean
  includeTriggered?: boolean
  guardRoute?: boolean
  delayOffsetSeconds?: number
}

const asArray = <T>(value: T | T[] | undefined): T[] => {
  if (value === undefined) return []
  return Array.isArray(value) ? value : [value]
}

export function useContactLoader(deps: ContactLoaderDependencies) {
  let messageDelayCounter = 0

  const projectNarrativeEvent = (
    event: StoryEvent,
    targetContactId: string,
    eventIndex: number
  ): NarrativeEventProjection => {
    const eventId = event.id || `${targetContactId}_event_${eventIndex}`
    const messages = (event.messages || []).map((content, index) => ({
      eventId,
      targetContactId,
      kind: 'message' as const,
      deliveryId: `narrative_${targetContactId}_${eventId}_message_${index}`,
      index,
      content
    }))
    const media = asArray(event.mediaId).map((mediaId, index) => ({
      eventId,
      targetContactId,
      kind: 'media' as const,
      deliveryId: `narrative_${targetContactId}_${eventId}_media_${mediaId || index}`,
      mediaId
    }))

    return { eventId, targetContactId, messages, media }
  }

  // Get narratives that should be triggered at the start of a turn
  const getTurnStartNarratives = (contactData: any, turn: number) => {
    const timeline = contactData?.timeline || []
    return timeline
      .map((event: StoryEvent, index: number) => ({ event, index }))
      .filter(({ event }: { event: StoryEvent; index: number }) => event.type === 'narrative' && event.turnId === turn && event.triggerAfter === null)
      .map(({ event, index }: { event: StoryEvent; index: number }) => projectNarrativeEvent(event, deps.contactId.value, index))
  }

  // Get narratives that should be triggered by a message
  const checkTriggeredNarratives = (contactData: any): { events: NarrativeEventProjection[] } => {
    if (!contactData) return { events: [] }

    const timeline = contactData.timeline || []
    const events = timeline
      .map((event: StoryEvent, index: number) => ({ event, index }))
      .filter(({ event }: { event: StoryEvent; index: number }) => {
        if (event.type !== 'narrative' || !event.triggerAfter) return false
        const sourceContactId = event.triggerContactId || deps.contactId.value
        const contactMessages = deps.state.chatHistories[sourceContactId] || []
        return contactMessages.some((msg: any) => msg.id === event.triggerAfter)
      })
      .map(({ event, index }: { event: StoryEvent; index: number }) => projectNarrativeEvent(event, deps.contactId.value, index))

    return { events }
  }

  // Add a delayed narrative message
  const addDelayedNarrative = (
    contactId: string,
    messageData: MessageData,
    delaySeconds: number,
    guardRoute: boolean
  ) => {
    if (!guardRoute) {
      deps.addDelayedMessage(contactId, messageData, delaySeconds)
      return
    }


    // Add the message to the queue
    const addMessage = () => {
      if (deps.isContactActive && !deps.isContactActive(contactId)) return
      deps.addMessage(contactId, { ...messageData, timestamp: Date.now() })
    }

    if (delaySeconds === 0) {
      addMessage()
    } else {
      setTimeout(addMessage, delaySeconds * 1000)
    }
  }

  // Schedule narratives for a given turn
  const scheduleNarratives = (
    contactData: any,
    turn: number,
    options: NarrativeScheduleOptions = {}
  ) => {
    const {
      includeTurnStart = true,
      includeTriggered = true,
      guardRoute = false,
      delayOffsetSeconds = 0
    } = options
    const turnEvents = includeTurnStart ? getTurnStartNarratives(contactData, turn) : []
    const triggeredEvents = includeTriggered ? checkTriggeredNarratives(contactData).events : []
    const events = [...turnEvents, ...triggeredEvents]
    let narrativeDelay = delayOffsetSeconds
    let pendingItems = 0

    const queueMessage = (item: NarrativeEventProjection['messages'][number]) => {
      if (deps.isNarrativeShown(item.deliveryId)) return
      const delay = deps.messages.value.length === 0 ? messageDelayCounter * 2 : narrativeDelay
      addDelayedNarrative(deps.contactId.value, {
        id: `msg_${item.deliveryId}`,
        content: item.content,
        sender: 'contact'
      }, delay, guardRoute)
      deps.setNarrativeShown(item.deliveryId)
      pendingItems++
      if (deps.messages.value.length === 0) {
        messageDelayCounter++
      } else {
        narrativeDelay += 2
      }
    }

    // Queue a media item for delivery
    const queueMedia = (item: NarrativeEventProjection['media'][number]) => {
      if (deps.isNarrativeShown(item.deliveryId)) return
      const delay = deps.messages.value.length === 0 ? messageDelayCounter * 2 : narrativeDelay
      const media = deps.findMediaArray(item.mediaId)
      if (media.length === 0) return
      addDelayedNarrative(deps.contactId.value, {
        id: `msg_${item.deliveryId}`,
        content: '',
        sender: 'contact',
        media: [media[0]]
      }, delay, guardRoute)
      deps.setNarrativeShown(item.deliveryId)
      pendingItems++
      if (deps.messages.value.length === 0) {
        messageDelayCounter++
      } else {
        narrativeDelay += 2
      }
    }

    events.forEach(event => {
      if (event.media.length > 0) deps.unlockDocuments(event.media.map((item: NarrativeMediaItem) => item.mediaId))
      event.messages.forEach(queueMessage)
      event.media.forEach(queueMedia)
    })

    if (pendingItems > 0) {
      deps.isTyping.value = true
      const totalNarrativeDelay = deps.messages.value.length === 0
        ? messageDelayCounter * 2 * 1000
        : narrativeDelay * 1000
      setTimeout(() => {
        deps.isTyping.value = false
      }, totalNarrativeDelay)
    }

    if (includeTurnStart) {
      const puzzleEvent = deps.getPuzzleForTurn(deps.contactId.value, turn)
      const preQuestionKey = `${deps.contactId.value}_${turn}`
      if (puzzleEvent?.preQuestion && !deps.isPreQuestionShown(preQuestionKey)) {
        const preQuestionDelay = Math.max(messageDelayCounter * 2, narrativeDelay)
        addDelayedNarrative(deps.contactId.value, {
          id: `msg_prequestion_${preQuestionKey}`,
          content: puzzleEvent.preQuestion,
          sender: 'contact'
        }, preQuestionDelay, guardRoute)
        if (deps.messages.value.length === 0) messageDelayCounter++
        deps.setPreQuestionShown(preQuestionKey, true)
      }
    }

    return { delaySeconds: narrativeDelay, eventIds: events.map(event => event.eventId) }
  }

  const loadContactData = () => {
    try {
      const contactFile = deps.contact.value?.file
      if (!contactFile) return null

      const contactData = contactDataMap[contactFile]

      if (deps.messages.value.length === 0) {
        messageDelayCounter = 0
        if (contactData.initialMessage) {
          deps.addDelayedMessage(deps.contactId.value, {
            id: `msg_initial_${deps.contactId.value}`,
            content: contactData.initialMessage,
            sender: 'contact'
          }, 0)
          messageDelayCounter++
        }
      }

      const currentTurn = deps.getCurrentTurnForContact(deps.contactId.value)
      scheduleNarratives(contactData, currentTurn)
      return contactData
    } catch (error) {
      console.error('Error loading contact data:', error)
      return null
    }
  }

  const scheduleTriggeredNarratives = (contactData: any, delayOffsetSeconds = 0) => {
    return scheduleNarratives(contactData, deps.getCurrentTurnForContact(deps.contactId.value), {
      includeTurnStart: false,
      includeTriggered: true,
      guardRoute: true,
      delayOffsetSeconds
    })
  }

  return {
    loadContactData,
    checkTriggeredNarratives,
    scheduleNarratives,
    scheduleTriggeredNarratives
  }
}

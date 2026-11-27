import { ref } from 'vue'
import registry from '../data/registry.json'
import { useGameSession } from './useGameSession'
import type { CallStatus, Contact } from '../types'
import { CALL_STATUS } from './constants'

export function usePhone() {
  const callStatus = ref<CallStatus>('idle')
  const dialedNumber = ref('')
  const contactName = ref('')
  const acceptedContactId = ref<string | null>(null)
  let callAttempt = 0
  const { state, unlockContactByPhone } = useGameSession()

  function findContactByPhone(number: string): Contact | undefined {
    return registry.find((contact: Contact) => contact.phoneNumber === number)
  }

  async function makeCall(number: string) {
    const attempt = ++callAttempt
    const caseHistory = state.chatHistories
    dialedNumber.value = number
    callStatus.value = CALL_STATUS.dialing

    // Simulate dialing for 4 seconds
    await new Promise(resolve => setTimeout(resolve, 4000))

    if (attempt !== callAttempt || caseHistory !== state.chatHistories) return

    const contact = findContactByPhone(number)

    if (!contact) {
      // Number doesn't exist in registry
      callStatus.value = CALL_STATUS.notFound
      return
    }

    // Check if the contact is available (turn requirement met)
    if (state.currentGlobalTurn >= contact.visibleAtTurn) {
      // Call accepted - contact is available
      contactName.value = contact.name
      acceptedContactId.value = contact.id
      callStatus.value = CALL_STATUS.accepted

      // Unlock the contact by phone call
      unlockContactByPhone(contact.id)
    } else {
      // Call rejected - turn requirement not met
      contactName.value = contact.name
      callStatus.value = CALL_STATUS.rejected
    }
  }

  function resetCall() {
    callAttempt++
    callStatus.value = CALL_STATUS.idle
    dialedNumber.value = ''
    contactName.value = ''
    acceptedContactId.value = null
  }

  return {
    callStatus,
    dialedNumber,
    contactName,
    acceptedContactId,
    makeCall,
    resetCall,
    findContactByPhone
  }
}

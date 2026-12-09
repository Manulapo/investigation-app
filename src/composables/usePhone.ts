import { computed, reactive, ref } from 'vue'
import registry from '../data/registry.json'
import { useGameSession } from './useGameSession'
import type { CallHistoryEntry, CallStatus, Contact } from '../types'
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
    const history = state.callHistory
    const entry = reactive<CallHistoryEntry>({
      number,
      timestamp: Date.now(),
      outcome: 'cancelled'
    })
    history.unshift(entry)
    dialedNumber.value = number
    callStatus.value = CALL_STATUS.dialing

    // Simulate dialing for 4 seconds
    await new Promise(resolve => setTimeout(resolve, 4000))

    if (attempt !== callAttempt || history !== state.callHistory) return

    const contact = findContactByPhone(number)

    if (!contact) {
      // Number doesn't exist in registry
      callStatus.value = entry.outcome = CALL_STATUS.notFound
      return
    }

    contactName.value = entry.contactName = contact.name

    // Check if the contact is available (turn requirement met)
    if (state.currentGlobalTurn >= contact.visibleAtTurn) {
      // Call accepted - contact is available
      acceptedContactId.value = contact.id
      callStatus.value = entry.outcome = CALL_STATUS.accepted

      // Unlock the contact by phone call
      unlockContactByPhone(contact.id)
    } else {
      // Call rejected - turn requirement not met
      callStatus.value = entry.outcome = CALL_STATUS.rejected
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
    callHistory: computed(() => state.callHistory),
    callStatus,
    dialedNumber,
    contactName,
    acceptedContactId,
    makeCall,
    resetCall,
    findContactByPhone
  }
}

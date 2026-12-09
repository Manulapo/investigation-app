<template>
  <div class="phone-dialer">
    <AppHeader 
      :title="t('Telefono')"
      show-left-button
      @left-click="goBack"
    />
    
    <div v-if="callStatus === 'idle'" class="dialer-tools">
      <div class="section-switcher" :class="{ 'history-selected': showHistory }" role="group" :aria-label="t('Sezione telefono')">
        <button type="button" :aria-pressed="!showHistory" @click="showHistory = false">
          <Grid3x3 :size="16" aria-hidden="true" /> {{ t('Tastierino') }}
        </button>
        <button type="button" :aria-pressed="showHistory" @click="showHistory = true">
          <History :size="16" aria-hidden="true" /> {{ t('Storico chiamate') }}
        </button>
      </div>
    </div>

    <section v-if="callStatus === 'idle' && showHistory" class="call-history" aria-labelledby="call-history-title">
      <h1 id="call-history-title">{{ t('Storico chiamate') }}</h1>
      <p v-if="!callHistory.length">{{ t('Nessuna chiamata effettuata.') }}</p>
      <ul v-else>
        <li v-for="(call, index) in callHistory" :key="index">
          <div class="history-details">
            <strong>{{ call.contactName || call.number }}</strong>
            <span v-if="call.contactName">{{ call.number }}</span>
            <span>{{ t(callOutcomes[call.outcome]) }}</span>
            <time :datetime="new Date(call.timestamp).toISOString()">{{ callDate.format(call.timestamp) }}</time>
          </div>
          <button type="button" class="redial-button" :aria-label="t('Componi di nuovo {number}', { number: call.number })" @click="prepareRedial(call.number)">
            <Phone :size="19" aria-hidden="true" />
          </button>
        </li>
      </ul>
    </section>

    <!-- Initial Dialer State -->
    <div v-else-if="callStatus === 'idle'" class="dialer-container">
      <output class="number-display" :aria-label="t('Numero da chiamare')">
        {{ phoneNumber || t('Componi il numero') }}
      </output>

      <Keypad show-letters
        action-icon="fas fa-phone"
        :action-label="t('Chiama')"
        action-button-class="call-btn"
        :action-disabled="!phoneNumber"
        @digit="addDigit"
        @clear="deleteDigit"
        @action="handleMakeCall"
      />
    </div>

    <!-- Dialing State -->
    <div v-else-if="callStatus === 'dialing'" class="dialer-container">
      <div class="phone-icon dialing">
        <i class="fas fa-phone"></i>
      </div>
      <h1>{{ t('Chiamata in corso…') }}</h1>
      <p class="dialing-number">{{ dialedNumber }}</p>
      <button class="back-to-dialer-btn hang-up" @click="resetDialer">
        <PhoneOff :size="18" aria-hidden="true" /> {{ t('Annulla chiamata') }}
      </button>
      
      <div class="spinner" aria-hidden="true"></div>
    </div>

    <!-- Call Rejected State -->
    <div v-else-if="callStatus === 'rejected'" class="dialer-container">
      <div class="phone-icon rejected">
        <i class="fas fa-phone-slash"></i>
      </div>
      <h1>{{ contactName }}</h1>
      <p>{{ t('{name} non risponde', { name: contactName }) }}</p>
      
      <button class="back-to-dialer-btn" @click="resetDialer">
        Torna al tastierino
      </button>
    </div>

    <!-- Call Accepted State -->
    <div v-else-if="callStatus === 'accepted'" class="dialer-container">
      <div class="phone-icon accepted">
        <i class="fas fa-phone"></i>
      </div>
      <h1>{{ contactName }}</h1>
      <p>{{ t('Chiamata accettata. Reindirizzamento alla chat...') }}</p>
      
      <div class="spinner" aria-hidden="true"></div>
    </div>

    <!-- Number Not Found State -->
    <div v-else-if="callStatus === 'not-found'" class="dialer-container">
      <div class="phone-icon not-found">
        <i class="fas fa-times-circle"></i>
      </div>
      <h1>{{ t('Numero Inesistente') }}</h1>
      <p>{{ t('Il numero {number} non esiste', { number: dialedNumber }) }}</p>
      
      <button class="back-to-dialer-btn" @click="resetDialer">
      <i class="fas fa-phone"></i>
        Torna al tastierino
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { language, t } from '../composables/useLanguage'
import { Grid3x3, History, Phone, PhoneOff } from '@lucide/vue'
import { computed, onUnmounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import Keypad from '../components/ui/Keypad.vue'
import AppHeader from '../components/layout/AppHeader.vue'
import { usePhone } from '../composables/usePhone'
import { usePhoneSounds } from '../composables/usePhoneSounds'
import type { CallHistoryEntry } from '../types'

const router = useRouter()
const phoneNumber = ref('')
const showHistory = ref(false)
const { callHistory, callStatus, dialedNumber, contactName, acceptedContactId, makeCall, resetCall } = usePhone()
const sounds = usePhoneSounds()
const callDate = computed(() => new Intl.DateTimeFormat(language.value, { dateStyle: 'short', timeStyle: 'short' }))
const callOutcomes: Record<CallHistoryEntry['outcome'], Parameters<typeof t>[0]> = {
  accepted: 'Accettata',
  rejected: 'Nessuna risposta',
  'not-found': 'Numero inesistente',
  cancelled: 'Annullata'
}

const emit = defineEmits<{
  dial: [number: string]
}>()

let redirectTimer: ReturnType<typeof setTimeout> | undefined

// Watch for call accepted status and navigate to chat
watch(callStatus, (newStatus) => {
  sounds.stop()
  if (newStatus === 'dialing') sounds.ring()
  if (newStatus === 'rejected' || newStatus === 'not-found') sounds.noAnswer()

  if (newStatus === 'accepted' && acceptedContactId.value) {
    // Wait 2 seconds to show the "Call Accepted" screen, then navigate
    redirectTimer = setTimeout(() => {
      router.push({ name: 'chat', params: { id: acceptedContactId.value } })
    }, 2000)
  }
})

onUnmounted(() => {
  clearTimeout(redirectTimer)
  sounds.dispose()
  resetCall()
})

function addDigit(digit: number) {
  if (phoneNumber.value.length < 10) {
    sounds.unlock()
    sounds.digit(digit)
    phoneNumber.value += digit.toString()
  }
}

function deleteDigit() {
  phoneNumber.value = phoneNumber.value.slice(0, -1)
}

function prepareRedial(number: string) {
  phoneNumber.value = number
  showHistory.value = false
}

async function handleMakeCall() {
  if (phoneNumber.value) {
    sounds.unlock()
    emit('dial', phoneNumber.value)
    await makeCall(phoneNumber.value)
  }
}

function resetDialer() {
  resetCall()
  phoneNumber.value = ''
}

function goBack() {
  if (showHistory.value) {
    showHistory.value = false
    return
  }
  sounds.stop()
  router.push('/')
}
</script>

<style scoped lang="scss">
.phone-dialer {
  width: 100%;
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  background: var(--phone-paper);

}

.dialer-container {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: safe center;
  overflow: auto;
  padding: 0.75rem 1rem;
  background: var(--phone-paper);
  text-align: center;
  max-width: 100%;
  width: 100%;
}

.dialer-tools {
  display: flex;
  justify-content: center;
  padding: 0.65rem 0.75rem 0;
}

.section-switcher {
  position: relative;
  isolation: isolate;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  width: min(100%, 22rem);
  padding: 0.2rem;
  border-radius: 0.8rem;
  background: var(--phone-raised);

  &::before {
    content: '';
    position: absolute;
    z-index: -1;
    inset: 0.2rem auto 0.2rem 0.2rem;
    width: calc(50% - 0.2rem);
    border-radius: 0.6rem;
    background: var(--phone-surface);
    transition: transform 240ms var(--motion-out);
  }

  &.history-selected::before { transform: translateX(100%); }

  button {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.35rem;
    min-height: 2.75rem;
    padding: 0.2rem;
    border: 0;
    border-radius: 0.6rem;
    background: transparent;
    color: var(--phone-muted);
    font-weight: 650;
    transition: color 160ms var(--motion-out);

    &[aria-pressed='true'] { color: var(--phone-accent); }
    svg { flex: none; }
  }

  @media (prefers-reduced-motion: reduce) {
    &::before, button { transition: none; }
  }
}

.redial-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.45rem;
  min-height: 2.75rem;
  border: 0;
  border-radius: 0.6rem;
  padding-inline: 0.65rem;
  background: transparent;
  color: var(--phone-accent);
  font-weight: 650;

  &:hover { background: var(--phone-raised); }
}

.call-history {
  flex: 1;
  min-height: 0;
  overflow: auto;
  padding: 0.75rem 1rem;

  ul {
    list-style: none;
    margin: 0;
    padding: 0;
  }

  li {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem;
    padding-block: 0.75rem;
    border-bottom: 1px solid var(--phone-line);
  }
}

.history-details {
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
  min-width: 0;
  overflow-wrap: anywhere;

  span, time {
    color: var(--phone-muted);
    font-size: 0.85rem;
  }
}

.redial-button {
  flex: none;
  min-width: 2.75rem;
}

.phone-icon {
  font-size: 3rem;
  color: var(--phone-accent);
  margin-bottom: 1rem;

  &.dialing {
    color: var(--phone-accent);
    animation: pulse-icon 1.5s ease-in-out infinite;
  }

  &.accepted {
    color: var(--phone-accent);
    animation: pulse-icon 1.5s ease-in-out infinite;
  }

  &.rejected {
    color: var(--phone-warning);
  }

  &.not-found {
    color: var(--phone-warning);
  }
}

@keyframes pulse-icon {
  0%, 100% {
    transform: scale(1);
    opacity: 1;
  }
  50% {
    transform: scale(1.1);
    opacity: 0.7;
  }
}

h1 {
  margin: 0 0 0.5rem 0;
  color: var(--phone-ink);
  font-size: 1.5rem;
}

p {
  margin: 0 0 1.5rem 0;
  color: var(--phone-muted);
  font-size: 0.9rem;
}

.dialing-number {
  font-size: 1.3rem;
  letter-spacing: 2px;
  font-weight: 300;
  margin-bottom: 2rem;
}

.spinner {
  width: 50px;
  height: 50px;
  border: 2px solid var(--phone-line);
  border-top: 2px solid var(--phone-accent);
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin: 2rem 0;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.back-to-dialer-btn {
  margin-top: 2rem;
  padding: 0.75rem 2rem;
  background: var(--phone-accent);
  color: var(--phone-on-accent);
  border: none;
  border-radius: 8px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: background-color var(--motion-fast) var(--motion-out), transform var(--motion-fast) var(--motion-out);

  &:hover {
    background: var(--phone-accent-hover);

  }

  &:active {
    transform: scale(0.96);
  }
}

.number-display {
  min-height: 2rem;
  font-size: clamp(1.1rem, 5vw, 2rem);
  color: var(--phone-ink);
  font-variant-numeric: tabular-nums;
  margin-bottom: 2rem;
  font-weight: 540;
}

.hang-up {
  display: inline-flex;
  align-items: center;
  gap: 0.6rem;
  margin-top: 0.5rem;
  background: var(--phone-raised);
  color: var(--phone-warning);

  &:hover { background: var(--phone-line); }
}

</style>

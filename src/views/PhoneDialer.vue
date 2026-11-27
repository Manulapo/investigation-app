<template>
  <div class="phone-dialer">
    <AppHeader 
      title="Telefono"
      show-left-button
      left-icon="fas fa-arrow-left"
      @left-click="goBack"
    />
    
    <!-- Initial Dialer State -->
    <div v-if="callStatus === 'idle'" class="dialer-container">
      <div class="phone-icon">
        <i class="fas fa-phone"></i>
      </div>

      
      <div class="number-display">
        {{ phoneNumber || '—' }}
      </div>

      <Keypad 
        action-icon="fas fa-phone"
        action-label="Chiama"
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
      <h1>Chiamata in corso...</h1>
      <p class="dialing-number">{{ dialedNumber }}</p>
      
      <div class="spinner"></div>
    </div>

    <!-- Call Rejected State -->
    <div v-else-if="callStatus === 'rejected'" class="dialer-container">
      <div class="phone-icon rejected">
        <i class="fas fa-phone-slash"></i>
      </div>
      <h1>{{ contactName }}</h1>
      <p>{{ contactName }} non risponde</p>
      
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
      <p>Chiamata accettata. Reindirizzamento alla chat...</p>
      
      <div class="spinner"></div>
    </div>

    <!-- Number Not Found State -->
    <div v-else-if="callStatus === 'not-found'" class="dialer-container">
      <div class="phone-icon not-found">
        <i class="fas fa-times-circle"></i>
      </div>
      <h1>Numero Inesistente</h1>
      <p>Il numero {{ dialedNumber }} non esiste</p>
      
      <button class="back-to-dialer-btn" @click="resetDialer">
      <i class="fas fa-phone"></i>
        Torna al tastierino
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onUnmounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import Keypad from '../components/ui/Keypad.vue'
import AppHeader from '../components/layout/AppHeader.vue'
import { usePhone } from '../composables/usePhone'

const router = useRouter()
const phoneNumber = ref('')
const { callStatus, dialedNumber, contactName, acceptedContactId, makeCall, resetCall } = usePhone()

const emit = defineEmits<{
  dial: [number: string]
}>()

let redirectTimer: ReturnType<typeof setTimeout> | undefined

// Watch for call accepted status and navigate to chat
watch(callStatus, (newStatus) => {
  if (newStatus === 'accepted' && acceptedContactId.value) {
    // Wait 2 seconds to show the "Call Accepted" screen, then navigate
    redirectTimer = setTimeout(() => {
      router.push({ name: 'chat', params: { id: acceptedContactId.value } })
    }, 2000)
  }
})

onUnmounted(() => {
  clearTimeout(redirectTimer)
  resetCall()
})

function addDigit(digit: number) {
  if (phoneNumber.value.length < 10) {
    phoneNumber.value += digit.toString()
  }
}

function deleteDigit() {
  phoneNumber.value = phoneNumber.value.slice(0, -1)
}

async function handleMakeCall() {
  if (phoneNumber.value) {
    emit('dial', phoneNumber.value)
    await makeCall(phoneNumber.value)
  }
}

function resetDialer() {
  resetCall()
  phoneNumber.value = ''
}

function goBack() {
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

.phone-icon {
  font-size: 3rem;
  color: var(--phone-accent);
  margin-bottom: 1rem;

  &.dialing {
    color: var(--phone-accent);
    animation: pulse-icon 1.5s ease-in-out infinite;
  }

  &.accepted {
    color: #25d366;
    animation: pulse-icon 1.5s ease-in-out infinite;
  }

  &.rejected {
    color: #e53935;
  }

  &.not-found {
    color: #ff9800;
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
  color: #333;
  font-size: 1.5rem;
}

p {
  margin: 0 0 1.5rem 0;
  color: #666;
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
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;

  &:hover {
    background: var(--phone-accent-hover);
    transform: scale(1.05);
  }

  &:active {
    transform: scale(0.95);
  }
}

.number-display {
  min-height: 2rem;
  font-size: 1.8rem;
  color: #333;
  letter-spacing: 3px;
  margin-bottom: 2rem;
  font-weight: 300;
}

.copyright {
  position: absolute;
  bottom: 1rem;
  left: 50%;
  transform: translateX(-50%);
  font-size: 0.5rem;
  color: #e7e7e7;
  width: 100%;
  text-align: center;

  p {
    margin: 0;
  }
}
</style>

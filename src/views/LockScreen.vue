<template>
  <div class="lock-screen">
    <div class="lock-container">
      <div class="lock-icon">
        <LockKeyhole :size="24" aria-hidden="true" />
      </div>
      <h1>{{ t('Codice di accesso') }}</h1>
      <p>{{ t('Inserisci le cinque cifre per sbloccare il telefono') }}</p>
      <div v-if="error" class="error-msg" role="alert">{{ t(error) }}</div>

      <div class="pin-display">
        <span v-for="n in 5" :key="n" class="pin-dot" :class="{ filled: pin.length >= n }"></span>
      </div>

      <Keypad 
        action-icon="fas fa-check"
        :action-label="t('Sblocca')"
        action-button-class="enter-btn"
        @digit="addDigit"
        @clear="clearPin"
        @action="submitPin"
      />
    </div>


  </div>
</template>

<script setup lang="ts">
import { t } from '../composables/useLanguage'
import { LockKeyhole } from '@lucide/vue'
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import Keypad from '../components/ui/Keypad.vue'
import { useAppConfig } from '../composables/useAppConfig'

import { LOCAL_STORAGE_KEYS } from '../composables/constants'
const router = useRouter()
const { config } = useAppConfig()
const pin = ref('')
const error = ref<'' | 'Il codice deve essere di 5 cifre' | 'Codice errato'>('')

function addDigit(digit: number) {
  if (pin.value.length < 5) {
    pin.value += digit.toString()
    error.value = ''
  }
}

function clearPin() {
  pin.value = pin.value.slice(0, -1)
  error.value = ''
}

function submitPin() {
  if (pin.value.length !== 5) {
    error.value = 'Il codice deve essere di 5 cifre'
    return
  }

  if (pin.value === config.lockCode) {
    unlockApp()
  } else {
    error.value = 'Codice errato'
    pin.value = ''
  }
}

function unlockApp() {
  localStorage.removeItem(LOCAL_STORAGE_KEYS.chatLocked)
  localStorage.setItem(LOCAL_STORAGE_KEYS.hasBeenUnlocked, 'true')
  router.push('/')
}
</script>

<style scoped lang="scss">
.lock-screen {
  flex: 1;
  min-height: 0;
  overflow: auto;
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;

}

.lock-container {
  background-color: var(--phone-paper);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: safe center;
  border-radius: 0;
  text-align: center;
  max-width: 100%;
  width: 100%;
  flex: 1;
  padding: clamp(0.75rem, 4vh, 2rem);
}

.lock-icon {
  display: grid;
  place-items: center;
  width: 3.25rem;
  height: 3.25rem;
  border-radius: 50%;
  background: var(--phone-tint);
  color: var(--phone-accent);
  margin-bottom: 1rem;
}

h1 {
  margin: 0 0 0.5rem 0;
  color: var(--phone-ink);
  font: 740 clamp(2rem, 8vw, 3rem)/1.1 var(--phone-display);
}

p {
  margin: 0 0 1.5rem 0;
  color: var(--phone-muted);
  font-size: 0.9rem;
}

.pin-display {
  display: flex;
  justify-content: safe center;
  gap: 0.5rem;
  margin-bottom: 2rem;
}

.pin-dot {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  border: 2px solid var(--phone-muted);
  transition: background-color var(--motion-fast) var(--motion-out);
}

.pin-dot.filled {
  background: var(--phone-accent);
  border-color: var(--phone-accent);
}

.error-msg { color: var(--phone-warning); margin-bottom: 0.8rem; }
</style>

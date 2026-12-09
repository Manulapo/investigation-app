<template>
  <div class="detective-phone">
    <div v-if="showLegacyRestart" class="legacy-restart" role="status">
      <span>{{ t('Il caso Ombra è stato aggiornato. I progressi precedenti sono stati azzerati e il caso riparte dall’inizio.') }}</span>
      <button type="button" @click="showLegacyRestart = false">{{ t('Ho capito') }}</button>
    </div>
    <PhoneStatus />
    <div class="app-container">
      <RouterView v-slot="{ Component }">
        <Transition name="phone-screen" mode="out-in">
          <component :is="Component" />
        </Transition>
      </RouterView>
      <PhoneNavigation v-if="route.name === 'list' || route.name === 'phone' || route.name === 'documents' || route.name === 'settings'" />
    </div>
    <DebugMenu v-if="isDev && isDebugPanelOpen && route.name !== 'lock'" @close="isDebugPanelOpen = false" />
    <ToastNotification v-if="$route.name !== 'lock' && $route.name !== 'documents'" />
  </div>
</template>

<script setup lang="ts">
import { t } from './composables/useLanguage'
import { onMounted, onUnmounted, ref } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import PhoneStatus from './components/layout/PhoneStatus.vue'
import PhoneNavigation from './components/layout/PhoneNavigation.vue'
import DebugMenu from './components/DebugMenu.vue'
import { isDebugPanelOpen } from './composables/debugPanel'
import ToastNotification from './components/ToastNotification.vue'
import { LOCAL_STORAGE_KEYS } from './composables/constants.js'

import { useSaveManager } from './composables/useSaveManager'

const showLegacyRestart = ref(useSaveManager().legacyRestart)
const isDev = import.meta.env.DEV
const router = useRouter()
const route = useRoute()

function checkLock() {
  const isLocked = localStorage.getItem(LOCAL_STORAGE_KEYS.chatLocked) === 'true'
  const isOnLockScreen = route.name === 'lock'

  if (isLocked) {
    if (!isOnLockScreen) {
      router.replace('/lock')
    }
  } else {
    if (isOnLockScreen) {
      router.replace('/')
    }
  }
}

function resizePhone() {
  const height = window.visualViewport?.height
  if (height) document.documentElement.style.setProperty('--phone-viewport', `${height}px`)
}

onUnmounted(() => {
  window.visualViewport?.removeEventListener('resize', resizePhone)
  document.documentElement.style.removeProperty('--phone-viewport')
})

onMounted(() => {
  resizePhone()
  window.visualViewport?.addEventListener('resize', resizePhone)
  // Initialize lock state - locked only if never unlocked before OR manually locked
  const hasBeenUnlocked = localStorage.getItem(LOCAL_STORAGE_KEYS.hasBeenUnlocked) === 'true'
  const isManuallyLocked = localStorage.getItem(LOCAL_STORAGE_KEYS.chatLocked) === 'true'
  
  if (!hasBeenUnlocked || isManuallyLocked) {
    localStorage.setItem(LOCAL_STORAGE_KEYS.chatLocked, 'true')
  } else {
    localStorage.removeItem(LOCAL_STORAGE_KEYS.chatLocked)
  }
  
  checkLock()
})

router.afterEach(() => {
  checkLock()
})
</script>

<style scoped>
#app .detective-phone {
  height: 100dvh;
  height: var(--phone-viewport, 100dvh);
  max-width: 100%;
  margin-inline: auto;
  position: relative;
  isolation: isolate;
  display: flex;
  flex-direction: column;
  background: var(--phone-paper);
}

@media (min-width: 620px) and (min-height: 650px) {
  #app .detective-phone {
    height: calc(var(--phone-viewport, 100dvh) - 48px);
    max-width: 31rem;
    margin-block: 24px;
    border: 6px solid #252b2a;
    border-radius: 2rem;
    overflow: hidden;
    box-shadow: 0 22px 65px #17252040;
  }
}

.phone-screen-enter-active {
  transition: opacity 180ms var(--motion-out), translate 180ms var(--motion-out);
}

.phone-screen-enter-from { opacity: 0.6; }

@media (prefers-reduced-motion: no-preference) {
  .phone-screen-enter-from { translate: 0 8px; }
}

.legacy-restart {
  position: absolute;
  inset: auto 1rem 1rem;
  z-index: 10000;
  display: flex;
  gap: 1rem;
  align-items: center;
  padding: 1rem;
  background: var(--phone-surface);
  color: var(--phone-ink);
  border: 1px solid var(--phone-line);
  border-radius: 0.75rem;
}

.legacy-restart button {
  flex: none;
  padding: 0.65rem;
  border: 0;
  border-radius: 0.5rem;
  color: var(--phone-accent);
  background: var(--phone-surface);
  font-weight: 700;
}

.app-container {
  flex: 1;
  display: flex;
  min-height: 0;
  flex-direction: column;
  position: relative;
  overflow: hidden;
  width: 100%;
}

</style>

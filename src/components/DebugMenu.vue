<template>
  <div ref="debugMenuElement" class="debug-menu">
    <div class="debug-heading">
      <div class="debug-heading">
      <Bug :size="16" :stroke-width="2" aria-hidden="true" />
      <span>Debug</span></div>
      <span class="level-display">Level {{ currentLevel }}</span>
      <button type="button" aria-label="Chiudi pannello di debug" @click="$emit('close')">
        <X :size="16" aria-hidden="true" />
      </button>
    </div>
    <div class="debug-menu-inner">
      <button title="Reset completo" aria-label="Reset completo" @click="reset">
        <RotateCcw :size="18" :stroke-width="2" aria-hidden="true" />
      </button>
      <button title="Mostra notifica di prova" aria-label="Mostra notifica di prova" @click="showMockNotification">
        <Bell :size="18" :stroke-width="2" aria-hidden="true" />
      </button>
      <button title="Risolvi enigma corrente" aria-label="Risolvi enigma corrente" @click="autoSolve">
        <Check :size="18" :stroke-width="2" aria-hidden="true" />
      </button>
      <button :disabled="currentLevel <= minLevel" aria-label="Diminuisci livello" @click="decrementLevel">−</button>
      <button :disabled="currentLevel >= maxLevel" aria-label="Aumenta livello" @click="incrementLevel">+</button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { useGameSession } from '../composables/useGameSession'
import { useNotification } from '../composables/useNotification'
import { useRouter } from 'vue-router'
import registry from '../data/registry.json'
import { contactDataMap } from '../data/contactDataMap'
import { Bell, Bug, Check, RotateCcw, X } from '@lucide/vue'
import type { StoryContact } from '../types'
import { EVENT_TYPES, LOCAL_STORAGE_KEYS } from '../composables/constants'

const { state, resetProgress, resetProgressForDebug } = useGameSession()
const { show } = useNotification()
const router = useRouter()
const debugMenuElement = ref<HTMLElement | null>(null)
defineEmits<{ close: [] }>()

const currentLevel = computed(() => state.currentGlobalTurn)
const minLevel = 1
const maxLevel = Math.max(
  ...Object.values(contactDataMap).flatMap((contact: StoryContact) =>
    (contact.timeline || [])
      .filter(event => event.type === EVENT_TYPES.PUZZLE)
      .map(event => event.turnId || 0)
  ),
  minLevel
)

let resizeObserver: ResizeObserver | null = null

function updateDebugMenuHeight() {
  const height = debugMenuElement.value?.getBoundingClientRect().height || 0
  document.documentElement.style.setProperty('--debug-menu-height', `${height}px`)
}

onMounted(() => {
  updateDebugMenuHeight()
  resizeObserver = new ResizeObserver(updateDebugMenuHeight)
  if (debugMenuElement.value) resizeObserver.observe(debugMenuElement.value)
})

onUnmounted(() => {
  resizeObserver?.disconnect()
  document.documentElement.style.removeProperty('--debug-menu-height')
})

function reset() {
  if (confirm('Reimpostare il gioco e cancellare tutti i progressi?')) {
    localStorage.removeItem(LOCAL_STORAGE_KEYS.hasBeenUnlocked)
    localStorage.setItem(LOCAL_STORAGE_KEYS.chatLocked, 'true')
    resetProgress()
  }
}

function incrementLevel() {
  if (currentLevel.value < maxLevel) {
    resetProgressForDebug(currentLevel.value + 1)
  }
}

function decrementLevel() {
  if (currentLevel.value > minLevel) {
    resetProgressForDebug(currentLevel.value - 1)
  }
}

function showMockNotification() {
  show('Hai ricevuto un nuovo indizio!', 'robert')
}

function autoSolve() {
  const currentRoute = router.currentRoute.value

  if (currentRoute.name === 'chat') {
    const contactId = currentRoute.params.id as string
    const contact = registry.find(item => item.id === contactId)
    const contactData = contact ? contactDataMap[contact.file] : null
    const puzzle = contactData?.timeline?.find(event =>
      event.type === EVENT_TYPES.PUZZLE && event.turnId === state.currentGlobalTurn
    )
    const keywords = puzzle?.solution?.keywords

    if (Array.isArray(keywords) && keywords.length > 0) {
      const answer = keywords.join(' ')
      window.dispatchEvent(new CustomEvent('debug-auto-solve', { detail: { answer } }))
    } else {
      console.warn(`No puzzle found for ${contactId} at turn ${state.currentGlobalTurn}`)
    }
  }
}
</script>

<style scoped lang="scss">
.debug-menu {
  position: fixed;
  z-index: 2000;
  left: 0;
  right: 0;
  bottom: 0;
  background: #f8f9fa;
  border-top: 1px solid #ddd;
  padding: 0.75rem 1rem calc(0.5rem + env(safe-area-inset-bottom));
  box-shadow: 0 -2px 10px rgba(0, 0, 0, 0.12);
}

.debug-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  color: #075e54;
  font-size: 0.9rem;
  font-weight: 600;
}

.debug-menu-inner {
  padding-top: .5em;
  display: flex;
  gap: 0.5rem;
  margin-top: 0.5rem;
}

button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0.5rem 0.75rem;
  border-radius: 6px;
  border: none;
  background: #075e54;
  color: white;
  cursor: pointer;
  font-size: 0.85rem;
  transition: background 0.2s;
}

button:hover {
  background: #064e47;
}

button:disabled {
  cursor: not-allowed;
  opacity: 0.45;
}

.level-counter {
  display: flex;
  align-items: center;
  gap: 0.25rem;
  background: rgba(255, 255, 255, 0.1);
  padding: 0.25rem;
  border-radius: 6px;
}

@media (max-width: 520px) {
  .debug-menu-inner > button {
    flex: 1 1 calc(33.333% - 0.5rem);
  }

  .level-counter {
    width: 100%;
    justify-content: space-between;
  }
}

.level-counter button {
  padding: 0.25rem 0.5rem;
  font-size: 1rem;
  font-weight: bold;
  min-width: 30px;
}

.level-display {
  color: #333;
  font-size: 0.85rem;
  padding: 0 0.5rem;
  white-space: nowrap;
  display: flex;
  align-items: center;
}
</style>

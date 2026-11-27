<template>
  <div class="chat-list-wrapper">
    <AppHeader 
      title="Vanity’s Love"
      show-left-button
      left-icon="fas fa-bars"
      :level="currentLevel"
      :show-level="!state.completed"
      @left-click="toggleMenu"
    />

    <p v-if="state.completed" class="case-status" role="status">Caso chiuso</p>

    <!-- Side Menu -->
    <SideMenu
      :menu-open="menuOpen"
      @close-menu="closeMenu"
      @reset-game="resetGame"
      @lock-chat="lockChat"
      @go-to-help="goToHelp"
      @go-to-documents="goToDocuments"
    />

    <div class="inbox-heading">
      <h1>Chat</h1>
      <div class="inbox-filters" role="group" aria-label="Filtra le chat">
        <button type="button" :aria-pressed="!unreadOnly" @click="unreadOnly = false">Tutte</button>
        <button type="button" :aria-pressed="unreadOnly" @click="unreadOnly = true">Non lette</button>
      </div>
    </div>

    <div class="contacts-list">
      <p v-if="!filteredContacts.length" class="empty-state">
        {{ unreadOnly ? 'Nessuna chat da leggere' : 'Nessun contatto disponibile' }}
      </p>
      <ContactItem
        v-for="contact in filteredContacts"
        :key="contact.id"
        :contact="contact"
        @select="goToChat(contact.id)"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import registry from '../data/registry.json'
import ContactItem from '../components/ui/ContactItem.vue'
import SideMenu from '../components/ui/SideMenu.vue'
import AppHeader from '../components/layout/AppHeader.vue'
import { useGameSession } from '../composables/useGameSession'
import { LOCAL_STORAGE_KEYS } from '../composables/constants'

const router = useRouter()
const { state, getMessages, hasUnread, initializeContact, resetProgress } = useGameSession()

// Helper function to get the last message timestamp for a contact
const getLastTimestamp = (contactId: string): number => {
  const messages = getMessages(contactId)
  if (messages.length === 0) return 0
  return messages[messages.length - 1].timestamp || 0
}

const visibleContacts = computed(() => {
  const filtered = registry.filter(r => {
    const meetsVisibleAtTurn = r.visibleAtTurn <= state.currentGlobalTurn
    // If contact has phoneNumber, it requires a phone call to unlock
    if (r.phoneNumber) {
      return meetsVisibleAtTurn && state.phoneUnlockedContacts.includes(r.id)
    }
    // Otherwise, appears automatically at the right turn
    return meetsVisibleAtTurn
  })
  
  // Sort by last message timestamp (most recent first)
  return filtered.sort((a, b) => {
    const timeA = getLastTimestamp(a.id)
    const timeB = getLastTimestamp(b.id)
    return timeB - timeA // Descending order (newest first)
  })
})
const currentLevel = computed(() => state.currentGlobalTurn)

const menuOpen = ref(false)
const unreadOnly = ref(false)
const filteredContacts = computed(() => unreadOnly.value
  ? visibleContacts.value.filter(contact => hasUnread(contact.id))
  : visibleContacts.value)

// Initialization is centralized and idempotent. The watcher also covers
// contacts that become visible after a global turn advances.
watch(visibleContacts, contacts => {
  contacts.forEach(contact => initializeContact(contact.id))
}, { immediate: true })

function goToChat(contactId: string) {
  router.push(`/chat/${contactId}`)
}

function goToHelp() {
  router.push('/help')
  closeMenu()
}

function goToDocuments() {
  router.push('/documents')
  closeMenu()
}

function toggleMenu() {
  menuOpen.value = !menuOpen.value
}

function closeMenu() {
  menuOpen.value = false
}

function resetGame() {
  if (confirm('Sei sicuro di voler resettare il gioco? Tutti i progressi verranno persi.')) {
    resetProgress()
    localStorage.setItem(LOCAL_STORAGE_KEYS.chatLocked, 'true')
    localStorage.setItem(LOCAL_STORAGE_KEYS.hasBeenUnlocked, 'true')
    closeMenu()
    router.push('/lock')
  }
}

function lockChat() {
  localStorage.setItem(LOCAL_STORAGE_KEYS.chatLocked, 'true')
  localStorage.setItem(LOCAL_STORAGE_KEYS.hasBeenUnlocked, 'true')
  closeMenu()
  router.push('/lock')
}

</script>

<style scoped>
.chat-list-wrapper {
  background: var(--phone-surface);
}

.inbox-heading {
  padding: 1.2rem 1.25rem 0.8rem;
  border-bottom: 1px solid var(--phone-line);
}

h1 {
  font: 500 clamp(2rem, 5vw, 2.7rem)/1.05 var(--phone-display);
  letter-spacing: -0.03em;
  margin: 0 0 0.9rem;
}

.inbox-filters {
  display: flex;
  gap: 0.5rem;
}

.inbox-filters button {
  padding: 0.55rem 0.9rem;
  border: 1px solid var(--phone-line);
  border-radius: 2rem;
  background: transparent;
  color: var(--phone-muted);
  font-weight: 650;
}

.inbox-filters button[aria-pressed="true"] {
  color: var(--phone-accent);
  background: var(--phone-tint);
  border-color: transparent;
}

.contacts-list {
  flex: 1;
  overflow: auto;
}

.empty-state {
  color: var(--phone-muted);
  margin: 2rem 1rem;
  text-align: center;
}
</style>

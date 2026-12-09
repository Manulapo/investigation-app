<template>
  <div class="chat-list-wrapper">
    <AppHeader 
      :level="currentLevel"
      :show-level="!state.completed"
    >
      <h1>Chat</h1>
    </AppHeader>

    <p v-if="state.completed" class="case-status" role="status">{{ t('Caso chiuso') }}</p>

    <div class="inbox-heading">
      <label class="chat-search">
        <Search :size="18" aria-hidden="true" />
        <input v-model="query" type="search" :aria-label="t('Cerca contatti')" :placeholder="t('Cerca contatti')" />
      </label>
      <div class="inbox-filters" role="group" :aria-label="t('Filtra le chat')">
        <button type="button" :aria-pressed="!unreadOnly" @click="unreadOnly = false">{{ t('Tutte') }}</button>
        <button type="button" :aria-pressed="unreadOnly" @click="unreadOnly = true">{{ t('Non lette') }}</button>
      </div>
    </div>

    <div class="contacts-list">
      <p v-if="!filteredContacts.length" class="empty-state">
        {{ query.trim() ? t('Nessun contatto trovato') : unreadOnly ? t('Nessuna chat da leggere') : t('Nessun contatto disponibile') }}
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
import { t } from '../composables/useLanguage'
import { Search } from '@lucide/vue'
import { computed, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import registry from '../data/registry.json'
import ContactItem from '../components/ui/ContactItem.vue'
import AppHeader from '../components/layout/AppHeader.vue'
import { useGameSession } from '../composables/useGameSession'

const router = useRouter()
const { state, getMessages, hasUnread, initializeContact } = useGameSession()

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

const unreadOnly = ref(false)
const query = ref('')
const filteredContacts = computed(() => {
  const name = query.value.trim().toLocaleLowerCase('it')
  return visibleContacts.value.filter(contact =>
    (!unreadOnly.value || hasUnread(contact.id)) && contact.name.toLocaleLowerCase('it').includes(name)
  )
})

// Initialization is centralized and idempotent. The watcher also covers
// contacts that become visible after a global turn advances.
watch(visibleContacts, contacts => {
  contacts.forEach(contact => initializeContact(contact.id))
}, { immediate: true })

function goToChat(contactId: string) {
  router.push(`/chat/${contactId}`)
}

</script>

<style scoped>
.chat-list-wrapper {
  background: var(--phone-surface);
}

.inbox-heading {
  padding: 0.45rem 1rem 0.65rem;
  border-bottom: 1px solid var(--phone-line);
}

h1 {
  font: 740 clamp(1.5rem, 5vw, 1.85rem)/1.05 var(--phone-display);
  letter-spacing: -0.03em;
  color: var(--phone-accent);
  margin: 0;
}

.chat-search {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  border-radius: 1.5rem;
  background: var(--phone-raised);
  color: var(--phone-muted);
  padding-inline: 0.8rem;
  margin-bottom: 0.85rem;
}

.chat-search:focus-within { outline: 2px solid var(--phone-accent); }

.chat-search input {
  background: transparent;
  color: var(--phone-ink);
  border: 0;
  outline: 0;
  flex: 1;
  min-width: 0;
  min-height: 44px;
  font-size: 1rem;
}

.chat-search input::placeholder { color: var(--phone-muted); }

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

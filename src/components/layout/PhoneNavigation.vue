<template>
  <nav class="phone-navigation" :aria-label="t('Navigazione del telefono')">
    <RouterLink v-for="tab in tabs" :key="tab.name" :to="{ name: tab.name }">
      <span class="tab-icon"><component :is="tab.icon" :size="21" aria-hidden="true" /></span>
      {{ tab.label === 'Chat' ? tab.label : t(tab.label) }}
    </RouterLink>
  </nav>
</template>

<script setup lang="ts">
import { t } from '../../composables/useLanguage'
import { FolderOpen, MessageCircle, Phone, Settings } from '@lucide/vue'

const tabs = [
  { name: 'list', label: 'Chat', icon: MessageCircle },
  { name: 'phone', label: 'Telefono', icon: Phone },
  { name: 'documents', label: 'Prove', icon: FolderOpen },
  { name: 'settings', label: 'Impostazioni', icon: Settings }
] as const
</script>

<style scoped>
.phone-navigation {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  background: var(--phone-surface);
  border-top: 1px solid var(--phone-line);
  padding: 0.3rem 0.65rem max(0.45rem, env(safe-area-inset-bottom));
  flex: none;
}

a {
  display: grid;
  justify-items: center;
  gap: 0.2rem;
  padding: 0.45rem 0.25rem;
  min-width: 0;
  overflow-wrap: anywhere;
  text-align: center;
  border-radius: 0.6rem;
  font-size: 0.78rem;
  font-weight: 650;
  color: var(--phone-muted);
}

.router-link-exact-active {
  color: var(--phone-accent);
}

.tab-icon {
  display: grid;
  place-items: center;
  width: min(3.5rem, 100%);
  height: 1.9rem;
  border-radius: 1rem;
  transition: background-color var(--motion-fast) var(--motion-out);
}

.router-link-exact-active .tab-icon { background: var(--phone-tint); }
</style>

<template>
  <nav class="phone-navigation" aria-label="Navigazione del telefono">
    <RouterLink v-for="tab in tabs" :key="tab.name" :to="{ name: tab.name }">
      <component :is="tab.icon" :size="22" aria-hidden="true" />
      {{ tab.label }}
    </RouterLink>
  </nav>
</template>

<script setup lang="ts">
import { FolderOpen, MessageCircle, Phone } from '@lucide/vue'

const tabs = [
  { name: 'list', label: 'Chat', icon: MessageCircle },
  { name: 'phone', label: 'Telefono', icon: Phone },
  { name: 'documents', label: 'Prove', icon: FolderOpen }
]
</script>

<style scoped>
.phone-navigation {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  background: var(--phone-surface);
  border-top: 1px solid var(--phone-line);
  padding: 0.35rem 0.65rem max(0.35rem, env(safe-area-inset-bottom));
  flex: none;
}

a {
  display: grid;
  justify-items: center;
  gap: 0.25rem;
  padding: 0.45rem 0.25rem;
  border-radius: 0.6rem;
  font-size: 0.78rem;
  font-weight: 650;
  color: var(--phone-muted);
}

.router-link-exact-active {
  color: var(--phone-accent);
  background: var(--phone-tint);
}
</style>

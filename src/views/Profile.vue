<template>
  <div class="profile-page">
    <!-- Profile Header -->
    <AppHeader 
      show-left-button
      @left-click="goToChat(contactId)"
    >
      <div class="contact-info">
        <Avatar :src="contact?.avatar!" :alt="contact?.name" class="avatar" />
        <div class="contact-details">
          <div class="contact-name">{{ contact?.name }}</div>
        </div>
      </div>
    </AppHeader>

    <!-- Profile Picture Section -->
    <div class="profile-picture-section">
      <Avatar :src="contact?.avatar!" :alt="contact?.name" class="profile-picture" />
    </div>

    <!-- Description Section -->
    <div class="description-section" v-if="contact?.description">
      <p>{{ storyText(contact.description) }}</p>
    </div>

    <!-- Media Section -->
    <div class="media-section">
      <p>Media</p>
      <MediaGrid :media="unlockedMedia" :empty-message="t('Nessun media')" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { t } from '../composables/useLanguage'
import { storyText } from '../composables/useStoryLanguage'
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import registry from '../data/registry.json'
import AppHeader from '../components/layout/AppHeader.vue'
import { useDocuments } from '../composables/useDocuments'
import MediaGrid from '../components/ui/MediaGrid.vue'
import Avatar from '../components/ui/Avatar.vue'

const route = useRoute()
const router = useRouter()
const contactId = computed(() => String(route.params.id))
const { getDocumentsByContactId, isDocumentUnlocked } = useDocuments()

const contact = computed(() => registry.find(c => c.id === contactId.value))

const goToChat = (id: string) => {
  router.push(`/chat/${id}`)
}

const unlockedMedia = computed(() => {
  // Get all documents for this contact
  const contactDocuments = getDocumentsByContactId(contactId.value)
  
  // Filter only unlocked documents
  return contactDocuments.filter(doc => isDocumentUnlocked(doc.id))
})
</script>

<style scoped lang="scss">
.profile-page {
  flex: 1;
  min-height: 0;
  width: 100%;
  display: flex;
  flex-direction: column;
  background: var(--phone-paper);
  overflow: auto;
  overscroll-behavior: none;
}

.contact-info {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  flex: 1;


}

.avatar {
  width: 40px !important;
  height: 40px !important;
  border-radius: 50%;
  object-fit: cover;
  border: 2px solid rgba(255, 255, 255, 0.3);
}

.contact-details {
  flex: 1;
}

.contact-name {
  font-weight: 600;
  font-size: 1.1rem;
}

.contact-status {
  font-size: 0.8rem;
  opacity: 0.8;
}

.profile-picture-section {
  background: var(--phone-surface);
  padding: 2rem 1rem;
  display: flex;
  justify-content: center;
}

.profile-picture {
  width: 120px !important;
  height: 120px !important;
  border-radius: 50%;
  object-fit: cover;
  border: 3px solid #e0e0e0;
}

.description-section {
  background: var(--phone-surface);
  padding: 1rem;
  border-bottom: 1px solid #e0e0e0;
}

.description-section p {
  margin: 0;
  color: var(--phone-ink);
  line-height: 1.4;
  font-size: 0.95rem;
}

.media-section {
  background: var(--phone-surface);
  padding: 1.5rem;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  flex-shrink: 0;
}

.media-section p {
  margin: 0 0 1rem 0;
  color: var(--phone-muted);
  font-size: .8rem;
}
</style>

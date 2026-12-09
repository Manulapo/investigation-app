<template>
  <button type="button" class="contact-item" :class="{ unread }" @click="$emit('select')">
   <Avatar :src="contact.avatar" :alt="contact.name" class="avatar" />
    <div class="info">
      <p class="name">{{ contact.name }}</p>
      <p class="preview">{{ lastMessage }}</p>
    </div>
    <div class="right-section">
      <span v-if="timestamp" class="time">{{ formattedTime }}</span>
      <span v-if="unread" class="unread-dot" role="img" :aria-label="t('Non letta')"></span>
    </div>
  </button>
</template>

<script setup lang="ts">
import { t } from '../../composables/useLanguage'
import { storyText } from '../../composables/useStoryLanguage'
import { computed, ref, onMounted } from 'vue'
import { format } from 'date-fns'
import { useGameSession } from '../../composables/useGameSession'
import { contactDataMap } from '../../data/contactDataMap'
import Avatar from './Avatar.vue';
import type { Contact, StoryContact } from '../../types'

const props = defineProps<{
  contact: Contact
}>()

defineEmits(['select'])

const { getMessages, hasUnread } = useGameSession()
const unread = computed(() => hasUnread(props.contact.id))
const messages = computed(() => getMessages(props.contact.id))
const contactData = ref<StoryContact | null>(null)

onMounted(() => {
  try {
    const contactFile = props.contact?.file
    if (contactFile) {
      contactData.value = contactDataMap[contactFile]
    }
  } catch (error) {
    console.error('Error loading contact data:', error)
  }
})

const lastMessage = computed(() => {
  if (messages.value.length === 0) {
    // Show initialMessage preview for unopened chats
    const initialMessage = contactData.value?.initialMessage
    const preview = initialMessage ? storyText(initialMessage) : t('Tocca per iniziare')
    return preview.substring(0, 50) + (preview.length > 50 ? '...' : '')
  }
  const last = messages.value[messages.value.length - 1]
  
  // If message has media but no text content
  if (last.media && !last.content && last.media.length > 0) {
    const mediaType = last.media[last.media.length - 1].type
    if (mediaType === 'image') return storyText('📷 Foto')
    if (mediaType === 'pdf') return '📎 File'
    if (mediaType === 'audio') return '🎵 Audio'
    return '📎 File'
  }
  
  const preview = last.sender === 'contact' ? storyText(last.content) : last.content
  return preview.substring(0, 50) + (preview.length > 50 ? '...' : '')
})
const timestamp = computed(() => {
  if (messages.value.length === 0) return null
  return messages.value[messages.value.length - 1].timestamp
})
const formattedTime = computed(() => {
  if (!timestamp.value) return ''
  return format(new Date(timestamp.value), 'HH:mm')
})
</script>

<style scoped lang="scss">
.contact-item {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.65rem 1rem;
  width: 100%;
  min-height: 4.4rem;
  text-align: left;
  border: 0;
  border-bottom: 1px solid var(--phone-line);
  background: var(--phone-surface);
  cursor: pointer;
  transition: background 0.15s;

  &:is(:hover, :active) {
    background: var(--phone-paper);
  }
}

.name-row {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.info {
  flex: 1;
  min-width: 0;
}

.name {
  margin: 0;
  font-weight: 680;
  font-size: 0.95rem;
  color: var(--phone-ink);
}

.preview {
  margin: 0.2rem 0 0 0;
  font-size: 0.8rem;
  color: var(--phone-muted);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.right-section {
  display: flex;
  flex-direction: column;
  align-items: end;
  gap: 0.35rem;
  flex-shrink: 0;
}

.time {
  font-size: 0.75rem;
  color: var(--phone-muted);
}
.unread .name { font-weight: 750; }
.unread .time { color: var(--phone-accent); font-weight: 680; }
.unread-dot { width: 0.55rem; height: 0.55rem; border-radius: 50%; background: var(--phone-accent); }
</style>

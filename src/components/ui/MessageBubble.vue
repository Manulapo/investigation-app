<template>
  <div class="message-row" :class="{ 'is-user': sender === 'user', 'is-contact': sender === 'contact' && !noteText, 'is-note': noteText }">
    <div class="bubble">
      <p v-if="content" class="text">{{ noteText || displayContent }}</p>
      <div v-if="media && media.length > 0" class="media-gallery">
        <div v-for="(item, idx) in media" :key="idx" class="media-item">
          <button v-if="item.type === 'image'" type="button" class="media-button"
            :aria-label="item.alt ? storyText(item.alt) : t('Apri prova')" @click="openFullscreen(item)">
            <img :src="item.src" alt="" class="media-image" />
          </button>
          <div v-else-if="item.type === 'pdf'" class="pdf-container">
            <a :href="item.src" target="_blank" class="pdf-preview">
              <i class="fas fa-file-pdf"></i>
              <span>{{ item.alt ? storyText(item.alt) : t('Documento PDF') }}</span>
              <i class="fas fa-chevron-right"></i>
            </a>
          </div>
          <div v-else-if="item.type === 'audio'" class="pdf-container">
            <a :href="getMediaSrc(item.src, 'audio')" target="_blank" class="pdf-preview">
              <i class="fas fa-music"></i>
              <span>{{ item.alt ? storyText(item.alt) : 'Audio' }}</span>
              <i class="fas fa-chevron-right"></i>
            </a>
          </div>
        </div>
      </div>
      <span v-if="!noteText" class="timestamp">
      <i v-if="sender === 'user'" class="fas fa-check"></i>
      {{ formattedTime }}</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { t } from '../../composables/useLanguage'
import { storyText } from '../../composables/useStoryLanguage'
import { computed } from 'vue'
import { format } from 'date-fns'
import type { Media } from '../../types'

const props = defineProps<{
  content: string
  sender: 'user' | 'contact'
  timestamp: number
  media?: Media[]
}>()

const emit = defineEmits<{
  openFullscreen: [media: { type: 'image'; src: string; alt?: string }]
}>()

const displayContent = computed(() => props.sender === 'contact' ? storyText(props.content) : props.content)
const noteText = computed(() => props.sender === 'contact'
  ? displayContent.value.trim().match(/^\*((?:Nota|Note):[\s\S]+)\*$/i)?.[1]
  : undefined)

const convertGoogleDriveUrl = (url: string): string => {
  // Convert Google Drive view/preview links to streamable format
  const fileIdMatch = url.match(/\/d\/([a-zA-Z0-9-_]+)/)
  if (fileIdMatch) {
    const fileId = fileIdMatch[1]
    // Try using the uc endpoint without export for direct streaming
    return `https://drive.google.com/uc?id=${fileId}`
  }
  return url
}

const getMediaSrc = (src: string, type: string): string => {
  if (type === 'audio' && src.includes('drive.google.com')) {
    return convertGoogleDriveUrl(src)
  }
  return src
}

const formattedTime = computed(() => {
  if (!props.timestamp || isNaN(props.timestamp)) return ''
  const date = new Date(props.timestamp)
  if (isNaN(date.getTime())) return ''
  return format(date, 'HH:mm')
})

function openFullscreen(media: Media) {
  if (media.type === 'image') {
    emit('openFullscreen', {
      type: media.type,
      src: media.src,
      alt: media.alt
    })
  }
}
</script>

<style scoped lang="scss">
.message-row {
  display: flex;
  margin-bottom: 0.5rem;

  &.is-user {
    justify-content: flex-end;
  }

  &.is-contact {
    justify-content: flex-start;
    margin: 0;
  }

  &.is-note {
    justify-content: center;
    margin: 0.25rem 0;
  }
}

.bubble {
  max-width: min(88%, 62ch);
  padding: 0.48rem 0.72rem;
  border-radius: 15px;
  word-wrap: break-word;
  display: flex;
  flex-direction: column;
  gap: 0.15rem;

  .is-user & {
    background: var(--phone-tint);
    color: var(--phone-ink);
    border-bottom-right-radius: 2px;
    box-shadow: 0 1px 1px rgba(0, 0, 0, 0.1);
  }

  .is-contact & {
    background: var(--phone-surface);
    color: var(--phone-ink);
    border-bottom-left-radius: 2px;
    box-shadow: 0 1px 1px rgba(0, 0, 0, 0.1);
  }

  .is-note & {
    max-width: min(80%, 48ch);
    background: #dce2de;
    color: var(--phone-muted);
    text-align: center;
  }
}

.text {
  margin: 0;
  font-size: 0.95rem;
  line-height: 1.45;

  .is-note & {
    font-size: 0.8rem;
    font-style: italic;
  }
}

.media-gallery {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin: 0.5rem 0;
}

.media-item {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.media-button {
  border: 0;
  padding: 0;
  background: transparent;
}

.media-image {
  display: block;
  max-width: 100%;
  max-height: 200px;
  border-radius: 8px;
  object-fit: cover;
  cursor: pointer;
}

.pdf-container {
  margin: 0.5rem 0;
  display: flex;
}

.pdf-preview {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem 1rem;
  background: var(--phone-surface);
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  color: var(--phone-accent);
  text-decoration: none;
  font-size: 0.9rem;
  transition: all 0.2s;
  
  i {
    font-size: 1.2rem;
    color: #e74c3c;
    flex-shrink: 0;
    
    &.fa-chevron-right {
      margin-left: auto;
      font-size: 1rem;
      color: var(--phone-muted);
    }
    
    &.fa-music {
      color: #9b59b6;
    }
  }
}

.media-container {
  margin: 0.5rem 0;
  
  .audio-container {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
    padding: 0.75rem 1rem;
    background: var(--phone-surface);
    border: 1px solid #e0e0e0;
    border-radius: 8px;
    margin: 0.5rem 0;
  }
  
  .audio-player {
    width: 100%;
    height: 32px;
    cursor: pointer;
  }
  
  .audio-label {
    font-size: 0.85rem;
    color: var(--phone-muted);
    font-weight: 500;
  }
}

.timestamp {
  font-size: 0.7rem;
  opacity: 0.6;
  align-self: flex-end;
}
</style>

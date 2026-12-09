<template>
  <div class="grid">
    <div v-for="m in media" :key="m.id" class="evidence-tile">
      <button type="button" class="card" :aria-label="m.alt ? storyText(m.alt) : t('Apri prova')" @click="handleCardClick(m)">
        <div v-if="m.type === 'image'" class="card-image">
          <img :src="m.src" :alt="m.alt ? storyText(m.alt) : ''" />
        </div>
        <div v-else-if="m.type === 'pdf'" class="card-icon">
          <div class="icon-wrapper">
            <i class="fas fa-file-pdf"></i>
            <span v-if="m.alt" class="icon-title">{{ storyText(m.alt) }}</span>
          </div>
        </div>
        <div v-else-if="m.type === 'audio'" class="card-icon">
          <div class="icon-wrapper">
            <i class="fas fa-music"></i>
            <span class="icon-title">{{ m.alt ? storyText(m.alt) : 'Audio' }}</span>
          </div>
        </div>
      </button>
      <button v-if="pinnedIds" type="button" class="pin-button"
        :aria-label="t('Salva prova: {title}', { title: m.alt ? storyText(m.alt) : t('Documento') })" :aria-pressed="pinnedIds.includes(m.id)"
        @click="$emit('toggle-pin', m.id)">
        <Bookmark :size="18" aria-hidden="true" />
      </button>
    </div>
  </div>
  <div v-if="media.length === 0" class="no-media">
    <p>{{ emptyMessage }}</p>
  </div>

  <FullscreenMediaModal :media="fullscreenMedia" :image-element="imageElement"
    :image-transform="imageTransform" :zoom-level="zoomLevel" @close="closeFullscreen"
    @zoom-in="zoomIn" @zoom-out="zoomOut" @reset-zoom="resetZoom" @start-drag="startDrag" />
</template>

<script setup lang="ts">
import { t } from '../../composables/useLanguage'
import { storyText } from '../../composables/useStoryLanguage'
import { Bookmark } from '@lucide/vue'
import FullscreenMediaModal from './FullscreenMediaModal.vue'
import { useImageViewer } from '../../composables/useImageViewer'
import type { Document } from '../../types'

defineProps<{
  media: Document[]
  emptyMessage?: string
  pinnedIds?: string[]
}>()

defineEmits<{ 'toggle-pin': [id: string] }>()

const {
  fullscreenMedia, imageElement, imageTransform, zoomLevel, openFullscreen,
  closeFullscreen, zoomIn, zoomOut, resetZoom, startDrag
} = useImageViewer()

function handleCardClick(media: Document) {
  if (media.type === 'image') openFullscreen(media)
  else window.open(media.src, '_blank', 'noopener')
}
</script>

<style scoped lang="scss">
.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(7rem, 100%), 1fr));
  gap: 0.65rem;
  -webkit-overflow-scrolling: touch;
  align-items: start;
}

.evidence-tile {
  min-width: 0;
  display: grid;
  justify-items: end;
}

.pin-button {
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  border: 0;
  border-radius: 0.6rem;
  background: transparent;
  color: var(--phone-accent);
}

.pin-button[aria-pressed="true"] {
  background: var(--phone-tint);
  svg { fill: currentColor; }
}

.card {
  width: 100%;
  aspect-ratio: 1;
  border-radius: 8px;
  overflow: hidden;
  cursor: pointer;
  padding: 0;
  border: 1px solid var(--phone-line);
  background: var(--phone-surface);
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  transition: transform 0.2s, box-shadow 0.2s;
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 0;
}

.card-image { width: 100%; height: 100%; }

.card-image img {
  object-fit: cover;
  height: 100%;
  width: 100%;
  display: block;
}

.card-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  background: var(--phone-tint);

  .fa-file-pdf {
    color: var(--phone-accent);
  }

  .fa-music {
    color: var(--phone-accent);
  }
}

.icon-wrapper {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
  color: var(--phone-muted);
}

.icon-wrapper i {
  font-size: 2rem;
}

.icon-title {
  font-size: 0.8rem;
  text-align: center;
  max-width: 100%;
  word-wrap: break-word;
}

.no-media {
  text-align: center;
  color: var(--phone-muted);
  font-style: italic;
}

</style>

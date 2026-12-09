<template>
  <div class="documents-page">
    <AppHeader 
      :title="t('Prove del caso')"
      show-left-button
      @left-click="goBack"
    />

    <div class="documents-content">
      <div class="evidence-filters" role="group" :aria-label="t('Filtra le prove')">
        <button type="button" :aria-pressed="!savedOnly" @click="savedOnly = false">{{ t('Tutte') }}</button>
        <button type="button" :aria-pressed="savedOnly" @click="savedOnly = true">{{ t('Salvate') }}</button>
      </div>

      <section class="gallery-section">
        <MediaGrid :media="displayedDocs" :pinned-ids="pinnedDocumentIds" @toggle-pin="togglePin"
          :empty-message="savedOnly ? t('Nessuna prova salvata. Usa il segnalibro su una prova per ritrovarla qui.') : t('Nessuna prova disponibile')" />
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
import { t } from '../composables/useLanguage'
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import MediaGrid from '../components/ui/MediaGrid.vue'
import AppHeader from '../components/layout/AppHeader.vue'
import { useDocuments } from '../composables/useDocuments'

const router = useRouter()
const { visibleDocs, pinnedDocumentIds, togglePin } = useDocuments()
const savedOnly = ref(false)
const displayedDocs = computed(() => savedOnly.value
  ? visibleDocs.value.filter(document => pinnedDocumentIds.value.includes(document.id))
  : visibleDocs.value)

function goBack() {
  router.push('/')
}
</script>

<style scoped lang="scss">
.documents-page {
  flex: 1;
  min-height: 0;
  width: 100%;
  display: flex;
  flex-direction: column;
  background: var(--phone-paper);
  overflow: hidden;
  overscroll-behavior: none;
}

.documents-content {
  flex: 1;
  padding: 1rem;
  overflow-y: auto;
  scrollbar-width: none;
  display: flex;
  flex-direction: column;
  gap: 1rem;
  overscroll-behavior: contain;
  -webkit-overflow-scrolling: touch;
}

.documents-content::-webkit-scrollbar {
  display: none;
}

.evidence-filters {
  display: flex;
  gap: 0.5rem;
}

.evidence-filters button {
  padding: 0.55rem 0.9rem;
  border: 1px solid var(--phone-line);
  border-radius: 2rem;
  background: transparent;
  color: var(--phone-muted);
  font-weight: 650;
}

.evidence-filters button[aria-pressed="true"] {
  color: var(--phone-accent);
  background: var(--phone-tint);
  border-color: transparent;
}

.gallery-section {
  flex-shrink: 0;
}
</style>

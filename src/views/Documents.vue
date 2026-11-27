<template>
  <div class="documents-page">
    <AppHeader 
      title="Prove del caso"
      show-left-button
      left-icon="fas fa-chevron-left"
      @left-click="goBack"
    />

    <div class="documents-content">
      <section class="description-section">
        <p>{{ visibleDocs.length }} documenti disponibili</p>
      </section>

      <section class="gallery-section">
        <MediaGrid :media="visibleDocs" empty-message="Nessun documento disponibile" />
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router'
import MediaGrid from '../components/ui/MediaGrid.vue'
import AppHeader from '../components/layout/AppHeader.vue'
import { useDocuments } from '../composables/useDocuments'

const router = useRouter()
const { visibleDocs } = useDocuments()

function goBack() {
  router.push('/')
}
</script>

<style scoped lang="scss">
.documents-page {
  flex: 1;
  min-height: 0;
  width: 100%;
  width: 100%;
  display: flex;
  flex-direction: column;
  background: var(--phone-paper);
  color: black;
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

.description-section p {
  margin: 0;
  color: var(--phone-muted);
  font-size: 0.9rem;
}

.gallery-section {
  flex-shrink: 0;
}
</style>

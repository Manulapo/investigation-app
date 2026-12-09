<template>
  <header class="app-header">
    <!-- Back Button -->
    <button v-if="showLeftButton" class="left-btn" :aria-label="t('Indietro')" @click="$emit('left-click')">
      <ChevronLeft :size="20" aria-hidden="true" />
    </button>

    <!-- Title or Custom Content -->
    <div v-if="$slots.default" class="header-content">
      <slot></slot>
    </div>
    <h2 v-else-if="title" class="header-title">{{ title }}</h2>

    <!-- Hint Button (Bulb Icon) -->
    <button 
      v-if="showHintButton" 
      class="hint-btn" 
      :class="{ disabled: !hintEnabled }"
      :disabled="!hintEnabled"
      @click="$emit('hint-click')"
      :aria-label="t('Suggerimento')"
      :title="t('Suggerimento')"
    >
      <Lightbulb :size="20" aria-hidden="true" />
    </button>

    <!-- Level Badge (optional) -->
    <div v-if="showLevel" class="level-badge">{{ t('Turno {turn}', { turn: level ?? '' }) }}</div>

    <!-- Right Button (optional) -->
    <button v-if="showRightButton" class="right-btn" @click="$emit('right-click')">
      <i :class="rightIcon"></i>
    </button>
  </header>
</template>

<script setup lang="ts">
import { t } from '../../composables/useLanguage'
import { ChevronLeft, Lightbulb } from '@lucide/vue'
defineProps<{
  title?: string
  showLeftButton?: boolean
  showRightButton?: boolean
  rightIcon?: string
  showLevel?: boolean
  level?: number
  showHintButton?: boolean
  hintEnabled?: boolean
}>()

defineEmits<{
  'left-click': []
  'right-click': []
  'hint-click': []
}>()
</script>

<style scoped>
.app-header {
  display: flex;
  align-items: center;
  gap: 0.55rem;
  width: 100%;
  background: var(--phone-surface);
  border-bottom: 1px solid var(--phone-line);
  padding: 0.4rem 0.75rem;
  flex: none;
  min-height: 3.9rem;
}

.app-header button {
  display: grid;
  place-items: center;
  flex: none;
  width: 2.75rem;
  height: 2.75rem;
  border: 0;
  border-radius: 50%;
  color: var(--phone-accent);
  background: transparent;
}

.app-header button:hover:not(:disabled) { background: var(--phone-raised); }

.app-header button:disabled {
  opacity: 0.45;
}

.header-title {
  margin: 0;
  flex: 1;
  font: 700 1rem/1.2 var(--phone-display);
}

.header-title:first-child {
  padding-inline: 0.5rem;
}

.header-content {
  flex: 1;
  min-width: 0;
}

.level-badge {
  color: var(--phone-accent);
  background: var(--phone-tint);
  padding: 0.35rem 0.65rem;
  border-radius: 1rem;
  font-size: 0.78rem;
  font-weight: 700;
  white-space: nowrap;
}
</style>

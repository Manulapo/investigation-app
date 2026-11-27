<template>
  <header class="app-header">
    <!-- Left Button (Back or Menu) -->
    <button v-if="showLeftButton" class="left-btn" :aria-label="leftIcon?.includes('bars') ? 'Menu' : 'Indietro'" @click="$emit('left-click')">
      <component :is="leftIcon?.includes('bars') ? Menu : ChevronLeft" :size="20" aria-hidden="true" />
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
      aria-label="Suggerimento"
      title="Suggerimento"
    >
      <Lightbulb :size="20" aria-hidden="true" />
    </button>

    <!-- Level Badge (optional) -->
    <div v-if="showLevel" class="level-badge">Turno {{ level }}</div>

    <!-- Right Button (optional) -->
    <button v-if="showRightButton" class="right-btn" @click="$emit('right-click')">
      <i :class="rightIcon"></i>
    </button>
  </header>
</template>

<script setup lang="ts">
import { ChevronLeft, Lightbulb, Menu } from '@lucide/vue'
defineProps<{
  title?: string
  showLeftButton?: boolean
  leftIcon?: string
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
  padding: max(0.55rem, env(safe-area-inset-top)) 0.75rem 0.55rem;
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
  border-radius: 0.65rem;
  color: var(--phone-accent);
  background: var(--phone-tint);
}

.app-header button:disabled {
  opacity: 0.45;
}

.header-title {
  margin: 0;
  flex: 1;
  font: 600 1.28rem/1.1 var(--phone-display);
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

<template>
  <div class="keypad">
    <button v-for="num in 9" :key="num" class="key-btn" @click="$emit('digit', num)">
      <span v-if="num" class="key-content">
        <span class="num">{{ num }}</span>
      </span>
      <span v-else>{{ num }}</span>
    </button>
    <button class="key-btn clear-btn" aria-label="Cancella cifra" @click="$emit('clear')">
      <i class="fas fa-backspace"></i>
    </button>
    <button class="key-btn" @click="$emit('digit', 0)">
      <span class="num">0</span>
    </button>
    <button class="key-btn" :class="actionButtonClass" :aria-label="actionLabel" @click="$emit('action')" :disabled="actionDisabled">
      <i :class="actionIcon"></i>
    </button>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  actionIcon?: string
  actionLabel: string
  actionButtonClass?: string
  actionDisabled?: boolean
}>()

defineEmits<{
  digit: [value: number]
  clear: []
  action: []
}>()

</script>

<style scoped lang="scss">
.keypad {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: clamp(0.5rem, 2.1vh, 1.1rem);
  margin-bottom: 1rem;

  .key-btn {
    width: clamp(48px, 9vh, 68px);
    height: clamp(48px, 9vh, 68px);
    border: none;
    border-radius: 50%;
    background: var(--phone-tint);
    font-size: 1.5rem;
    font-weight: 400;
    cursor: pointer;
    transition: all 0.2s;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-direction: column;
    color: #333;
    line-height: 1;

    &:active {
      transform: scale(0.95);
    }

    .key-content {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;

      .letters {
        font-size: 0.65rem;
        margin-top: 2px;
        opacity: 0.6;
        letter-spacing: 1px;
        font-weight: 400;
      }
    }

    i {
      font-size: 1.2rem;
    }

    &.clear-btn {
      background: transparent;
      color: var(--phone-accent);

      &:hover {
        background: var(--phone-tint);
      }
    }

    &.enter-btn {
      background: var(--phone-accent);
      color: white;

      &:hover {
        background: var(--phone-accent-hover);
      }
    }

    &.call-btn {
      background: var(--phone-accent);
      color: white;

      &:hover:not(:disabled) {
        background: var(--phone-accent-hover);
      }

      &:disabled {
        opacity: 0.5;
        cursor: not-allowed;
        background: #cccccc;
      }
    }
  }
}
</style>

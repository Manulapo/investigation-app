<template>
  <div class="keypad" :class="{ dialer: showLetters }">
    <button v-for="num in 9" :key="num" class="key-btn" :aria-label="String(num)" @click="$emit('digit', num)">
      <span class="num">{{ num }}</span>
      <span v-if="showLetters && letters[num]" class="letters" aria-hidden="true">{{ letters[num] }}</span>
    </button>
    <button class="key-btn clear-btn" :aria-label="t('Cancella cifra')" @click="$emit('clear')">
      <i class="fas fa-backspace"></i>
    </button>
    <button class="key-btn zero-btn" @click="$emit('digit', 0)">
      <span class="num">0</span>
    </button>
    <button class="key-btn action-btn" :class="actionButtonClass" :aria-label="actionLabel" @click="$emit('action')" :disabled="actionDisabled">
      <i :class="actionIcon"></i>
    </button>
  </div>
</template>

<script setup lang="ts">
import { t } from '../../composables/useLanguage'
defineProps<{
  actionIcon?: string
  actionLabel: string
  actionButtonClass?: string
  actionDisabled?: boolean
  showLetters?: boolean
}>()

const letters = ['', '', 'ABC', 'DEF', 'GHI', 'JKL', 'MNO', 'PQRS', 'TUV', 'WXYZ']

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
    background: var(--phone-raised);
    font-size: 1.5rem;
    font-weight: 400;
    cursor: pointer;
    transition: transform var(--motion-fast) var(--motion-out), background-color var(--motion-fast) var(--motion-out);
    display: flex;
    align-items: center;
    justify-content: center;
    flex-direction: column;
    color: var(--phone-ink);
    line-height: 1;

    &:active:not(:disabled) {
      transform: scale(0.96);
    }

    i {
      font-size: 1.2rem;
    }

    &.clear-btn {
      background: transparent;
      color: var(--phone-accent);

      &:hover {
        background: var(--phone-raised);
      }
    }

    &.enter-btn {
      background: var(--phone-accent);
      color: var(--phone-on-accent);

      &:hover {
        background: var(--phone-accent-hover);
      }
    }

    &.call-btn {
      background: var(--phone-accent);
      color: var(--phone-on-accent);

      &:hover:not(:disabled) {
        background: var(--phone-accent-hover);
      }

      &:disabled {
        cursor: not-allowed;
        color: var(--phone-muted);
        background: var(--phone-raised);
      }
    }
  }
}

.dialer {
  .key-btn { width: clamp(52px, 9.5vh, 76px); height: clamp(52px, 9.5vh, 76px); }
  .zero-btn { grid-area: 4 / 2; }
  .clear-btn { grid-area: 4 / 3; }
  .action-btn { grid-area: 5 / 2; }
}

.letters {
  color: var(--phone-muted);
  font-size: 0.65rem;
  font-weight: 680;
  letter-spacing: 0.12em;
  margin-top: 0.22rem;
}
</style>

<template>
  <div class="typing-indicator" role="status" aria-label="sta scrivendo...">
    <span v-for="dot in 3" :key="dot" class="typing-dot" aria-hidden="true"></span>
  </div>
</template>

<style scoped lang="scss">
.typing-indicator {
  display: flex;
  align-items: center;
  gap: 0.25rem;
  width: fit-content;
  padding: 0.7rem 0.85rem;
  margin-top: 0.7rem;
  border-radius: 12px;
  border-bottom-left-radius: 2px;
  background: var(--phone-surface);
  box-shadow: 0 1px 1px rgba(0, 0, 0, 0.1);
}

.typing-dot {
  width: 0.4rem;
  height: 0.4rem;
  border-radius: 50%;
  background: var(--phone-muted);
  animation: typing-pulse 1.2s infinite ease-in-out;

  &:nth-child(2) {
    animation-delay: 0.15s;
  }

  &:nth-child(3) {
    animation-delay: 0.3s;
  }
}

@keyframes typing-pulse {
  0%,
  60%,
  100% {
    opacity: 0.45;
    transform: translateY(0);
  }

  30% {
    opacity: 1;
    transform: translateY(-0.2rem);
  }
}

@media (prefers-reduced-motion: reduce) {
  .typing-dot {
    animation: none;
    opacity: 0.8;
  }
}
</style>

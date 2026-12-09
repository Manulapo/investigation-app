<template>
    <div class="input-section">
        <p class="turn-label">{{ t('Turno {turn}', { turn }) }}</p>
        <div class="input-area">
            <input v-model="inputValue" :disabled="isCooldown || disabled" class="input-field" :aria-label="t('Risposta all’enigma')" :placeholder="t('Scrivi la risposta')"
                @keyup.enter="handleSend" />
            <button :disabled="!inputValue.trim() || isCooldown || isBusy || disabled" class="send-btn" :aria-label="t('Invia risposta')" @click="handleSend"><Send :size="19" aria-hidden="true" /></button>
        </div>
        <p v-if="isCooldown" class="cooldown-msg">{{ t('Attendi {seconds} s prima di riprovare', { seconds: cooldownCountdown }) }}</p>
    </div>
</template>

<script setup lang="ts">
import { t } from '../../composables/useLanguage'
import { Send } from '@lucide/vue'
import { ref } from 'vue'

const props = defineProps<{
    turn: number
    isCooldown: boolean
    isBusy?: boolean
    cooldownCountdown: number
    disabled?: boolean
}>()

const emit = defineEmits<{
    send: [message: string]
}>()

const inputValue = ref('')

const handleSend = () => {
    if (!inputValue.value.trim() || props.isCooldown || props.isBusy || props.disabled) return

    const message = inputValue.value.trim()
    inputValue.value = ''
    emit('send', message)
}
</script>

<style scoped lang="scss">
.input-section {
    flex-shrink: 0;
    background: transparent;
    padding-bottom: max(0.55rem, env(safe-area-inset-bottom));
    position: relative;
    z-index: 100;
}

.turn-label {
    margin: 0.2rem 1rem 0.35rem;
    color: var(--phone-muted);
    font-size: 0.8rem;
    font-weight: 650;
}

.input-area {
    display: flex;
    gap: 0.5rem;
    padding: 0.25rem 0.65rem;
    align-items: flex-end;
}

.input-field {
    flex: 1;
    padding: 0.65rem 1rem;
    border: 1px solid var(--phone-line);
    border-radius: 1.5rem;
    min-width: 0;
    min-height: 44px;
    font-size: 1rem;
    outline: none;
    background: var(--phone-surface);
    color: var(--phone-ink);
    box-shadow: 0 2px 6px #17252014;
    transition: border-color 0.2s;
    resize: none;
    max-height: 100px;

    &::placeholder { color: var(--phone-muted); }

    &:focus {
        border-color: var(--phone-accent);
        background: var(--phone-surface);
    }

    &:disabled {
        opacity: 0.65;
        cursor: not-allowed;
    }
}

.send-btn {
    width: 44px;
    height: 44px;
    padding: 0;
    background: var(--phone-accent);
    color: var(--phone-on-accent);
    border: none;
    border-radius: 50%;
    font-size: 1rem;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: background-color var(--motion-fast) var(--motion-out), transform var(--motion-fast) var(--motion-out);
    flex-shrink: 0;

    &:hover:not(:disabled) {
        background: var(--phone-accent-hover);
    }

    &:active:not(:disabled) {
        transform: scale(0.96);
    }

    &:disabled {
        background: var(--phone-raised);
        color: var(--phone-muted);
        cursor: not-allowed;
    }
}

.cooldown-msg {
    text-align: center;
    color: var(--phone-warning);
    font-size: 0.8rem;
    margin: 0;
    padding: 0.5rem 0.75rem;
    background: var(--phone-paper);
}
</style>

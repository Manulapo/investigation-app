<template>
    <div class="input-section">
        <div class="input-area">
            <input v-model="inputValue" :disabled="isCooldown" class="input-field" aria-label="Risposta all’enigma" :placeholder="`T${turn}: risposta`"
                @keyup.enter="handleSend" />
            <button :disabled="!inputValue.trim() || isCooldown || isBusy || disabled" class="send-btn" aria-label="Invia risposta" @click="handleSend"><Send :size="19" aria-hidden="true" /></button>
        </div>
        <p v-if="isCooldown" class="cooldown-msg">Attendi {{ cooldownCountdown }} s prima di riprovare</p>
    </div>
</template>

<script setup lang="ts">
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
    background: var(--phone-surface);
    border-top: 1px solid var(--phone-line);
    padding-bottom: env(safe-area-inset-bottom);
    position: relative;
    z-index: 100;
}

.input-area {
    display: flex;
    gap: 0.5rem;
    padding: 0.75rem;
    align-items: flex-end;
}

.input-field {
    flex: 1;
    padding: 0.65rem 1rem;
    border: 1px solid #ddd;
    border-radius: 20px;
    min-width: 0;
    min-height: 44px;
    font-size: 1rem;
    outline: none;
    background: var(--phone-paper);
    transition: border-color 0.2s;
    resize: none;
    max-height: 100px;

    &:focus {
        border-color: var(--phone-accent);
        background: var(--phone-surface);
    }

    &:disabled {
        background: #f0f0f0;
        cursor: not-allowed;
    }
}

.send-btn {
    width: 44px;
    height: 44px;
    padding: 0;
    background: var(--phone-accent);
    color: white;
    border: none;
    border-radius: 50%;
    font-size: 1rem;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: background 0.2s;
    flex-shrink: 0;

    &:hover:not(:disabled) {
        background: var(--phone-accent-hover);
    }

    &:active:not(:disabled) {
        transform: scale(0.95);
    }

    &:disabled {
        background: #ccc;
        cursor: not-allowed;
    }
}

.cooldown-msg {
    text-align: center;
    color: #e53935;
    font-size: 0.8rem;
    margin: 0;
    padding: 0.5rem 0.75rem;
    background: #ffebee;
}
</style>

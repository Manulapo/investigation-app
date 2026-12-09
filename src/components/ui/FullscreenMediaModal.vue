<template>
    <dialog ref="dialog" class="fullscreen-modal" :aria-label="t('Visualizzatore prove')" @cancel.prevent="onClose" @click="onClose">
        <div v-if="media" class="fullscreen-content" @click.stop>
            <img v-if="media.type === 'image'" ref="imageElement" :src="media.src" :alt="media.alt ? storyText(media.alt) : 'Media'"
                class="fullscreen-image" :style="imageTransform" @mousedown="onStartDrag" @touchstart="onStartDrag" />
            <button autofocus class="close-btn" :aria-label="t('Chiudi prova')" @click="onClose">×</button>

            <!-- Zoom Controls Footer -->
            <div class="zoom-controls">
                <button :aria-label="t('Riduci')" @click="onZoomOut" :disabled="zoomLevel <= 1">
                    <i class="fas fa-minus"></i>
                </button>
                <span class="zoom-level">{{ Math.round(zoomLevel * 100) }}%</span>
                <button :aria-label="t('Ingrandisci')" @click="onZoomIn" :disabled="zoomLevel >= 4">
                    <i class="fas fa-plus"></i>
                </button>
                <button :aria-label="t('Ripristina zoom')" @click="onResetZoom">
                    <i class="fas fa-undo"></i>
                </button>
            </div>
        </div>
    </dialog>
</template>

<script setup lang="ts">
import { t } from '../../composables/useLanguage'
import { storyText } from '../../composables/useStoryLanguage'
import { nextTick, ref, watch } from 'vue'
import type { FullscreenMediaModalEmits, FullscreenMediaModalProps } from '../../types'

const props = defineProps<FullscreenMediaModalProps>()
const emit = defineEmits<FullscreenMediaModalEmits>()

const dialog = ref<HTMLDialogElement | null>(null)
watch(() => props.media, async media => {
    await nextTick()
    if (media && !dialog.value?.open) dialog.value?.showModal()
    if (!media) dialog.value?.close()
})

const onClose = () => emit('close')
const onZoomIn = () => emit('zoom-in')
const onZoomOut = () => emit('zoom-out')
const onResetZoom = () => emit('reset-zoom')
const onStartDrag = (e: MouseEvent | TouchEvent) => emit('start-drag', e)
</script>

<style scoped lang="scss">
.fullscreen-modal {
    position: fixed;
    margin: 0;
    padding: 0;
    border: 0;
    max-width: none;
    max-height: none;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: var(--phone-dark);
    align-items: center;
    justify-content: center;
    z-index: 2000;
}

.fullscreen-modal[open] { display: flex; }

.fullscreen-modal :focus-visible { outline-color: white; }

.fullscreen-content {
    position: relative;
    width: 90vw;
    height: 90dvh;
    display: flex;
    align-items: center;
    justify-content: center;
}

.fullscreen-image {
    max-width: 90vw;
    max-height: 90dvh;
    width: auto;
    height: auto;
    object-fit: contain;
    display: block;
    touch-action: none;
    user-select: none;
    -webkit-user-drag: none;
}

.fullscreen-image:active {
    cursor: grabbing !important;
}

.zoom-controls {
    position: absolute;
    bottom: 20px;
    left: 50%;
    transform: translateX(-50%);
    display: flex;
    align-items: center;
    gap: 1rem;
    background: var(--phone-dark);
    padding: 0.75rem 1.5rem;
    border-radius: 50px;
    z-index: 2001;
}

.zoom-controls button {
    background: rgba(255, 255, 255, 0.2);
    border: none;
    color: white;
    width: 36px;
    height: 36px;
    border-radius: 50%;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: background 0.2s;
}

.zoom-controls button:hover:not(:disabled) {
    background: rgba(255, 255, 255, 0.3);
}

.zoom-controls button:disabled {
    opacity: 0.4;
    cursor: not-allowed;
}

.zoom-controls .zoom-level {
    color: white;
    font-size: 0.9rem;
    min-width: 50px;
    text-align: center;
}

.close-btn {
    position: absolute;
    top: -40px;
    right: 0;
    background: none;
    border: none;
    color: white;
    font-size: 2rem;
    cursor: pointer;
    padding: 0.5rem;
}
</style>

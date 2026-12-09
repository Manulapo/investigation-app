<template>
  <div class="chat-room">
    <!-- Chat Header -->
    <AppHeader show-left-button :show-hint-button="canAnswer" :hint-enabled="isHintAvailable"
      @left-click="goBack" @hint-click="requestHint">
      <router-link :to="`/profile/${contactId}`" class="contact-info">
        <Avatar :src="contact?.avatar!" :alt="contact?.name" class="avatar" />
        <div class="contact-details">
          <div class="contact-name">{{ contact?.name }}</div>
        </div>
      </router-link>
    </AppHeader>

    <!-- Messages -->
    <div class="messages-area" ref="messagesContainer">
      <div v-if="displayedMessages.length === 0 && !isTyping" class="empty-state">
        <p>{{ t('Ancora nessun messaggio') }}</p>
      </div>
      <TransitionGroup name="arrival" tag="div" class="message-stack">
        <MessageBubble v-for="msg in displayedMessages" :key="msg.id" :content="msg.content" :sender="msg.sender"
          :timestamp="msg.timestamp" :media="msg.media" @openFullscreen="openFullscreen" />
      </TransitionGroup>
      <TypingIndicator v-if="isTyping" />
    </div>

    <!-- Input -->
    <p v-if="state.completed && !isTyping" class="case-status" role="status">{{ t('Caso chiuso') }}</p>
    <ChatInput v-else :key="`${contactId}:${currentTurn}`" :turn="currentTurn" :is-cooldown="canAnswer && isCooldown" :is-busy="isMessageSending" :cooldown-countdown="cooldownCountdown"
      @send="handleSendMessage" :disabled="!canAnswer || isTyping" />

    <!-- Fullscreen Media Modal -->
    <FullscreenMediaModal :media="fullscreenMedia" :image-element="imageElement" :image-transform="imageTransform"
      :zoom-level="zoomLevel" @close="closeFullscreen" @zoom-in="zoomIn" @zoom-out="zoomOut" @reset-zoom="resetZoom"
      @start-drag="startDrag" />
  </div>
</template>

<script setup lang="ts">
import { t } from '../composables/useLanguage'
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import AppHeader from '../components/layout/AppHeader.vue'
import Avatar from '../components/ui/Avatar.vue'
import ChatInput from '../components/ui/ChatInput.vue'
import FullscreenMediaModal from '../components/ui/FullscreenMediaModal.vue'
import MessageBubble from '../components/ui/MessageBubble.vue'
import TypingIndicator from '../components/ui/TypingIndicator.vue'
import { useGameSession } from '../composables/useGameSession'
import { useImageViewer } from '../composables/useImageViewer'
import { createSubmissionGate } from '../utils/submissionGate'
import registry from '../data/registry.json'


const props = defineProps<{ id: string }>()

const router = useRouter()
const {
  state,
  getMessages,
  initializeContact,
  submitAnswer,
  useHint,
  getPuzzleForTurn,
  getPuzzleStatus,
  getUsedHintsForPuzzle,
  markContactRead,
  getLockedUntil
} = useGameSession()
const { fullscreenMedia, imageElement, imageTransform, openFullscreen, closeFullscreen, zoomIn, zoomOut, resetZoom, startDrag, zoomLevel } = useImageViewer()

const isTyping = ref(false)
const messagesContainer = ref<HTMLElement | null>(null)
const cooldownCountdown = ref(0)
const reactiveTimer = ref(0)
const isMessageSending = ref(false)
const submissionGate = createSubmissionGate()
const baseTypingDelayMs = 900
const typingDelayPerWordMs = 180
let cooldownInterval: ReturnType<typeof setInterval> | null = null

const contactId = computed(() => props.id)
const contact = computed(() => registry.find(c => c.id === contactId.value))
const messages = computed(() => getMessages(contactId.value))
const visibleMessageCount = ref<number | null>(null)
const displayedMessages = computed(() => visibleMessageCount.value === null
  ? messages.value
  : messages.value.slice(0, visibleMessageCount.value))
let typingTimer: ReturnType<typeof setTimeout> | undefined
const currentTurn = computed(() => state.currentGlobalTurn)

const currentPuzzle = computed(() => {
  return getPuzzleForTurn(contactId.value, currentTurn.value)
})

const canAnswer = computed(() => Boolean(currentPuzzle.value && !state.completed &&
  contact.value && contact.value.visibleAtTurn <= currentTurn.value &&
  (!contact.value.phoneNumber || state.phoneUnlockedContacts.includes(contactId.value))))

const isHintAvailable = computed(() => {
  if (!canAnswer.value || isTyping.value || !currentPuzzle.value || !currentPuzzle.value.hints || currentPuzzle.value.hints.length === 0) {
    return false
  }
  const usedHints = getUsedHintsForPuzzle(contactId.value, currentTurn.value)
  return usedHints < currentPuzzle.value.hints.length
})

const isCooldown = computed(() => {
  reactiveTimer.value
  const status = getPuzzleStatus(contactId.value, currentTurn.value)
  if (!status || !status.lockedUntil) return false
  return Date.now() < status.lockedUntil
})

const requestHint = () => {
  if (!isHintAvailable.value || !currentPuzzle.value) return

  useHint(contactId.value, currentTurn.value)
  scrollToBottom()
}

const updateCooldownTimer = () => {
  const key = `${contactId.value}_${currentTurn.value}`
  const until = getLockedUntil(key)
  cooldownCountdown.value = until ? Math.max(0, Math.ceil((until - Date.now()) / 1000)) : 0
}

const scrollToBottom = async () => {
  await nextTick()
  if (messagesContainer.value) {
    messagesContainer.value.scrollTop = messagesContainer.value.scrollHeight
  }
}

const goBack = () => {
  router.push('/')
}

const handleAutoSolve = async (event: Event) => {
  const answer = (event as CustomEvent<{ answer?: unknown }>).detail?.answer
  if (typeof answer !== 'string' || !answer.trim()) return

  await handleSendMessage(answer)
}

const handleSendMessage = (userMsg: string) => {
  const submittedContactId = contactId.value

  if (!canAnswer.value || !userMsg.trim() || isCooldown.value || !submissionGate.tryStart()) return

  isMessageSending.value = true

  const firstNewMessage = messages.value.length
  submitAnswer(submittedContactId, `T${currentTurn.value}: ${userMsg}`, userMsg)
  const userMessageIndex = messages.value.findIndex((message, index) =>
    index >= firstNewMessage && message.sender === 'user')
  const firstReply = userMessageIndex === -1 ? firstNewMessage : userMessageIndex + 1
  revealReplies(firstReply)
}

function revealReplies(index: number) {
  const message = messages.value[index]
  if (!message) {
    stopTyping()
    return
  }

  visibleMessageCount.value = index
  isTyping.value = true
  scrollToBottom()
  const wordCount = message.content.match(/\S+/g)?.length ?? 0
  const delay = baseTypingDelayMs + wordCount * typingDelayPerWordMs
  typingTimer = setTimeout(() => revealReplies(index + 1), delay)
}

function stopTyping() {
  clearTimeout(typingTimer)
  visibleMessageCount.value = null
  isTyping.value = false
  isMessageSending.value = false
  submissionGate.finish()
  scrollToBottom()
}

watch(() => messages.value.length, () => {
  markContactRead(contactId.value)
  scrollToBottom()
})

watch([contactId, () => state.chatHistories], () => {
  stopTyping()
  initializeContact(contactId.value)
  markContactRead(contactId.value)
}, { immediate: true })

const stopCooldownTimer = () => {
  if (cooldownInterval) {
    clearInterval(cooldownInterval)
    cooldownInterval = null
  }
}

const startCooldownTimer = () => {
  stopCooldownTimer()
  if (!isCooldown.value) {
    cooldownCountdown.value = 0
    return
  }

  updateCooldownTimer()
  cooldownInterval = setInterval(() => {
    reactiveTimer.value = Date.now()
    if (!isCooldown.value) {
      stopCooldownTimer()
      cooldownCountdown.value = 0
    } else {
      updateCooldownTimer()
    }
  }, 100)
}

watch([isCooldown, currentTurn], startCooldownTimer, { immediate: true })


onMounted(() => {
  scrollToBottom()

  window.addEventListener('debug-auto-solve', handleAutoSolve)
})

onUnmounted(() => {
  clearTimeout(typingTimer)
  stopCooldownTimer()
  window.removeEventListener('debug-auto-solve', handleAutoSolve)
})


</script>

<style scoped lang="scss">
.chat-room {
  display: flex;
  flex-direction: column;
  flex: 1;
  min-height: 0;
  width: 100%;
  width: 100%;
  background-color: #e7eee8;
  overflow: hidden;
  overscroll-behavior: none;
}

.contact-info {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  text-decoration: none;
  color: inherit;
  flex: 1;
  min-width: 0;
}

.avatar {
  width: 40px !important;
  height: 40px !important;
  border-radius: 50%;
  object-fit: cover;
  border: 1px solid var(--phone-line);
}

.contact-details {
  flex: 1;
}

.contact-name {
  font-weight: 600;
  font-size: 1rem;
}

.messages-area {
  flex: 1;
  overflow-y: auto;
  padding: 1rem 0.8rem;
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  scrollbar-width: none;
  -ms-overflow-style: none;
  overscroll-behavior: contain;
  -webkit-overflow-scrolling: touch;
}

.message-stack { display: flex; flex-direction: column; gap: 0.25rem; }

.arrival-enter-active {
  transition: opacity 180ms var(--motion-out), translate 180ms var(--motion-out);
}

.arrival-enter-from { opacity: 0; }

@media (prefers-reduced-motion: no-preference) {
  .arrival-enter-from { translate: 0 8px; }
}

.messages-area::-webkit-scrollbar {
  display: none;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  color: var(--phone-muted);
}

</style>

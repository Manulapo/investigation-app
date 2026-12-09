<template>
  <div class="settings">
    <AppHeader :title="t('Impostazioni')" />

    <div class="settings-content">
      <section aria-labelledby="language-heading">
        <h2 id="language-heading">
          <Globe :size="18" aria-hidden="true" /> {{ t('Lingua') }}
        </h2>
        <div class="language-switcher" :class="{ 'english-selected': language === 'en' }"
          role="group" aria-labelledby="language-heading">
          <button type="button" lang="it" :aria-pressed="language === 'it'" @click="language = 'it'">
            Italiano
          </button>
          <button type="button" lang="en" :aria-pressed="language === 'en'" @click="language = 'en'">
            English
          </button>
        </div>
      </section>

      <div class="setting-actions">
        <RouterLink :to="{ name: 'help' }">
          <CircleHelp :size="19" aria-hidden="true" /> {{ t('Guida') }}
          <ChevronRight class="chevron" :size="17" aria-hidden="true" />
        </RouterLink>
        <button type="button" @click="lockPhone">
          <LockKeyhole :size="19" aria-hidden="true" /> {{ t('Blocca telefono') }}
        </button>
        <button v-if="isDev" type="button" :aria-pressed="isDebugPanelOpen" @click="isDebugPanelOpen = !isDebugPanelOpen">
          <Bug :size="19" aria-hidden="true" /> {{ t('Pannello di debug') }}
        </button>
        <button type="button" class="restart" @click="restartCase">
          <RotateCcw :size="19" aria-hidden="true" /> {{ t('Ricomincia il caso') }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { Bug, ChevronRight, CircleHelp, Globe, LockKeyhole, RotateCcw } from '@lucide/vue'
import { useRouter } from 'vue-router'
import AppHeader from '../components/layout/AppHeader.vue'
import { LOCAL_STORAGE_KEYS } from '../composables/constants'
import { isDebugPanelOpen } from '../composables/debugPanel'
import { useGameSession } from '../composables/useGameSession'
import { language, t } from '../composables/useLanguage'

const router = useRouter()
const { resetProgress } = useGameSession()
const isDev = import.meta.env.DEV

function lockPhone() {
  localStorage.setItem(LOCAL_STORAGE_KEYS.chatLocked, 'true')
  localStorage.setItem(LOCAL_STORAGE_KEYS.hasBeenUnlocked, 'true')
  router.push({ name: 'lock' })
}

function restartCase() {
  if (!confirm(t('Sei sicuro di voler resettare il gioco? Tutti i progressi verranno persi.'))) return

  resetProgress()
  lockPhone()
}
</script>

<style scoped>
.settings {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-height: 0;
  background: var(--phone-paper);
}

.settings-content {
  flex: 1;
  overflow: auto;
  padding: 1rem;
}

h2 {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  margin: 0 0 0.65rem;
  font-size: 0.95rem;
}

h2 svg { color: var(--phone-accent); }

.language-switcher {
  position: relative;
  isolation: isolate;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  padding: 0.2rem;
  border-radius: 0.8rem;
  background: var(--phone-raised);
}

.language-switcher::before {
  content: '';
  position: absolute;
  z-index: -1;
  inset: 0.2rem auto 0.2rem 0.2rem;
  width: calc(50% - 0.2rem);
  border-radius: 0.6rem;
  background: var(--phone-surface);
  transition: transform 240ms var(--motion-out);
}

.language-switcher.english-selected::before { transform: translateX(100%); }

.language-switcher button {
  min-height: 2.75rem;
  border: 0;
  border-radius: 0.6rem;
  background: transparent;
  color: var(--phone-muted);
  font-weight: 650;
  transition: color 160ms var(--motion-out);
}

.language-switcher button[aria-pressed='true'] { color: var(--phone-accent); }

.setting-actions {
  display: grid;
  margin-top: 1.5rem;
  border-top: 1px solid var(--phone-line);
}

.setting-actions :is(a, button) {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  min-height: 3rem;
  padding: 0.55rem 0.25rem;
  border: 0;
  border-bottom: 1px solid var(--phone-line);
  background: transparent;
  color: var(--phone-ink);
  text-align: start;
  font: inherit;
}

.setting-actions :is(a, button):hover { background: var(--phone-raised); }
.setting-actions svg { flex: none; }
.setting-actions .chevron { margin-inline-start: auto; }
.setting-actions .restart { color: var(--phone-warning); }

@media (prefers-reduced-motion: reduce) {
  .language-switcher::before,
  .language-switcher button { transition: none; }
}
</style>

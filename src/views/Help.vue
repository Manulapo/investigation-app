<template>
    <div class="help-page">
    <AppHeader 
      :title="t('Guida al caso')"
      show-left-button
      @left-click="goBack"
    />

    <div class="help-content">
      <section>
        <h2>{{ t('Come Giocare') }}</h2>
        <p>{{ t('Benvenuto nel Progetto Detective! Questo è un gioco di investigazione dove devi risolvere enigmi comunicando con vari contatti.') }}</p>
      </section>

      <section>
        <h2>{{ t('Invio dei Messaggi') }}</h2>
        <p>{{ t('Apri la chat con l’enigma attivo, scrivi la risposta e inviala. Il turno è indicato sopra il campo di risposta.') }}</p>
      </section>

      <section>
        <h2>{{ t('Contatti') }}</h2>
        <p>{{ t('Inizia dalla chat con Robert. Alcuni contatti si sbloccano chiamando i numeri che trovi durante l’indagine.') }}</p>
      </section>

      <section>
        <h2>{{ t('Chiusura del caso') }}</h2>
        <p>{{ t('Rispondi all’ultimo enigma di Rusty per leggere la conclusione. Quando appare «Caso chiuso», puoi rileggere le conversazioni e consultare le prove.') }}</p>
      </section>

      <section>
        <h2>{{ t('Notifiche') }}</h2>
        <p>{{ t('Riceverai notifiche quando nuovi contatti diventano disponibili o quando ci sono aggiornamenti importanti.') }}</p>
      </section>

      <section>
        <h2>{{ t('Prove e Media') }}</h2>
        <p>{{ t('Risolvendo gli enigmi, sbloccherai prove e media che puoi visualizzare nei profili dei contatti.') }}</p>
      </section>

      <section>
        <h2>{{ t('Suggerimenti') }}</h2>
        <ul>
          <li>{{ t('Presta attenzione alle parole chiave nelle risposte.') }}</li>
          <li>{{ t('Se fai troppi errori, subirai un periodo di attesa.') }}</li>
          <li>{{ t('Tocca il pulsante Suggerimento in alto nella chat per ricevere un indizio.') }}</li>
        </ul>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
import { t } from '../composables/useLanguage'
import { useRouter } from 'vue-router'
import AppHeader from '../components/layout/AppHeader.vue'

const router = useRouter()

function goBack() {
  router.push({ name: 'settings' })
}
</script>

<style scoped lang="scss">
.help-page {
  flex: 1;
  min-height: 0;
  width: 100%;
  display: flex;
  flex-direction: column;
  background: var(--phone-paper);
  overflow: hidden;
  overscroll-behavior: none;
}

.help-content {
  flex: 1;
  padding: 1rem;
  overflow-y: auto;
  scrollbar-width: none;
  overscroll-behavior: contain;
  -webkit-overflow-scrolling: touch;
}

.help-content::-webkit-scrollbar {
  display: none;
}

.help-content section {
  padding: 1rem clamp(0.25rem, 4vw, 1.5rem);
  border-bottom: 1px solid var(--phone-line);
}

.help-content h2 {
  margin-top: 0;
  color: var(--phone-accent);
  font: 600 1.25rem/1.2 var(--phone-display);
}
.help-content p {
  margin: 0.5rem 0;
  line-height: 1.4;
}

.help-content ul {
  margin: 0.5rem 0;
  padding-left: 1.5rem;
}

.help-content li {
  margin: 0.25rem 0;
}

code {
  background: var(--phone-raised);
  padding: 0.2rem 0.4rem;
  border-radius: 4px;
  font-family: monospace;
  font-size: 0.9rem;
}

</style>

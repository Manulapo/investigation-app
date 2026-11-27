<template>
    <div class="help-page">
    <AppHeader 
      title="Guida al caso"
      show-left-button
      left-icon="fas fa-chevron-left"
      @left-click="goBack"
    />

    <div class="help-content">
      <section>
        <h2>Come Giocare</h2>
        <p>Benvenuto nel Progetto Detective! Questo è un gioco di investigazione dove devi risolvere enigmi comunicando con vari contatti.</p>
      </section>

      <section>
        <h2>Invio dei Messaggi</h2>
        <p>Per rispondere agli enigmi, usa il formato:</p>
        <code>T{N}: la tua risposta</code>
        <p>Dove {N} è il numero del turno (es: T1, T2, T3).</p>
      </section>

      <section>
        <h2>Contatti</h2>
        <p>Inizia dalla chat con Robert. Alcuni contatti si sbloccano chiamando i numeri che trovi durante l’indagine.</p>
      </section>

      <section>
        <h2>Chiusura del caso</h2>
        <p>Rispondi all’ultimo enigma di Rusty per leggere la conclusione. Quando appare «Caso chiuso», puoi rileggere le conversazioni e consultare le prove.</p>
      </section>

      <section>
        <h2>Notifiche</h2>
        <p>Riceverai notifiche quando nuovi contatti diventano disponibili o quando ci sono aggiornamenti importanti.</p>
      </section>

      <section>
        <h2>Prove e Media</h2>
        <p>Risolvendo gli enigmi, sbloccherai prove e media che puoi visualizzare nei profili dei contatti.</p>
      </section>

      <section>
        <h2>Suggerimenti</h2>
        <ul>
          <li>Presta attenzione alle parole chiave nelle risposte.</li>
          <li>Se fai troppi errori, subirai un periodo di attesa.</li>
          <li>Tocca il pulsante Suggerimento in alto nella chat per ricevere un indizio.</li>
        </ul>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router'
import AppHeader from '../components/layout/AppHeader.vue'

const router = useRouter()

function goBack() {
  router.push('/')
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
  background: #f0f0f0;
  padding: 0.2rem 0.4rem;
  border-radius: 4px;
  font-family: monospace;
  font-size: 0.9rem;
}

</style>

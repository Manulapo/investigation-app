<template>
  <transition name="fade-page" appear>
    <div class="help-page">
    <AppHeader 
      title="Guida al Gioco"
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
        <ul>
          <li><strong>L'Informatore</strong>: Il tuo contatto iniziale anonimo.</li>
          <li><strong>Il Detective</strong>: Un investigatore della polizia.</li>
          <li><strong>Il Risolutore</strong>: L'agente finale che chiude il caso.</li>
        </ul>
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
          <li>Usa la lampadina 💡 nell'header della chat per ricevere suggerimenti.</li>
        </ul>
      </section>
    </div>
  </div>
  </transition>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router'
import AppHeader from '../components/layout/AppHeader.vue'

const router = useRouter()

function goBack() {
  router.back()
}
</script>

<style scoped lang="scss">
.help-page {
  height: calc(100vh - var(--debug-menu-height, 0px));
  display: flex;
  flex-direction: column;
  background: #ece5dd;
  overflow: hidden;
  overscroll-behavior: none;
  touch-action: pan-y;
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
  background: white;
  margin-bottom: 1rem;
  padding: 1rem;
  border-radius: 8px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.help-content h2 {
  margin-top: 0;
  color: #075e54;
  font-size: 1.1rem;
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

/* Page Transitions */
.fade-page-enter-active,
.fade-page-leave-active {
  transition: opacity 0.4s ease, transform 0.4s ease;
}

.fade-page-enter-from {
  opacity: 0;
  transform: translateY(20px);
}

.fade-page-leave-to {
  opacity: 0;
  transform: translateY(-20px);
}
</style>

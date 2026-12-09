import { ref, watch } from 'vue'

const english = {
  "Telefono": "Phone",
  "Prove": "Evidence",
  "Navigazione del telefono": "Phone navigation",
  "Sezione telefono": "Phone section",
  "Tastierino": "Keypad",
  "Storico chiamate": "Call history",
  "Nessuna chiamata effettuata.": "No calls yet.",
  "Numero da chiamare": "Number to call",
  "Componi il numero": "Enter a number",
  "Chiama": "Call",
  "Chiamata in corso…": "Calling…",
  "Annulla chiamata": "Cancel call",
  "Torna al tastierino": "Back to keypad",
  "Chiamata accettata. Reindirizzamento alla chat...": "Call answered. Opening chat…",
  "Numero Inesistente": "Invalid number",
  "Numero inesistente": "Invalid number",
  "Accettata": "Answered",
  "Nessuna risposta": "No answer",
  "Annullata": "Canceled",
  "Componi di nuovo {number}": "Dial {number} again",
  "{name} non risponde": "{name} didn’t answer",
  "Il numero {number} non esiste": "The number {number} doesn’t exist",
  "Cancella cifra": "Delete digit",
  "Impostazioni": "Settings",
  "Blocca telefono": "Lock phone",
  "Guida": "Help",
  "Pannello di debug": "Debug panel",
  "Ricomincia il caso": "Restart case",
  "Lingua": "Language",
  "Indietro": "Back",
  "Suggerimento": "Hint",
  "Turno {turn}": "Turn {turn}",
  "Caso chiuso": "Case closed",
  "Cerca contatti": "Search contacts",
  "Filtra le chat": "Filter chats",
  "Tutte": "All",
  "Non lette": "Unread",
  "Non letta": "Unread",
  "Nessun contatto trovato": "No contacts found",
  "Nessuna chat da leggere": "No unread chats",
  "Nessun contatto disponibile": "No contacts available",
  "Sei sicuro di voler resettare il gioco? Tutti i progressi verranno persi.": "Restart the case? All progress will be lost.",
  "Ancora nessun messaggio": "No messages yet",
  "Prove del caso": "Case evidence",
  "Filtra le prove": "Filter evidence",
  "Salvate": "Saved",
  "Nessuna prova salvata. Usa il segnalibro su una prova per ritrovarla qui.": "No saved evidence. Bookmark an item to find it here.",
  "Nessuna prova disponibile": "No evidence available",
  "Guida al caso": "Case guide",
  "Come Giocare": "How to play",
  "Benvenuto nel Progetto Detective! Questo è un gioco di investigazione dove devi risolvere enigmi comunicando con vari contatti.": "Welcome to Project Detective! Solve puzzles by talking with contacts.",
  "Invio dei Messaggi": "Sending messages",
  "Apri la chat con l’enigma attivo, scrivi la risposta e inviala. Il turno è indicato sopra il campo di risposta.": "Open the chat with the active puzzle, type your answer, and send it. The turn is shown above the answer field.",
  "Contatti": "Contacts",
  "Inizia dalla chat con Robert. Alcuni contatti si sbloccano chiamando i numeri che trovi durante l’indagine.": "Start with Robert’s chat. Call numbers you discover during the investigation to unlock some contacts.",
  "Chiusura del caso": "Closing the case",
  "Rispondi all’ultimo enigma di Rusty per leggere la conclusione. Quando appare «Caso chiuso», puoi rileggere le conversazioni e consultare le prove.": "Answer Rusty’s final puzzle to read the ending. When you see “Case closed,” you can revisit conversations and evidence.",
  "Notifiche": "Notifications",
  "Riceverai notifiche quando nuovi contatti diventano disponibili o quando ci sono aggiornamenti importanti.": "You’ll receive notifications when new contacts become available or there are important updates.",
  "Prove e Media": "Evidence and media",
  "Risolvendo gli enigmi, sbloccherai prove e media che puoi visualizzare nei profili dei contatti.": "Solving puzzles unlocks evidence and media you can view in contact profiles.",
  "Suggerimenti": "Hints",
  "Presta attenzione alle parole chiave nelle risposte.": "Pay attention to keywords in your answers.",
  "Se fai troppi errori, subirai un periodo di attesa.": "Too many incorrect answers will trigger a waiting period.",
  "Tocca il pulsante Suggerimento in alto nella chat per ricevere un indizio.": "Tap Hint at the top of the chat to get a clue.",
  "Codice di accesso": "Passcode",
  "Inserisci le cinque cifre per sbloccare il telefono": "Enter the five digits to unlock the phone",
  "Sblocca": "Unlock",
  "Il codice deve essere di 5 cifre": "The passcode must be five digits",
  "Codice errato": "Incorrect passcode",
  "Nessun media": "No media",
  "Risposta all’enigma": "Puzzle answer",
  "Scrivi la risposta": "Type your answer",
  "Invia risposta": "Send answer",
  "Attendi {seconds} s prima di riprovare": "Wait {seconds} seconds before trying again",
  "Tocca per iniziare": "Tap to start",
  "Visualizzatore prove": "Evidence viewer",
  "Chiudi prova": "Close evidence",
  "Riduci": "Zoom out",
  "Ingrandisci": "Zoom in",
  "Ripristina zoom": "Reset zoom",
  "Apri prova": "Open evidence",
  "Salva prova: {title}": "Save evidence: {title}",
  "Documento": "Document",
  "Documento PDF": "PDF document",
  "sta scrivendo...": "is typing…",
  "Il caso Ombra è stato aggiornato. I progressi precedenti sono stati azzerati e il caso riparte dall’inizio.": "The Ombra case has been updated. Previous progress was reset and the case starts over.",
  "Ho capito": "Got it"
} as const

const storageKey = 'project_detective_language'
type Language = 'it' | 'en'

function savedLanguage(): Language {
  try {
    return localStorage.getItem(storageKey) === 'en' ? 'en' : 'it'
  } catch {
    return 'it'
  }
}

export const language = ref<Language>(savedLanguage())

watch(language, value => {
  if (typeof document !== 'undefined') document.documentElement.lang = value
  try {
    localStorage.setItem(storageKey, value)
  } catch {
    // The selection still applies for this session.
  }
}, { immediate: true })

export function t(source: keyof typeof english, values: Record<string, string | number> = {}) {
  const message = language.value === 'en' ? english[source] : source
  return message.replace(/\{(\w+)\}/g, (placeholder, key) => String(values[key] ?? placeholder))
}

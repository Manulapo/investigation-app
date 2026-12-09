import { expect, test, type Page } from '@playwright/test'
import registry from '../src/data/registry.json'
import { contactDataMap } from '../src/data/contactDataMap'
import { useAppConfig } from '../src/composables/useAppConfig'
import { LOCAL_STORAGE_KEYS } from '../src/composables/constants'

const { config } = useAppConfig()
const answerInput = (page: Page) => page.getByRole('textbox', { name: 'Risposta all’enigma' })
const contactRow = (page: Page, name: string) => page.getByRole('button').filter({
  has: page.getByText(name, { exact: true })
})

async function dialDigits(page: Page, digits: string) {
  for (const digit of digits) await page.getByRole('button', { name: digit, exact: true }).click()
}

async function unlockPhone(page: Page) {
  await page.goto('./')
  await dialDigits(page, config.lockCode)
  await page.getByRole('button', { name: 'Sblocca', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Chat', exact: true })).toBeVisible()
}

test('switches the interface to English from Settings and remembers the choice', async ({ page }) => {
  await unlockPhone(page)
  await page.getByRole('link', { name: 'Impostazioni' }).click()
  await page.getByRole('button', { name: 'English' }).click()
  await expect(page.getByRole('button', { name: 'English' })).toHaveAttribute('aria-pressed', 'true')
  await expect(page.getByRole('link', { name: 'Settings' })).toHaveAttribute('aria-current', 'page')
  await page.getByRole('link', { name: 'Phone' }).click()
  await page.getByRole('button', { name: 'Call history' }).click()
  await expect(page.getByText('No calls yet.')).toBeVisible()
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  await expect(page.getByRole('button', { name: 'Keypad' })).toHaveAttribute('aria-pressed', 'true')

  await page.getByRole('link', { name: 'Chat' }).click()
  await contactRow(page, 'Robert Redford').click()
  await expect(page.getByText('Welcome. I’m your informant on the Thorne case.')).toBeVisible()
  await expect(page.getByText('Before we begin, I need to know I can trust you.', { exact: false })).toBeVisible()
  await page.getByRole('button', { name: 'Hint', exact: true }).click()
  await expect(page.getByText('Remember, I need a first and last name.')).toBeVisible()
  await page.getByRole('textbox', { name: 'Puzzle answer' }).fill('jerry thompson')
  await page.getByRole('button', { name: 'Send answer' }).click()
  await expect(page.getByText('That’s right. Let’s move on.')).toBeVisible()
})

test('keeps call history after reload and lets the player redial', async ({ page }) => {
  const number = '000'
  await unlockPhone(page)
  await page.getByRole('link', { name: 'Telefono' }).click()
  await page.getByRole('button', { name: 'Storico chiamate' }).click()
  await expect(page.getByText('Nessuna chiamata effettuata.')).toBeVisible()
  await page.getByRole('button', { name: 'Tastierino' }).click()

  await dialDigits(page, number)
  await page.getByRole('button', { name: 'Chiama', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Numero Inesistente' })).toBeVisible()
  await page.reload()
  await page.getByRole('button', { name: 'Storico chiamate' }).click()
  const history = page.getByRole('region', { name: 'Storico chiamate' })
  await expect(history.getByText('Numero inesistente')).toBeVisible()
  await history.getByRole('button', { name: `Componi di nuovo ${number}` }).click()
  await expect(page.getByLabel('Numero da chiamare')).toHaveText(number)

  await page.getByRole('button', { name: 'Chiama', exact: true }).click()
  await page.getByRole('button', { name: 'Annulla chiamata' }).click()
  await page.getByRole('button', { name: 'Storico chiamate' }).click()
  await expect(history.getByRole('listitem').first()).toContainText('Annullata')
  await expect(history.getByRole('listitem')).toHaveCount(2)
})

test('plays the production case from phone unlock to closing dialogue', async ({ page }) => {
  test.setTimeout(120_000)
  await unlockPhone(page)
  await expect(page.getByRole('button', { name: 'Risolvi enigma corrente' })).toHaveCount(0)

  const puzzles = registry.flatMap(contact =>
    (contactDataMap[contact.file].timeline ?? [])
      .filter(event => event.type === 'puzzle')
      .map(event => ({ contact, event }))
  ).sort((a, b) => a.event.turnId! - b.event.turnId!)

  expect(puzzles.map(({ event }) => event.turnId)).toEqual(Array.from({ length: 31 }, (_, i) => i + 1))
  const called = new Set<string>()

  for (const { contact, event } of puzzles) {
    const { turnId, solution } = event
    if (turnId === undefined || !solution?.keywords?.length) {
      throw new Error(`Missing turn or answer for ${contact.id}/${event.id}`)
    }
    const answer = solution.keywords.join(' ')
    await test.step(`Turno ${turnId} · ${contact.name}`, async () => {
      if (contact.phoneNumber && !called.has(contact.id)) {
        await expect(contactRow(page, contact.name)).toHaveCount(0)
        await page.getByRole('link', { name: 'Telefono' }).click()
        await dialDigits(page, contact.phoneNumber)
        await page.getByRole('button', { name: 'Chiama', exact: true }).click()
        called.add(contact.id)
      } else {
        await contactRow(page, contact.name).press('Enter')
      }

      await expect(page.locator('.turn-label').filter({ hasText: new RegExp(`^Turno ${turnId}$`) })).toBeVisible()
      const note = event.preQuestion?.match(/^\*(Nota:.*)\*$/)
      if (note) {
        const noteText = page.getByText(note[1], { exact: true })
        await expect(noteText).toBeVisible()
        await expect(noteText).toHaveCSS('font-style', 'italic')
      }
      await answerInput(page).fill(answer)
      await page.getByRole('button', { name: 'Invia risposta' }).click()
      await expect(page.getByText(answer, { exact: true }).last()).toBeVisible()

      if (turnId === 1) {
        const typing = page.getByRole('status', { name: 'sta scrivendo...' })
        const firstReply = page.getByText('Esatto. Andiamo avanti.', { exact: true })
        const secondReply = page.getByText(/^Colleghi, grazie di essere qui/)
        await expect(typing).toBeVisible()
        await expect(firstReply).toBeVisible()
        await expect(secondReply).toHaveCount(0)
        await expect(typing).toBeVisible()
        await expect(secondReply).toBeVisible()

        // Simulate a save written before evidence pins were introduced.
        await page.evaluate(key => {
          const priorSave = JSON.parse(localStorage.getItem(key)!)
          delete priorSave.pinnedDocumentIds
          localStorage.setItem(key, JSON.stringify(priorSave))
        }, LOCAL_STORAGE_KEYS.save)
        await page.reload()
        await expect(page.getByText(answer, { exact: true }).last()).toBeVisible()
        await expect(answerInput(page)).toBeVisible()
        await expect(answerInput(page)).toBeDisabled()
        await expect(page.getByRole('button', { name: 'Invia risposta' })).toBeDisabled()
        await expect(page.getByText('Nessun enigma attivo in questa chat')).toHaveCount(0)
      }

      if (turnId < 31) {
        await page.getByRole('button', { name: 'Indietro' }).press('Enter')
        await expect(page.locator('.level-badge').filter({ hasText: new RegExp(`^Turno ${turnId + 1}$`) })).toBeVisible()
      }
    })
  }

  expect([...called].sort()).toEqual(['bank', 'edonispharma'])
  const closingLine = "Grazie, detective. Senza di voi non ce l’avrei fatta."
  await expect(page.getByText(closingLine, { exact: true })).toBeVisible({ timeout: 45_000 })
  await expect(page.getByText('Caso chiuso', { exact: true })).toBeVisible()
  await expect(answerInput(page)).toHaveCount(0)
  await page.reload()
  await expect(page.getByText(closingLine, { exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'Indietro' }).press('Enter')
  await expect(page.getByText('Caso chiuso', { exact: true })).toBeVisible()
  for (const contact of registry.filter(contact => called.has(contact.id))) {
    await expect(contactRow(page, contact.name)).toBeVisible()
  }
  await page.getByRole('link', { name: 'Prove' }).click()
  await expect(page.getByRole('button', { name: 'Biglietto Da Rusty', exact: true })).toBeVisible()
  const lateEvidence = page.locator('img[src$="/siero_persiano.jpeg"]')
  await expect(lateEvidence).toBeVisible()
  await expect.poll(() => lateEvidence.evaluate(image => (image as HTMLImageElement).naturalWidth))
    .toBeGreaterThan(0)
})

test('pins unlocked evidence, keeps it after reload, and removes it', async ({ page }) => {
  await unlockPhone(page)
  await page.getByRole('link', { name: 'Prove' }).click()
  const saved = page.getByRole('button', { name: 'Salvate', exact: true })
  const pin = page.getByRole('button', { name: 'Salva prova: Rapporto Preliminare' })

  await saved.click()
  await expect(page.getByText(/Nessuna prova salvata/)).toBeVisible()
  await page.getByRole('button', { name: 'Tutte', exact: true }).click()
  await pin.click()
  await expect(pin).toHaveAttribute('aria-pressed', 'true')
  await page.reload()
  await saved.click()
  await expect(pin).toHaveAttribute('aria-pressed', 'true')
  await expect(page.getByRole('button', { name: 'Foto Scena Crimine', exact: true })).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Biglietto Da Rusty', exact: true })).toHaveCount(0)
  await pin.click()
  await expect(page.getByText(/Nessuna prova salvata/)).toBeVisible()
})

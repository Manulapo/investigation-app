import { existsSync } from 'node:fs'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import documents from '../src/data/documents.json'

describe('initial evidence', () => {
  it('uses bundled assets for every initial document', () => {
    const initialDocuments = documents.filter(document => document.initial)

    expect(initialDocuments.length).toBeGreaterThan(0)
    initialDocuments.forEach(document => {
      expect(document.src).not.toMatch(/^https?:\/\//)
      expect(existsSync(resolve('public', document.src.replace('/investigation-app/', '')))).toBe(true)
    })
  })

  it('does not load the icon stylesheet from a remote CDN', () => {
    const indexHtml = readFileSync('index.html', 'utf8')

    expect(indexHtml).not.toContain('cdnjs.cloudflare.com')
  })
})

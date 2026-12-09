import { computed } from 'vue'
import documentData from '../data/documents.json'
import type { Document } from '../types'
import { useSaveManager } from './useSaveManager'

const allDocuments = documentData as Document[]

export function useDocuments() {
  const { state } = useSaveManager()

  const fullDocsList = computed(() => {
    return allDocuments.map(doc => ({
      ...doc,
      unlocked: state.unlockedDocumentIds.includes(doc.id)
    }))
  })

  const visibleDocs = computed(() => {
    return allDocuments.filter(doc =>
      state.unlockedDocumentIds.includes(doc.id)
    )
  })

  function unlockDocuments(ids: string[] | string) {
    if (typeof ids === 'string') {
      ids = [ids]
    }

    ids.forEach(id => {
      if (!isDocumentUnlocked(id)) {
        state.unlockedDocumentIds.push(id)
      }
    })
  }

  function getDocumentById(id: string) {
    return allDocuments.find(doc => doc.id === id)
  }

  function getDocumentsByContactId(contactId: string) {
    return allDocuments.filter(doc => doc.contactId === contactId)
  }

  function isDocumentUnlocked(id: string): boolean {
    return state.unlockedDocumentIds.includes(id)
  }

  function togglePin(id: string) {
    if (!isDocumentUnlocked(id) || !getDocumentById(id)) return
    const index = state.pinnedDocumentIds.indexOf(id)
    if (index === -1) state.pinnedDocumentIds.push(id)
    else state.pinnedDocumentIds.splice(index, 1)
  }

  return {
    pinnedDocumentIds: computed(() => state.pinnedDocumentIds),
    togglePin,
    fullDocsList,
    visibleDocs,
    unlockDocuments,
    getDocumentById,
    getDocumentsByContactId,
    isDocumentUnlocked
  }
}

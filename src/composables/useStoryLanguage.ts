import english from '../data/storyEnglish.json'
import { language } from './useLanguage'

const translations: Readonly<Record<string, string>> = english

export function storyText(source: string) {
  if (language.value === 'en' && Object.hasOwn(translations, source)) {
    return translations[source]
  }
  return source
}

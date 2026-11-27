import { readdirSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { validateStoryData } from '../src/utils/storyValidator.ts'

const contactsDirectory = resolve('src/data/contacts')

// Read all JSON files in the contacts directory and create a map of contact data
const contactDataMap = Object.fromEntries(
  readdirSync(contactsDirectory)
    .filter(fileName => fileName.endsWith('.json'))
    .map(fileName => {
      const contactId = fileName.replace(/\.json$/, '')
      const filePath = resolve(contactsDirectory, fileName)
      return [contactId, JSON.parse(readFileSync(filePath, 'utf8'))]
    })
)

const errors = validateStoryData(contactDataMap)

if (errors.length > 0) {
  console.error('Story validation failed:')
  errors.forEach(error => console.error(`- ${error}`))
  process.exitCode = 1
} else {
  console.log(`Story validation passed (${Object.keys(contactDataMap).length} contacts).`)
}

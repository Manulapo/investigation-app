import { describe, expect, it } from 'vitest'
import { createSubmissionGate } from '../src/utils/submissionGate'

describe('answer submission gate', () => {
  it('allows one in-flight submission and rejects concurrent sends', () => {
    const gate = createSubmissionGate()

    expect(gate.tryStart()).toBe(true)
    expect(gate.tryStart()).toBe(false)

    gate.finish()

    expect(gate.tryStart()).toBe(true)
  })
})

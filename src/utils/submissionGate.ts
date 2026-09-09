export function createSubmissionGate() {
  // Prevent multiple submissions from happening at the same time. This is useful for preventing multiple calls to the same function when a user clicks a button multiple times in quick succession.
  let inFlight = false

  return {
    tryStart() {
      if (inFlight) return false
      inFlight = true
      return true
    },
    finish() {
      inFlight = false
    }
  }
}

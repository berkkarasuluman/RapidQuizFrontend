const STORAGE_KEY = 'rapid_quiz_device_fp'
let memoryFingerprint = ''

function createUuid() {
  if (typeof globalThis.crypto !== 'undefined' && typeof globalThis.crypto.randomUUID === 'function') {
    return globalThis.crypto.randomUUID()
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (char) => {
    const rand = (Math.random() * 16) | 0
    const value = char === 'x' ? rand : (rand & 0x3) | 0x8
    return value.toString(16)
  })
}

export function getClientFingerprint() {
  try {
    if (typeof globalThis.localStorage !== 'undefined') {
      const existing = globalThis.localStorage.getItem(STORAGE_KEY)
      if (existing && existing.length >= 8) {
        return existing
      }
      const created = createUuid()
      globalThis.localStorage.setItem(STORAGE_KEY, created)
      return created
    }
  } catch {
    // localStorage may be blocked in private browsing or restricted contexts
  }

  if (!memoryFingerprint) {
    memoryFingerprint = createUuid()
  }
  return memoryFingerprint
}

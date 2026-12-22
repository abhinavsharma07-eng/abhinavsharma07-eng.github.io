export const REPO_OWNER = 'abhinavsharma07-eng'
export const REPO_NAME = 'abhinavsharma07-eng.github.io'
export const DATA_FILE_PATH = 'src/data/portfolioData.json'
export const REPO_BRANCH = 'main'

export function isValidUrl(raw) {
  if (typeof raw !== 'string') return false
  const value = raw.trim()
  if (!value) return false
  if (value.startsWith('mailto:')) {
    return /^mailto:[^\s@]+@[^\s@]+\.[^\s@]+$/i.test(value)
  }
  try {
    const parsed = new URL(value)
    return parsed.protocol === 'https:' || parsed.protocol === 'http:'
  } catch {
    return false
  }
}

export function sanitizeUrl(raw) {
  if (typeof raw !== 'string') return '#'
  const value = raw.trim()
  if (!value) return '#'
  if (value.startsWith('/') || value.startsWith('#')) return value
  return isValidUrl(value) ? value : '#'
}

export function utf8ToBase64(text) {
  const bytes = new TextEncoder().encode(text)
  let binary = ''
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i])
  }
  return btoa(binary)
}

export function base64ToUtf8(base64) {
  const cleaned = base64.replace(/\s+/g, '')
  const binary = atob(cleaned)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i)
  }
  return new TextDecoder().decode(bytes)
}

export function cloneData(data) {
  return JSON.parse(JSON.stringify(data))
}

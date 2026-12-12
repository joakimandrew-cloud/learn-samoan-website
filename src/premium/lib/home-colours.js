export const HOME_COLOUR_STORAGE_KEY = 'ls-home-colour'
export const DEFAULT_HOME_COLOUR = 'navy'

export const HOME_COLOURS = Object.freeze([
  { id: 'navy', label: 'Navy' },
  { id: 'black', label: 'Charcoal and cream' },
  { id: 'blue', label: 'Light blue' },
  { id: 'white', label: 'Black and white' },
])

const HOME_COLOUR_IDS = new Set(HOME_COLOURS.map(colour => colour.id))

export function isHomeColour(value) {
  return HOME_COLOUR_IDS.has(value)
}

export function readHomeColour(storage) {
  try {
    const browserStorage = storage ?? (typeof window === 'undefined' ? null : window.localStorage)
    const saved = browserStorage?.getItem(HOME_COLOUR_STORAGE_KEY)
    return isHomeColour(saved) ? saved : DEFAULT_HOME_COLOUR
  } catch {
    return DEFAULT_HOME_COLOUR
  }
}

export function saveHomeColour(colour, storage) {
  if (!isHomeColour(colour)) return false

  try {
    const browserStorage = storage ?? (typeof window === 'undefined' ? null : window.localStorage)
    if (!browserStorage) return false
    browserStorage.setItem(HOME_COLOUR_STORAGE_KEY, colour)
    return true
  } catch {
    return false
  }
}

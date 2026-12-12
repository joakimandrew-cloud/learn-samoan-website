import { CHAPTER_COUNT } from '@app/lib/course.js'
import { validLesson } from './progress-migration.js'

export const CHAPTER_READING_KEY = 'ls-chapter-reading-v1'
export const CHAPTER_READING_EVENT = 'ls-chapter-reading'

export function readingStorage() {
  try { return globalThis.window?.localStorage ?? null } catch { return null }
}

const validAnchor = value => typeof value === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value)

export function readChapterReading(storage = readingStorage()) {
  try {
    const saved = JSON.parse(storage?.getItem(CHAPTER_READING_KEY) || 'null')
    if (saved?.version !== 1) return null
    const chapters = {}
    for (const [key, entry] of Object.entries(saved.chapters || {})) {
      const chapter = validLesson(key)
      if (!chapter || !Number.isInteger(entry?.reached) || entry.reached < 0) continue
      chapters[chapter] = { reached: entry.reached, at: validAnchor(entry.at) ? entry.at : null }
    }
    const ref = validLesson(saved.reference?.chapter)
    const reference = ref && validAnchor(saved.reference?.at) ? { chapter: ref, at: saved.reference.at } : null
    return { version: 1, current: validLesson(saved.current), chapters, reference }
  } catch { return null }
}

function saveReading(previous, next, storage) {
  if (JSON.stringify(previous) === JSON.stringify(next)) return
  try {
    storage?.setItem(CHAPTER_READING_KEY, JSON.stringify(next))
    if (storage && storage === readingStorage()) window.dispatchEvent(new Event(CHAPTER_READING_EVENT))
  } catch { /* Local storage may be unavailable. */ }
}

export function nextUnfinishedChapter(done, after) {
  for (let step = 1; step <= CHAPTER_COUNT; step++) {
    const chapter = (after + step - 1) % CHAPTER_COUNT + 1
    if (!done.has(chapter)) return chapter
  }
  return null
}

export function chapterInOrder(done, current) {
  if (current && !done.has(current)) return current
  return nextUnfinishedChapter(done, current || [...done].at(-1) || 0)
}

export function rememberChapterVisit({ chapter, done, last, detour }, storage = readingStorage()) {
  if (!validLesson(chapter)) return
  const previous = readChapterReading(storage)
  const reading = previous || { version: 1, current: validLesson(last), chapters: {} }
  const current = reading.current
  const following = nextUnfinishedChapter(done, current || [...done].at(-1) || 0)
  // Once the course is underway, opening its next chapter advances the position.
  const advance = !detour && (current || done.size) && chapter === following
  const reference = detour && reading.reference?.chapter === chapter ? reading.reference : null
  saveReading(previous, { ...reading, current: advance ? chapter : current, reference }, storage)
}

export function rememberChapterSection({ chapter, id, index, done, detour }, storage = readingStorage()) {
  const reading = readChapterReading(storage)
  if (!reading || !validLesson(chapter) || !validAnchor(id) || !Number.isInteger(index) || index < 0) return
  // A lookup must never move a course bookmark, even in a future chapter.
  if (detour) {
    saveReading(reading, { ...reading, reference: { chapter, at: id } }, storage)
    return
  }
  const old = reading.chapters[chapter]
  const entry = { reached: Math.max(old?.reached ?? 0, index), at: id }
  // A settled second section makes a normally opened chapter a reading choice.
  const adopt = !done.has(chapter) && index > 0 && (chapter === 1 || reading.current || done.size)
  saveReading(reading, {
    ...reading,
    current: adopt ? chapter : reading.current,
    chapters: { ...reading.chapters, [chapter]: entry },
  }, storage)
}

export function forgetMissingChapterSection(chapter, sections, storage = readingStorage()) {
  const reading = readChapterReading(storage)
  if (!reading) return
  const missing = at => at && !sections.some(section => section.id === at)
  const { chapters, reference } = reading
  const entry = chapters[chapter]
  const clearMain = missing(entry?.at)
  const clearReference = reference?.chapter === chapter && missing(reference.at)
  if (!clearMain && !clearReference) return
  saveReading(reading, {
    ...reading,
    chapters: clearMain ? { ...chapters, [chapter]: { ...entry, at: null } } : chapters,
    reference: clearReference ? null : reference,
  }, storage)
}

export function hasResumeSection(hash, sections) {
  try {
    const id = decodeURIComponent(hash.slice(1))
    return sections.some(section => section.id === id)
  } catch { return false }
}

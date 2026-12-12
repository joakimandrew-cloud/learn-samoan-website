import { useEffect } from 'react'
import { useIsPresent } from 'motion/react'
import { markLessonOpened } from './progress.js'
import { readProgress } from './progress-migration.js'
import {
  forgetMissingChapterSection,
  hasResumeSection,
  readingStorage,
  rememberChapterSection,
  rememberChapterVisit,
} from './chapter-reading-store.js'

export function useChapterReading({ chapter, sections, active, ready, detour = false, resumeHash = '' }) {
  const present = useIsPresent()
  const canRecord = ready && present
  useEffect(() => {
    if (!canRecord) return
    const progress = readProgress(readingStorage())
    rememberChapterVisit({ chapter, last: progress.last, done: new Set(progress.done), detour })
    markLessonOpened(chapter)
  }, [chapter, canRecord, detour])

  useEffect(() => {
    if (!canRecord) return
    forgetMissingChapterSection(chapter, sections)
    if (resumeHash && !hasResumeSection(resumeHash, sections)) window.scrollTo({ top: 0, behavior: 'instant' })
  }, [chapter, canRecord, resumeHash, sections])

  useEffect(() => {
    const index = sections.findIndex(section => section.id === active)
    if (!canRecord || index < 0) return
    let cancelled = false
    let timer
    const schedule = () => {
      if (cancelled) return
      timer = window.setTimeout(() => {
        const { done } = readProgress(readingStorage())
        rememberChapterSection({ chapter, id: active, index, done: new Set(done), detour })
      }, 500)
    }
    // The page's hash scroll waits for fonts. Ignore sections briefly visible before that jump.
    if (resumeHash && document.fonts) document.fonts.ready.then(schedule, schedule)
    else schedule()
    return () => { cancelled = true; window.clearTimeout(timer) }
  }, [chapter, sections, active, canRecord, detour, resumeHash])
}

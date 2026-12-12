import { useEffect, useState } from 'react'
import { CHAPTER_COUNT } from '../../lib/course.js'
import { CHAPTER_READING_EVENT, CHAPTER_READING_KEY, chapterInOrder, readChapterReading } from './chapter-reading-store.js'
import { useProgress } from './progress.js'

export function courseAction({ done, last, reading = null }) {
  // Preserve the previous app's last chapter until a reading position is initialized.
  const current = reading ? reading.current : last
  const address = target => {
    const section = reading?.chapters?.[target]
    const hash = section?.reached > 0 && section.at ? `#${encodeURIComponent(section.at)}` : ''
    return `/chapters/${target}${hash}`
  }
  if (done.size >= CHAPTER_COUNT) {
    const target = current || last || CHAPTER_COUNT
    return { kind: 'review', target, label: `Review Chapter ${target}`, to: `/chapters/${target}` }
  }

  const target = chapterInOrder(done, current)
  const started = current || done.size > 0
  const canContinue = target === current || reading?.chapters?.[target]?.reached > 0
  const kind = started ? (canContinue ? 'resume' : 'next') : 'start'
  const label = `${kind === 'resume' ? 'Continue' : 'Start'} Chapter ${target}`
  const ref = reading?.reference
  const secondary = ref && ref.chapter === last ? '/chapters/' + last + '#' + encodeURIComponent(ref.at) : address(last)
  const other = last && last !== target && !done.has(last)
    ? { target: last, label: `Back to Chapter ${last}`, to: secondary }
    : null
  return { kind, target, label, to: started ? address(target) : `/chapters/${target}`, ...(other && { other }) }
}

export function useCourseAction() {
  const progress = useProgress()
  const [reading, setReading] = useState(readChapterReading)
  useEffect(() => {
    const update = event => {
      if (event.type === 'storage' && event.key !== null && event.key !== CHAPTER_READING_KEY) return
      setReading(readChapterReading())
    }
    window.addEventListener(CHAPTER_READING_EVENT, update)
    window.addEventListener('storage', update)
    return () => {
      window.removeEventListener(CHAPTER_READING_EVENT, update)
      window.removeEventListener('storage', update)
    }
  }, [])
  return courseAction({ ...progress, reading })
}

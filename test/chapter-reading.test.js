import { describe, expect, it } from 'vitest'
import { courseAction } from '../src/premium/lib/course-action.js'
import {
  CHAPTER_READING_KEY, forgetMissingChapterSection, hasResumeSection, readChapterReading,
  rememberChapterSection, rememberChapterVisit,
} from '../src/premium/lib/chapter-reading-store.js'
import { PREMIUM_PROGRESS_KEY, readProgress } from '../src/premium/lib/progress-migration.js'

function setup(done = []) {
  const values = new Map()
  const storage = { getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) }
  const finished = new Set(done)
  let last = null
  return {
    storage,
    visit(chapter, detour = false) {
      rememberChapterVisit({ chapter, last, done: finished, detour }, storage)
      last = chapter
    },
    read(id, index, detour = false) {
      rememberChapterSection({ chapter: last, id, index, done: finished, detour }, storage)
    },
    finish() { finished.add(last) },
    action() { return courseAction({ done: finished, last, reading: readChapterReading(storage) }) },
  }
}

describe('chapter reading position', () => {
  it('preserves the first-visit entrance through a first section or a dictionary visit', () => {
    const course = setup()
    course.visit(1)
    course.read('the-pattern', 0)
    expect(course.action()).toEqual({ kind: 'start', target: 1, label: 'Start Chapter 1', to: '/chapters/1' })
    course.visit(14, true)
    course.read('section-two', 1, true)
    expect(course.action()).toMatchObject({
      kind: 'start', to: '/chapters/1',
      other: { target: 14, label: 'Back to Chapter 14', to: '/chapters/14#section-two' },
    })
  })

  it('holds the saved anchor through a dictionary visit to any chapter, even the next or current one', () => {
    const course = setup()
    course.visit(1)
    course.read('weather-sentences', 1)
    expect(course.action()).toEqual({ kind: 'resume', target: 1, label: 'Continue Chapter 1', to: '/chapters/1#weather-sentences' })
    course.visit(2, true)
    course.read('independent-pronouns', 1, true)
    expect(course.action()).toMatchObject({ to: '/chapters/1#weather-sentences', other: { to: '/chapters/2#independent-pronouns' } })
    course.visit(14, true)
    course.read('section-two', 1, true)
    expect(course.action()).toMatchObject({ to: '/chapters/1#weather-sentences', other: { to: '/chapters/14#section-two' } })
    course.visit(1, true)
    course.read('the-pattern', 0, true)
    expect(course.action().to).toBe('/chapters/1#weather-sentences')
  })

  it('starts the next chapter at its beginning after a dictionary lookup there', () => {
    const course = setup()
    course.visit(1)
    course.read('weather-sentences', 1)
    course.visit(2, true)
    course.read('independent-pronouns', 1, true)
    expect(course.action().other.to).toBe('/chapters/2#independent-pronouns')
    course.visit(1)
    course.finish()
    expect(course.action()).toEqual({ kind: 'next', target: 2, label: 'Start Chapter 2', to: '/chapters/2' })
  })

  it('preserves an existing bookmark when a lookup visits a different section', () => {
    const course = setup()
    course.visit(1)
    course.read('weather-sentences', 1)
    course.visit(2)
    course.read('independent-pronouns', 1)
    course.visit(1)
    course.read('asking-questions', 2)
    course.visit(2, true)
    course.read('the-pattern', 0, true)
    expect(course.action().other.to).toBe('/chapters/2#the-pattern')
    course.visit(1)
    course.finish()
    expect(course.action().to).toBe('/chapters/2#independent-pronouns')
  })

  it('advances on opening the next chapter without finishing the previous one, then remembers rereading', () => {
    const course = setup()
    course.visit(1)
    course.read('weather-sentences', 1)
    course.visit(2)
    expect(course.action()).toEqual({ kind: 'resume', target: 2, label: 'Continue Chapter 2', to: '/chapters/2' })
    course.read('independent-pronouns', 1)
    expect(course.action().to).toBe('/chapters/2#independent-pronouns')
    course.read('the-pattern', 0)
    expect(course.action().to).toBe('/chapters/2#the-pattern')
    expect(readChapterReading(course.storage).chapters[2]).toEqual({ at: 'the-pattern', reached: 1 })
  })

  it('skips completed chapters and keeps the previous saved data intact', () => {
    const course = setup([3, 4])
    const saved = { done: [3, 4], last: 2, quiz: { 2: { right: 7, total: 10 } } }
    course.storage.setItem(PREMIUM_PROGRESS_KEY, JSON.stringify(saved))
    rememberChapterVisit({ chapter: 2, done: new Set(saved.done), last: saved.last }, course.storage)
    course.visit(2)
    course.read('independent-pronouns', 1)
    course.finish()
    expect(course.action()).toEqual({ kind: 'next', target: 5, label: 'Start Chapter 5', to: '/chapters/5' })
    expect(readProgress(course.storage)).toEqual(saved)
  })

  it('falls back to the chapter opening when its saved section is missing', () => {
    const course = setup()
    course.visit(1)
    course.read('removed-heading', 2)
    const sections = [{ id: 'the-pattern' }, { id: 'weather-sentences' }]
    expect(hasResumeSection('#removed-heading', sections)).toBe(false)
    expect(hasResumeSection('#weather-sentences', sections)).toBe(true)
    expect(hasResumeSection('#%E0', sections)).toBe(false)
    forgetMissingChapterSection(1, sections, course.storage)
    expect(course.action()).toMatchObject({ kind: 'resume', target: 1, to: '/chapters/1' })
  })

  it('renders the start when browser storage cannot be read or written', () => {
    const blocked = { getItem() { throw new Error('blocked') }, setItem() { throw new Error('blocked') } }
    rememberChapterVisit({ chapter: 1, done: new Set(), last: null }, blocked)
    rememberChapterSection({ chapter: 1, id: 'the-pattern', index: 0, done: new Set() }, blocked)
    const reading = readChapterReading(blocked)
    expect(reading).toBeNull()
    expect(courseAction({ done: new Set(), last: null, reading }).to).toBe('/chapters/1')
  })

  it('ignores malformed section ids in storage', () => {
    const course = setup()
    course.storage.setItem(CHAPTER_READING_KEY, JSON.stringify({ version: 1, current: 1, chapters: { 1: { reached: 2, at: '\ud800' } } }))
    expect(course.action()).toMatchObject({ kind: 'resume', to: '/chapters/1' })
  })
})

import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import RecallCheck from '../src/premium/components/lesson/RecallCheck.jsx'
import { loadLesson } from '../src/premium/lib/book.js'
import { groupSections } from '../src/premium/lib/chapter-page.js'
import { plainInline } from '../src/premium/lib/lesson-content.js'
import { recallItems } from '../src/premium/lib/recall-check.js'

function printedAt(lesson, sectionId) {
  if (sectionId === 'chapter-introduction') {
    expect(lesson.chapter).toBe(24)
    return lesson.intro.flatMap(block => block.pairs || [])
  }

  const isHeading = block => block.type === 'h2' || block.type === 'h3'
  const start = lesson.blocks.findIndex(block => isHeading(block) && block.id === sectionId)
  expect(start, sectionId).toBeGreaterThanOrEqual(0)
  const end = lesson.blocks.findIndex((block, index) => index > start && (isHeading(block) || block.type === 'exercises-slot'))
  return lesson.blocks.slice(start + 1, end < 0 ? undefined : end).flatMap(block => block.pairs || [])
}

describe('chapter recall', () => {
  it.each(Array.from({ length: 52 }, (_, index) => index + 1))('uses two complete, printed pairs from Chapter %i', async chapter => {
    const lesson = await loadLesson(chapter)
    const items = recallItems(chapter, groupSections(lesson.blocks), lesson.intro)
    expect(items).toHaveLength(2)
    expect(new Set(items.map(item => item.samoan)).size).toBe(2)

    for (const item of items) {
      const source = printedAt(lesson, item.sectionId)
      expect(source.some(pair => plainInline(pair.samoan) === item.samoan && plainInline(pair.english) === item.english), item.samoan).toBe(true)
      expect(item.samoan).toMatch(/[.!?](?: [↗↘])?$/u)
      expect(item.english).toMatch(/[.!?][”"’']?(?:\s+\([^)]*\))?$/u)
      expect(item.samoan + item.english + item.sectionTitle).not.toMatch(/[*_`#<>{}[\]|=\u2014]/u)
    }
  })

  it('starts optional, with the Sāmoan marked and the English hidden', async () => {
    const n = 1
    const lesson = await loadLesson(n)
    const sections = groupSections(lesson.blocks)
    const items = recallItems(n, sections, lesson.intro)
    const html = renderToStaticMarkup(createElement(RecallCheck, { n, sections, intro: lesson.intro }))

    expect(html).toContain('id="recall-check"')
    expect(html).toContain('Optional.')
    expect(html.match(/aria-expanded="false"/g)).toHaveLength(2)
    expect(html.match(/lang="sm"/g)).toHaveLength(2)
    for (const item of items) expect(html).toContain(item.samoan)
    expect(html).not.toContain('Did it rain?')
    expect(html).not.toContain('Not yet')
  })

  it('does not replace missing reading examples with text from elsewhere', async () => {
    const lesson = await loadLesson(24)
    expect(recallItems(24, groupSections(lesson.blocks))).toEqual([])
    expect(recallItems(1, groupSections(lesson.blocks), lesson.intro)).toEqual([])
  })
})

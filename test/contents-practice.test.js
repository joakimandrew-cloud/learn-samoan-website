import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { loadLesson } from '../src/premium/lib/book.js'
import { groupSections, sectionPractice, vocabularyCount } from '../src/premium/lib/chapter-page.js'
import { ContentsSheet } from '../src/premium/components/lesson/Contents.jsx'
import { RenderBlock, interactiveContext } from '../src/premium/pages/Lesson.jsx'
import quick from '../src/data/quick-practice.json'
import exercises from '../src/data/book-exercises.json'
import quizzes from '../src/data/quizzes.json'

const files = import.meta.glob('../src/premium/figures/[0-9][0-9].js')

describe('chapter practice shortcuts', () => {
  it.each(Array.from({ length: 52 }, (_, index) => index + 1))('links only to rendered practice in Chapter %i', async n => {
    const lesson = await loadLesson(n)
    const file = await files['../src/premium/figures/' + String(n).padStart(2, '0') + '.js']()
    const ctx = { ...interactiveContext(lesson, n, { figures: file.FIGURES, replaces: file.REPLACES }), stepped: true }
    const sections = groupSections(lesson.blocks).map(s => ({
      ...s, practice: sectionPractice(s, ctx, quick[n], exercises[n]),
    }))
    const ids = new Set()
    for (const section of sections) {
      const blocks = section.blocks.filter(block => ['interactive', 'exercise', 'quick-practice'].includes(block.type))
      const practice = blocks.filter(block => block.type !== 'interactive' ||
        (ctx.interactives.has(block.id) && !ctx.replaces.includes(block.id) && !ctx.figures.has(block.id)))
      const html = practice.map(block => renderToStaticMarkup(createElement(RenderBlock, { block, n, ctx }))).join('')
      expect(section.practice).toHaveLength(practice.length)
      expect(new Set(section.practice.map(link => link.title)).size).toBe(section.practice.length)
      for (const link of section.practice) {
        expect(ids.has(link.id)).toBe(false)
        ids.add(link.id)
        expect(link.title).toBeTruthy()
        expect(html.split('id="' + link.id + '"')).toHaveLength(2)
      }
    }
    const hasCards = vocabularyCount(sections) > 0
    const sheet = renderToStaticMarkup(createElement(MemoryRouter, {},
      createElement(ContentsSheet, { n, sections, exStats: { total: 0 }, hasCards })))
    expect(sheet.match(/ps-row ps-practice/g) || []).toHaveLength(ids.size)
    expect(sheet).toContain('Quick recall')
    expect(quizzes[n].questions).toHaveLength(10)
    expect(sheet).toContain('href="/quizzes/' + n + '"')
    expect(sheet.includes('href="/cards?chapter=' + n + '"')).toBe(![24, 42].includes(n))
  })
})

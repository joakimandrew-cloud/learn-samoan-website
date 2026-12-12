import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { loadLesson } from '../src/premium/lib/book.js'
import { groupSections } from '../src/premium/lib/chapter-page.js'
import { Section } from '../src/premium/pages/Lesson.jsx'
import vocabulary from '../src/data/book-vocabulary.json'

describe('Words to Learn', () => {
  it.each([1, 2, 13, 34, 52])('keeps Chapter %i vocabulary together with its headers and deck', async n => {
    const lesson = await loadLesson(n)
    const section = groupSections(lesson.blocks).find(s => s.id.startsWith('words-to-learn'))
    const tables = section.blocks.filter(b => b.type === 'table')
    const words = vocabulary.filter(word => word.chapter === n)
    const html = renderToStaticMarkup(createElement(MemoryRouter, {},
      createElement(Section, { s: section, n })))

    expect(html).toContain('aria-pressed="true">Read the table')
    expect(html).toContain('aria-pressed="false">Practise with flip cards')
    expect(html).toContain(words.length + ' words from this chapter')
    expect(html).toContain('href="/cards?chapter=' + n + '"')
    expect(html.match(/<table /g)).toHaveLength(1)
    expect(html.match(/<tbody /g)).toHaveLength(tables.length)
    expect(html.match(/<tr class="words-row"/g)).toHaveLength(words.length)
    const textHtml = html.replace(/<\/?span\b[^>]*>/g, '')
    const headings = Array.from(textHtml.matchAll(/<th scope="col">([^<]+)<\/th>/g), m => m[1])
    expect(headings).toEqual(tables.flatMap(table => table.head))
    if (n === 2) {
      const note = section.blocks.find(b => b.type === 'p' && !b.text.startsWith('**'))
      expect(textHtml).toContain('<p class="words-group-note">' + note.text + '</p>')
    }
  })
})

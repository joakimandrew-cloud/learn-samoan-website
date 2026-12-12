import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import chapters from '../src/data/chapters.json'
import firstChapter from '../src/data/interactives/01.json'
import { firstExamples, markedWords } from '../src/premium/lib/first-examples.js'

describe('first visit', () => {
  it('keeps each complete printed pair and highlights the focus of each change', () => {
    expect(firstExamples.map(row => row.number)).toEqual([1, 2, 5, 12])
    const focus = ['Sā ʻou alu.', 'lātou', 'ʻOleʻā', 'ʻi le nuʻu.']
    firstExamples.forEach(({ number, from, length }, index) => {
      const { samoan, english } = chapters[number - 1].example
      const file = new URL('../book/Chapter-' + String(number).padStart(2, '0') + '.md', import.meta.url)
      expect(readFileSync(file, 'utf8')).toContain('*' + samoan + '* ' + english)
      const words = markedWords(samoan, from, length)
      expect(words.join('')).toBe(samoan)
      expect(words[1]).toBe(focus[index])
    })
  })

  it('links to an existing drill and uses the same first sentence as the word labels', () => {
    expect(firstChapter.items.some(item => item.id === 'ch1-order')).toBe(true)
    const { parts } = firstChapter.items.find(item => item.id === 'ch1-parts').data
    expect(parts.map(part => part.sm).join(' ')).toBe(chapters[0].example.samoan)
    expect(parts.every(part => part.role && part.note)).toBe(true)
  })
})

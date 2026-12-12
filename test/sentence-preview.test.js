import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import chapter19 from '../src/data/interactives/19.json'
import { groupForMove, previewGroups, previewSteps } from '../src/premium/lib/sentence-preview.js'

const book = n => readFileSync(new URL(`../book/Chapter-${n}.md`, import.meta.url), 'utf8')

function verifyChange(from, to, group) {
  const a = previewSteps[from]
  const b = previewSteps[to]
  const differences = b.roles.map((_, i) => i).filter(i => a.words[i] !== b.words[i])
  expect(differences, `${a.sm} → ${b.sm}`).toEqual([group.slot])
  const choices = group.choices.map(index => previewSteps[index].sm)
  expect(choices).toContain(a.sm)
  expect(choices).toContain(b.sm)
}

describe('homepage sentence preview', () => {
  it('uses the course film’s six markers in order with the matching English', () => {
    expect(previewSteps).toHaveLength(12)
    expect([...new Set(previewSteps.map(row => row.words[0]))]).toEqual(['Sā', 'ʻOleʻā', 'E', 'ʻOloʻo', 'ʻUa', 'Na'])
    for (const row of previewSteps) {
      expect(row.roles[0]).toBeTruthy()
      expect(row.words.join(' ') + '.').toBe(row.sm)
      expect(row.english.filter(Boolean).join(' ') + '.').toBe(row.en)
    }
    for (const [index, chapter] of [[0, '07'], [2, '14'], [3, '14'], [5, '20'], [6, '07']]) {
      const { sm, en } = previewSteps[index]
      expect(book(chapter)).toContain(`*${sm}* ${en}`)
    }
    expect(previewSteps[4]).toEqual(previewSteps[0])
    // These complete pairs were checked in the film sources outside this checkout.
    expect(previewSteps[1]).toMatchObject({ sm: 'ʻOleʻā siva le teine.', en: 'The girl is going to dance.' })
    expect(previewSteps[7]).toMatchObject({ sm: 'ʻUa alu le teine.', en: 'The girl has gone.' })
    expect(previewSteps[8]).toMatchObject({ sm: 'Na alu le teine.', en: 'The girl went.' })
    expect(previewSteps[9]).toMatchObject({ sm: 'Na alu le tama.', en: 'The boy went.' })
    const [before, after] = chapter19.items.find(item => item.id === 'ch19-time-slot').data.states
    expect(previewSteps[10]).toMatchObject({ sm: before.sm + '.', en: before.en + '.' })
    expect(previewSteps[11]).toMatchObject({ sm: after.sm, en: after.en })
  })

  it('replaces one word at a time in both directions and adds just the time word at the end', () => {
    for (let i = 1; i < previewSteps.length; i++) {
      verifyChange(i - 1, i, groupForMove(i - 1, i))
      verifyChange(i, i - 1, groupForMove(i, i - 1))
      expect(previewSteps[i].words).toHaveLength(i === 11 ? 5 : 4)
    }
  })

  it('keeps every other word fixed for every manual choice', () => {
    for (const group of previewGroups) {
      expect(group.choices.length).toBeGreaterThan(1)
      for (const from of group.choices) {
        for (const to of group.choices) {
          if (from !== to) verifyChange(from, to, group)
        }
      }
    }
  })
})

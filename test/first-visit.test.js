import { describe, expect, it } from 'vitest'
import { courseAction } from '../src/premium/lib/course-action.js'
import chapters from '../src/data/chapters.json'
import { LESSON_GROUPS } from '../src/lib/lesson-browser.js'
import data from '../src/data/interactives/01.json'
import quizzes from '../src/data/quizzes.json'

describe('course entrances', () => {
  it.each([
    [[], null, 'start', 1, 'Start Chapter 1'],
    [[], 14, 'resume', 14, 'Continue Chapter 14'],
    [[1, 2], 2, 'next', 3, 'Start Chapter 3'],
    [[1, 2, 3], 2, 'next', 4, 'Start Chapter 4'],
    [[52], 52, 'next', 1, 'Start Chapter 1'],
    [chapters.map(c => c.chapter), 9, 'review', 9, 'Review Chapter 9'],
    [chapters.map(c => c.chapter), null, 'review', 52, 'Review Chapter 52'],
  ])('uses the same action for done=%j and last=%s', (ids, last, kind, target, label) => {
    expect(courseAction({ done: new Set(ids), last })).toEqual({ kind, target, label, to: `/chapters/${target}` })
  })

  it('groups every chapter in order and keeps all three bands', () => {
    const bands = LESSON_GROUPS.map(g => chapters.filter(c => c.level === g.key))
    expect(bands.map(b => b.length)).toEqual([24, 18, 10])
    expect(bands.flat()).toEqual(chapters)
  })

  it('points to the printed examples and the matching answer in the quiz', () => {
    const { parts, sentence } = data.items.find(item => item.id === 'ch1-parts').data
    expect(parts).toHaveLength(3)
    expect(parts.map(part => part.sm).join(' ')).toBe(sentence.sm)
    expect(sentence.sm).toBe(chapters[0].example.samoan)
    const second = data.items.find(item => item.id === 'ch1-builder').data.sentences
      .find(row => row.pick.who === 'ia' && row.pick.verb === 'alu')
    const q = quizzes[1].questions.find(item => item.id === 'q2')
    expect(q.options).toHaveLength(4)
    expect(q.options.every(o => o.explanation.length > 0)).toBe(true)
    expect(q.options.filter(o => o.correct).map(o => o.text)).toEqual([`*${second.sm}*`])
  })
})

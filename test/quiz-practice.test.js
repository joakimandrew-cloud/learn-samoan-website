import { describe, expect, it } from 'vitest'
import quizzes from '../src/data/quizzes.json'
import { missedQuestions, practiceQuestions, resultAction } from '../src/premium/lib/quiz-practice.js'

const questions = quizzes[1].questions
const correctAnswers = questions.map(question => question.options.findIndex(option => option.correct))
const wrongAnswers = questions.map(question => question.options.findIndex(option => !option.correct))

describe('chapter quiz result actions', () => {
  it('offers study below 60%, retry from 60% up, and the next chapter after a perfect quiz', () => {
    expect([0, 5, 6, 9, 10].map(right => resultAction(right, 10))).toEqual([
      'study', 'study', 'practice', 'practice', 'next',
    ])
  })
})

describe('missed-question practice', () => {
  it('has no practice questions after a perfect quiz', () => {
    expect(practiceQuestions(questions, correctAnswers)).toEqual([])
  })

  it('keeps the original review for a single miss while shuffling and relabeling its options', () => {
    const index = 2
    const answers = [...correctAnswers]
    answers[index] = wrongAnswers[index]
    const originalQuestions = structuredClone(questions)
    const originalAnswers = [...answers]
    const [retried] = practiceQuestions(questions, answers, () => 0.99)

    expect(retried.id).toBe(questions[index].id)
    expect(retried.prompt).toBe(questions[index].prompt)
    expect(retried.options.map(option => option.text)).not.toEqual(questions[index].options.map(option => option.text))
    expect(retried.options.map(option => option.label)).toEqual(['A', 'B', 'C', 'D'])
    expect(questions).toEqual(originalQuestions)
    expect(answers).toEqual(originalAnswers)
    expect(missedQuestions(questions, answers)).toEqual([{ question: questions[index], index, answer: answers[index] }])
  })

  it('presents every miss in quiz order on each round, including a chapter with all questions missed', () => {
    const indices = [1, 4, 7]
    const mixedAnswers = correctAnswers.map((answer, i) => indices.includes(i) ? wrongAnswers[i] : answer)
    const first = practiceQuestions(questions, mixedAnswers, () => 0)
    const second = practiceQuestions(questions, mixedAnswers, () => 0.6)
    const ids = indices.map(i => questions[i].id)

    expect(first.map(q => q.id)).toEqual(ids)
    expect(second.map(q => q.id)).toEqual(ids)
    expect(first.map(q => q.options.map(option => option.text))).not.toEqual(second.map(q => q.options.map(option => option.text)))
    expect(practiceQuestions(questions, wrongAnswers).map(q => q.id)).toEqual(questions.map(q => q.id))
  })

  it('retains each choice’s wording, answer key and explanation in all 52 chapter quizzes', () => {
    expect(Object.values(quizzes)).toHaveLength(52)
    for (const { questions } of Object.values(quizzes)) {
      const answers = questions.map(question => question.options.findIndex(option => !option.correct))
      const practice = practiceQuestions(questions, answers, () => 0)
      expect(practice.map(q => q.id)).toEqual(questions.map(q => q.id))
      for (const [index, q] of practice.entries()) {
        const original = questions[index]
        expect(q.prompt).toBe(original.prompt)
        expect(q.options.map(option => option.label)).toEqual(original.options.map(option => option.label))
        expect(q.options.map(option => option.text)).not.toEqual(original.options.map(option => option.text))
        for (const option of q.options) {
          const source = original.options.find(item => item.text === option.text)
          expect(option.correct).toBe(source.correct)
          expect(option.explanation).toBe(source.explanation)
        }
      }
    }
  })

  it('updates explicit references to shuffled letters without changing the source feedback', () => {
    const question = {
      ...questions[0],
      options: questions[0].options.map(option => ({ ...option, explanation: 'Option A differs from choice C.' })),
    }
    const [retried] = practiceQuestions([question], [wrongAnswers[0]], () => 0.99)
    expect(retried.options[0].explanation).toBe('Option D differs from choice B.')
    expect(question.options[0].explanation).toBe('Option A differs from choice C.')
  })
})

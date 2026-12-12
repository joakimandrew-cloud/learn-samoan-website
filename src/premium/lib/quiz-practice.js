export function resultAction(right, total) {
  if (right === total) return 'next'
  return right / total < 0.6 ? 'study' : 'practice'
}

export function missedQuestions(questions, answers) {
  return questions
    .map((question, index) => ({ question, index, answer: answers[index] }))
    .filter(({ question, answer }) => !question.options[answer]?.correct)
}

export function practiceQuestions(questions, answers, random = Math.random) {
  return missedQuestions(questions, answers).map(({ question }) => {
    const options = [...question.options]
    for (let i = options.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1))
      const option = options[i]
      options[i] = options[j]
      options[j] = option
    }
    // Give the learner a different layout even if the shuffle returns the original order.
    if (options.length > 1 && options.every((option, i) => option === question.options[i])) {
      options.push(options.shift())
    }
    const letters = new Map(options.map((option, i) => [option.label, question.options[i].label]))
    const relabel = text => text.replace(/\b([Oo]ption|[Cc]hoice|[Aa]nswer) ([A-D])\b/g,
      (match, word, letter) => letters.has(letter) ? word + ' ' + letters.get(letter) : match)
    return {
      ...question,
      options: options.map(option => ({
        ...option,
        label: letters.get(option.label),
        explanation: relabel(option.explanation),
      })),
    }
  })
}

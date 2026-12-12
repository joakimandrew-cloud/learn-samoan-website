// Each row is the complete pair selected by the course's own chapter index.
// The range just marks which printed words to emphasise in the preview.
export const firstExamples = [
  { number: 1, title: 'Start with three words.', from: 0, length: 3 },
  { number: 2, title: 'Change who went.', from: 1, length: 1 },
  { number: 5, title: 'Talk about the future.', from: 0, length: 1 },
  { number: 12, title: 'Say where you went.', from: 3, length: 3 },
]

export function markedWords(sentence, from, length) {
  const words = sentence.split(' ')
  const start = words.slice(0, from).join(' ')
  const end = words.slice(from + length).join(' ')
  return [start && start + ' ', words.slice(from, from + length).join(' '), end && ' ' + end]
}

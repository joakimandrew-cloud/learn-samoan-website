// Whole examples from the course film (v5). Never combine parts of different
// examples. The two Say It in Samoan rows are from lesson 4, p. 21.
const danced = ['Sā siva le teine.', 'The girl danced.']
const pairs = [
  danced,                                                        // Ch. 7
  ['ʻOleʻā siva le teine.', 'The girl is going to dance.'],       // Say It, line 23
  ['E siva le teine.', 'The girl dances.'],                       // Ch. 14
  ['ʻOloʻo siva le teine.', 'The girl is dancing.'],              // Ch. 14
  danced,
  ['Sā nofo le teine.', 'The girl stayed.'],                      // Ch. 20
  ['Sā alu le teine.', 'The girl went.'],                         // Ch. 7
  ['ʻUa alu le teine.', 'The girl has gone.'],                    // Say It, line 25
  ['Na alu le teine.', 'The girl went.'],                         // Ch. 30 workbook, line 413
  ['Na alu le tama.', 'The boy went.'],                           // Ch. 30, line 471
  ['Na sau le tama.', 'The boy came.'],                           // Ch. 12 and Ch. 19 diagram
  ['Na sau le tama ananafi.', 'The boy came yesterday.'],         // Ch. 19
]

const particles = {
  Sā: 'Past particle',
  Na: 'Past particle',
  ʻOleʻā: 'Future particle',
  E: 'General particle',
  ʻOloʻo: 'Happening now',
  ʻUa: 'Change particle',
}

export const previewSteps = pairs.map(([sm, en]) => {
  const words = sm.slice(0, -1).split(' ')
  const [article, noun, ...action] = en.slice(0, -1).split(' ')
  const when = words.length === 5 ? action.pop() : ''
  const roles = [particles[words[0]], 'Verb', 'Article', 'Noun', 'Time word']
  return { sm, en, words, roles, english: [article, noun, action.join(' '), when] }
})

// Each group offers only sentences that differ in the indicated position.
// Overlapping endpoints let the same sentence introduce the next change.
export const previewGroups = [
  { slot: 0, label: 'Try a marker', caption: 'Change the time.', choices: [0, 1, 2, 3] },
  { slot: 1, label: 'Try a verb', caption: 'Change the action.', choices: [4, 5, 6] },
  { slot: 0, label: 'Try a marker', caption: 'Change the time.', choices: [6, 7, 8] },
  { slot: 3, label: 'Try a noun', caption: 'Change who went.', choices: [8, 9] },
  { slot: 1, label: 'Try a verb', caption: 'Change the action.', choices: [9, 10] },
  { slot: 4, label: 'Time word', caption: 'Add when it happened.', choices: [10, 11] },
]

// The first five steps compare the same verb. Step 4 returns to the first
// sentence, so its selected option is still the first marker.
export function groupForMove(from, to) {
  const end = Math.max(from, to)
  if (end <= 4) return previewGroups[0]
  return previewGroups.find(group => group.choices.includes(from) && group.choices.includes(to))
}

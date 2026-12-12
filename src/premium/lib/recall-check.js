import { plainInline } from './lesson-content.js'

const INTRODUCTION = 'chapter-introduction'

// Two examples per chapter. Each entry names a chapter section and the
// one-based positions of its complete example pairs, in reading order.
// Pull the text from the parsed reading so the check always uses the book's pair.
const examplesByChapter = {
  1: [['the-pattern', 1], ['asking-questions', 3]],
  2: [['the-pattern', 2], ['independent-pronouns', 1]],
  3: [['the-describing-verb', 2], ['the-want-word-fia', 1]],
  4: [['states-and-how-they-start', 1, 2]],
  5: [['the-change-particle-ua', 1], ['the-future-particle-olea', 1]],
  6: [['the-command', 1], ['commands-with-a-describing-word', 1]],
  7: [['the-specific-article-le', 1], ['the-non-specific-articles-se-and-ni', 2]],
  8: [['naming-without-a-verb', 1], ['pointing-something-out', 1]],
  9: [['asking-who', 1], ['asking-what', 2]],
  10: [['greetings-and-farewells', 1], ['thanks-and-asking-politely', 1]],
  11: [['the-belonging-words-a-and-o', 3, 4]],
  12: [['the-place-word-i', 1], ['the-from-word-mai', 1]],
  13: [['the-two-participant-sentence', 1], ['wanting', 1]],
  14: [['the-general-particle-e', 1], ['the-happening-now-particle-oloo', 2]],
  15: [['the-there-is-verb-iai', 2], ['the-there-is-none-verb-leai', 2]],
  16: [['the-not-word-le', 2], ['the-not-yet-word-lei', 1]],
  17: [['pointing-back-to-a-place', 2], ['putting-the-place-first', 1]],
  18: [['the-where-sentence', 1], ['asking-where', 1]],
  19: [['the-time-word-slot', 1], ['time-past-and-time-to-come', 2]],
  20: [['the-verb-shows-number', 1, 2]],
  21: [['the-number-of-the-verb-tells-you-which', 1, 2]],
  22: [['asking-when-past-and-future', 2], ['asking-how', 1]],
  23: [['counting-things', 2, 6]],
  24: [[INTRODUCTION, 2, 3]],
  25: [['the-stop-verb-soia', 1], ['when-more-than-one-is-meant', 1]],
  26: [['the-meaning-behind-a-and-o', 1, 2]],
  27: [['the-spatial-noun-frame', 2], ['the-directions', 2]],
  28: [['the-agent-marker-e', 2], ['leaving-the-doer-out', 2]],
  29: [['making-something-happen', 1], ['counting-times', 1]],
  30: [['the-six-direction-words', 1, 2]],
  31: [['saying-what-can-be-done-mafai', 1], ['saying-what-must-be-done-tatau', 1]],
  32: [['naming-what-you-compare-with-i-lo', 1], ['the-most-and-the-best-sili', 2]],
  33: [['the-two-shapes-of-the-verb', 1], ['commands-the-two-rules-that-hold', 2]],
  34: [['reporting-what-someone-knew', 2], ['the-say-verb-fai', 1]],
  35: [['moving-the-doer-to-the-front', 2], ['the-shape-of-the-verb', 2]],
  36: [['making-a-le-phrase', 2], ['the-verb-inside-the-phrase', 1]],
  37: [['joining-two-clauses-with-ma', 1], ['contrasting-two-clauses-with-ae', 2]],
  38: [['the-then-construction-ona-and-lea', 2], ['clauses-under-one-tense-particle', 1]],
  39: [['the-because-words-aua-and-leaga', 2], ['the-purpose-clause', 1]],
  40: [['the-condition-clause-with-afai', 1], ['the-condition-clause-without-a-joining-word', 2]],
  41: [['the-part-and-quality-compound', 1], ['describing-verbs-in-a-row', 1]],
  42: [['who-did-what-to-whom', 1], ['reasons-purposes-and-conditions', 1]],
  43: [['the-belonging-sentence', 1], ['asking-whose', 2]],
  44: [['the-two-ways-the-missing-word-is-shown', 1, 2]],
  45: [['the-since-word-talu', 1], ['the-when-word-ina-ua', 1]],
  46: [['when-the-choice-is-made-for-you', 2], ['the-owner-as-doer-pattern', 1]],
  47: [['saying-how-someone-acts', 1], ['exclaiming-with-a-le-phrase', 2]],
  48: [['one-word-in-two-slots', 1, 2]],
  49: [['the-polite-command-particle-ia', 2], ['the-until-particle-seia', 1]],
  50: [['the-second-if-word-ana', 3], ['saying-although-with-e-ui', 1]],
  51: [['doubling-a-piece-of-the-word', 2], ['number-in-the-colour-and-size-words', 2]],
  52: [['the-article-si', 1], ['the-article-sina', 1]],
}

const sentenceEnd = /[.!?][”"’']?$/u
const intonationMark = /\s+[↗↘]$/u
const formatMarker = /[#<>{}[\]|=\u2014]/u

function sectionExamples(section) {
  const examples = []
  let destination = section

  for (const block of section.blocks) {
    if (block.type === 'h3') destination = { id: block.id, title: block.text }
    if (block.type !== 'examples' && block.type !== 'pairs') continue

    for (const pair of block.pairs) {
      const samoan = plainInline(pair.samoan)
      const english = plainInline(pair.english)
      if (!sentenceEnd.test(samoan.replace(intonationMark, ''))) continue
      if (!sentenceEnd.test(english) && !/[.!?]\s+\([^)]*\)$/u.test(english)) continue
      if (formatMarker.test(samoan) || formatMarker.test(english)) continue

      examples.push({ samoan, english, sectionId: destination.id, sectionTitle: plainInline(destination.title) })
    }
  }

  return examples
}

export function recallItems(n, sections, intro = []) {
  return (examplesByChapter[n] || []).flatMap(([sectionId, ...numbers]) => {
    const section = sectionId === INTRODUCTION
      ? { id: INTRODUCTION, title: 'the chapter introduction', blocks: intro }
      : sections.find(section => section.id === sectionId)
    if (!section || section.exercises) return []

    const examples = sectionExamples(section)
    return numbers.flatMap(number => examples[number - 1] ?? [])
  })
}

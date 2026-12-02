import { CHAPTER_COUNT } from '@app/lib/course.js'
import '../styles/chapter-dots.css'

// The course's chapters drawn as a row of dots, one dot a chapter (the white mix, DECISIONS
// 2026-12-02). One part for every page that shows where a chapter sits in the course.
//
//   <ChapterDots filled={[1]} />                                   Chapter 1 filled in the blue
//   <ChapterDots filled={[1]} startLabel="Chapter 1" endLabel="52"
//     brackets={[{ from: 1, to: 4, label: 'Chapters 1 to 4' },
//                { from: 6, to: 20, label: 'Chapters 6 to 20', align: 'end' }]} />
//
// count     how many dots (the course's chapter count unless given)
// first     the chapter the first dot stands for (1 unless given), for a row that shows part of
//           the course; filled and brackets are always chapter numbers
// filled    chapter numbers drawn filled; every other dot is an ink outline
// brackets  runs marked by a bracket under the dots: { from, to, label, align }. `label` is the
//           short English label under the bracket; align 'end' sets it against the bracket's
//           right edge, for a run whose label would otherwise run into its neighbour's
// startLabel, endLabel  the two small labels above the row's ends
// layout    'row' (the default: a ruled row that breaks into rows of `wrap` dots at 900 px and
//           narrower), 'line' (small dots spread across the full width of their box) or 'band'
//           (small dots that wrap, for a group of chapters). Brackets and end labels are for 'row'
// tone      'ink' (the default) or 'light', for dots on the blue block
// wrap      dots to a row once a 'row' breaks (26 makes two rows of 52). A bracket then sits
//           under the whole block in its run's own columns; a run that crosses the break is
//           drawn to the end of its first row
// label     the part's accessible name. Leave it out where the words beside the dots already say
//           the same thing: the part is then hidden from assistive technology
//
// Every dot's class contains "dot" and a dot is never wider than 16 px (chapter-dots.css): the
// dots are the one round thing the mix keeps. A page resizes a row by setting --dot, --dot-gap
// and --dot-line on .chapter-dots.
export default function ChapterDots({ count = CHAPTER_COUNT, first = 1, filled = [], brackets = [], startLabel, endLabel, layout = 'row', tone = 'ink', wrap = 26, label, className = '' }) {
  const on = new Set(filled)
  const wrapRows = Math.ceil(count / wrap)
  const place = n => n - first + 1
  const column = n => ((place(n) - 1) % wrap) + 1
  const row = n => Math.floor((place(n) - 1) / wrap)
  return (
    <div
      className={`chapter-dots chapter-dots--${layout}${tone === 'light' ? ' chapter-dots--light' : ''} ${className}`.trim()}
      role={label ? 'img' : undefined}
      aria-label={label || undefined}
      aria-hidden={label ? undefined : true}
      style={{ '--dot-count': count, '--dot-wrap': wrap, '--dot-bracket-row': 2, '--dot-wrap-bracket-row': wrapRows + 1 }}
    >
      {layout === 'row' && (startLabel || endLabel) && (
        <div className="chapter-dots__ends">
          <span>{startLabel}</span>
          <span>{endLabel}</span>
        </div>
      )}
      <div className="chapter-dots__row">
        {Array.from({ length: count }, (_, i) => (
          <span key={i} className={`chapter-dots__dot${on.has(first + i) ? ' is-on' : ''}`} />
        ))}
        {layout === 'row' && brackets.map(run => (
          <span
            key={`${run.from}-${run.to}`}
            className={`chapter-dots__run${run.align === 'end' ? ' is-end' : ''}`}
            style={{
              '--run-from': place(run.from),
              '--run-to': place(run.to) + 1,
              '--run-wrap-from': column(run.from),
              '--run-wrap-to': row(run.to) === row(run.from) ? column(run.to) + 1 : wrap + 1,
            }}
          >
            {run.label && <span className="chapter-dots__run-label">{run.label}</span>}
          </span>
        ))}
      </div>
    </div>
  )
}

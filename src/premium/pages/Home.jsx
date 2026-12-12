import { useState } from 'react'
import { Link } from 'react-router-dom'
import chapters from '@app/data/chapters.json'
import chapterOne from '@app/data/interactives/01.json'
import { CHAPTER_COUNT } from '@app/lib/course.js'
import { HOME_TITLE } from '@app/seo/meta.js'
import { useTitle } from '../lib/title.js'
import { useProgress } from '../lib/progress.js'
import { useCourseAction } from '../lib/course-action.js'
import { firstExamples, markedWords } from '../lib/first-examples.js'
import T, { Inline } from '../components/T.jsx'
import EntryMotif from '../components/EntryMotif.jsx'
import { TileBand } from '../components/Tile.jsx'
import FirstQuestion from '../components/FirstQuestion.jsx'
import CourseOutline from '../components/CourseOutline.jsx'
import '../styles/first-visit.css'

const COVER_PATH = `${import.meta.env.BASE_URL}covers/2026-12-12-navy-macron/cover-navy-macron`
const anatomy = chapterOne.items.find(item => item.id === 'ch1-parts').data
// The second line is a whole printed example. No words are assembled here.
const builder = chapterOne.items.find(item => item.id === 'ch1-builder').data
const clue = builder.slots.find(slot => slot.key === 'who').options.find(option => option.id === 'ia')
const companion = builder.sentences
  .find(row => row.pick.who === 'ia' && row.pick.verb === 'alu')

function FirstSentence() {
  const [index, setIndex] = useState(null)
  const part = anatomy.parts[index]
  return (
    <div className="first-line">
      <div className="first-words" role="group" aria-label="Explore the words" aria-describedby="word-hint">
        {anatomy.parts.map((word, i) => (
          <button key={word.sm} type="button" aria-pressed={index === i} aria-controls="word-note"
            onClick={() => setIndex(index === i ? null : i)}>
            <span className="first-role">{word.role}</span>
            <T>{word.sm}</T>
          </button>
        ))}
      </div>
      <p className="first-english">{anatomy.sentence.en}</p>
      <p className="first-hint" id="word-hint">Select a word for an explanation.</p>
      <div id="word-note" aria-live="polite" aria-atomic="true">
        {part && (
          <div className="first-note">
            <strong>{part.role}</strong>
            <p><Inline text={part.note} /></p>
            {index === 1 && <p className="first-other"><T>{companion.sm}</T> {companion.en}</p>}
          </div>
        )}
      </div>
    </div>
  )
}

// Only finished, web-ready editions belong here. An absent format has no link.
const editions = import.meta.glob('../downloads/learn-samoan.{pdf,epub}', {
  eager: true, query: '?url', import: 'default',
})
const formats = ['PDF', 'EPUB'].map(name => ({
  name, href: editions['../downloads/learn-samoan.' + name.toLowerCase()],
})).filter(format => format.href)

function CourseButton({ action }) {
  return (
    <Link className="btn btn-primary first-start" to={action.to} state={{ courseResume: true }}>
      {action.label} <EntryMotif size={22} />
    </Link>
  )
}

function Opening({ action }) {
  const { done } = useProgress()
  const { target, kind, other } = action
  const fresh = kind === 'start'
  const complete = done.size === CHAPTER_COUNT
  return (
    <section className="first-opening" aria-labelledby="first-title">
      <div className="first-copy">
        {fresh ? (
          <>
            <p className="first-kicker">{CHAPTER_COUNT} chapters <span>·</span> Beginner to advanced</p>
            <h1 id="first-title">Build your first<br />Sāmoan sentence.</h1>
            <FirstSentence />
          </>
        ) : (
          <>
            <p className="first-kicker">{complete ? 'Course complete' : `Welcome back · Chapter ${target}`}</p>
            <h1 id="first-title" className="first-return"><Inline text={chapters[target - 1].title} /></h1>
            <p className="first-progress">{done.size} of {CHAPTER_COUNT} chapters complete</p>
            <progress value={done.size} max={CHAPTER_COUNT} aria-label="Chapters complete" />
          </>
        )}
        <div className="first-actions">
          <CourseButton action={action} />
          {other
            ? <Link className="first-text-link" to={other.to} state={{ courseResume: true, courseDetour: true }}>{other.label}</Link>
            : <Link className="first-text-link first-browse" to="/chapters">Browse chapters</Link>}
        </div>
      </div>
      <figure className="first-cover">
        <img
          src={`${COVER_PATH}.webp`}
          srcSet={`${COVER_PATH}-640.webp 640w, ${COVER_PATH}.webp 1080w`}
          sizes="(max-width: 719px) 60vw, (max-width: 1200px) 34vw, 400px"
          alt="Learn Sāmoan by Andrew Joakim, beginner to advanced."
          width={1080} height={1429} fetchPriority="high"
        />
        {formats.length > 0 && (
          <figcaption>Download the book {formats.map(({ name, href }) => (
            <a key={name} href={href} download>{name}</a>
          ))}</figcaption>
        )}
      </figure>
    </section>
  )
}

function Progression() {
  return (
    <section className="first-compare" aria-labelledby="contrast-title">
      <div className="first-method">
        <p className="first-kicker">How the course works</p>
        <h2 id="contrast-title">One sentence,<br />four ways.</h2>
        <p className="first-description">Start with “I went.” Change who went, talk about the future or add a destination.</p>
      </div>
      <ol className="first-pairs">
        {firstExamples.map(({ number, title, from, length }) => {
          const { samoan, english } = chapters[number - 1].example
          const [before, marked, after] = markedWords(samoan, from, length)
          return (
            <li key={number}>
              <Link to={`/chapters/${number}`}>
                <span className="first-example-label">Chapter {number} <span>·</span> {title}</span>
                <T>{before}<strong>{marked}</strong>{after}</T>
                <span className="first-meaning">{english}</span>
                <EntryMotif size={19} />
              </Link>
            </li>
          )
        })}
      </ol>
      <FirstQuestion clue={clue} />
    </section>
  )
}

export default function Home() {
  useTitle(HOME_TITLE)
  const action = useCourseAction()
  return (
    <div className="first-visit">
      <Opening action={action} />
      <TileBand className="first-divider" tile={26} />
      <Progression />
      <CourseOutline />
      <div className="first-close">
        <CourseButton action={action} />
      </div>
    </div>
  )
}

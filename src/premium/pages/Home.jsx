import { useId, useState } from 'react'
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
import HomeColourPicker from '../components/HomeColourPicker.jsx'
import { readHomeColour, saveHomeColour } from '../lib/home-colours.js'
import FirstQuestion from '../components/FirstQuestion.jsx'
import SentencePreview from '../components/SentencePreview.jsx'
import CourseOutline from '../components/CourseOutline.jsx'
import '../styles/white-red-home.css'
import '../styles/home-slides.css'
import '../styles/home-course.css'
import '../styles/home-colours.css'
import '../styles/learning-paths.css'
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
  const noteId = useId()
  return (
    <div>
      <div className="home-slides__sentence first-words" role="group" aria-label="Select a word for an explanation">
        {anatomy.parts.map((word, i) => (
          <button key={word.sm} className="home-slides__part" data-marked="true" type="button"
            aria-pressed={index === i} aria-controls={noteId} onClick={() => setIndex(index === i ? null : i)}>
            <span className="home-slides__label">{word.role}</span>
            <T className="home-slides__word">{word.sm}</T>
          </button>
        ))}
      </div>
      <p className="home-slides__english">{anatomy.sentence.en}</p>
      <div id={noteId} aria-live="polite" aria-atomic="true">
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
    <Link className="wr-home__button wr-home__button--primary wr-home__button--go first-start"
      to={action.to} state={{ courseResume: true }}>
      {action.label} <span className="wr-home__go" aria-hidden="true">→</span>
    </Link>
  )
}

function CourseAction({ action }) {
  return (
    <>
      <CourseButton action={action} />
      <p className="wr-home__access-note">Your progress is saved in this browser.</p>
    </>
  )
}

function WelcomeBack({ target }) {
  const { done } = useProgress()
  return (
    <>
      <h1 id="first-title">{done.size === CHAPTER_COUNT ? 'Course complete.' : 'Welcome back.'}</h1>
      <p className="wr-home__next-lesson"><span>Chapter {target}</span> <Inline text={chapters[target - 1].title} /></p>
      <div className="wr-home__progress">
        <p>{done.size} of {CHAPTER_COUNT} chapters complete</p>
        <span aria-hidden="true"><i style={{ width: `${done.size / CHAPTER_COUNT * 100}%` }} /></span>
      </div>
    </>
  )
}

function Opening({ action, colour, onColour }) {
  const { target, kind, other } = action
  return (
    <section className="wr-home__hero first-opening" aria-labelledby="first-title">
      <div className="wr-home__col wr-home__hero-inner">
        <div className="wr-home__hero-copy first-copy">
          <p className="wr-home__eyebrow">A complete {CHAPTER_COUNT}-chapter Sāmoan course</p>
          {kind === 'start' ? (
            <>
              <h1 id="first-title">Build your first<br />Sāmoan sentence.</h1>
              <p className="wr-home__hero-lede">Learn Sāmoan step by step, from your first sentence to advanced grammar. Every chapter has worked examples, exercises and a quiz.</p>
              <div className="wr-home__hero-sentence"><FirstSentence /></div>
            </>
          ) : <WelcomeBack target={target} />}
          <div className="first-actions">
            <div className="wr-home__hero-action"><CourseAction action={action} /></div>
            {(other || target !== 1) && (
              <p className="wr-home__other-ways">
                {other && (
                  <Link className="wr-home__more first-text-link" to={other.to} state={{ courseResume: true, courseDetour: true }}>
                    {other.label} <span aria-hidden="true">›</span>
                  </Link>
                )}
                {target !== 1 && other?.target !== 1 && <Link className="wr-home__more" to="/chapters/1">Go to Chapter 1 <span aria-hidden="true">›</span></Link>}
              </p>
            )}
          </div>
        </div>
        <p className="wr-home__book-route">
          {formats.length > 0 ? (
            <>Download the book {formats.map(({ name, href }, i) => (
              <span key={name}>{i > 0 && ' or '}<a href={href} download>{name}</a></span>
            ))}.</>
          ) : (
            <>Prefer to browse? <Link to="/chapters">Explore all {CHAPTER_COUNT} chapters</Link>.</>
          )}
        </p>
        <div className="wr-home__hero-visual">
          <figure className="wr-home__hero-book first-cover">
            <img
              src={`${COVER_PATH}.webp`}
              srcSet={`${COVER_PATH}-640.webp 640w, ${COVER_PATH}.webp 1080w`}
              sizes="(max-width: 410px) 64vw, (max-width: 760px) 255px, 350px"
              alt="Learn Sāmoan by Andrew Joakim, beginner to advanced."
              width={1080} height={1429} fetchPriority="high"
            />
          </figure>
          <HomeColourPicker value={colour} onChange={onColour} />
        </div>
      </div>
    </section>
  )
}

// Each sentence comes straight from the chapter index. The labels identify the
// changed part without constructing or inflecting a sentence in the interface.
const labels = { 2: anatomy.parts[1].role, 5: 'Future particle', 12: 'Destination' }

function Example({ number, from, length }) {
  if (number === 1) return <FirstSentence />
  const { samoan, english } = chapters[number - 1].example
  const [before, marked, after] = markedWords(samoan, from, length)
  const parts = [before.trim(), marked, after.trim()]
  return (
    <div>
      <p className="home-slides__sentence">
        {parts.map((text, i) => text && (
          <span key={i} className="home-slides__part" data-marked={i === 1}>
            <span className="home-slides__label">{i === 1 && labels[number]}</span>
            <T className="home-slides__word">{text}</T>
          </span>
        ))}
      </p>
      <p className="home-slides__english">{english}</p>
    </div>
  )
}

function Progression() {
  return (
    <section className="wr-home__sentence first-compare" aria-labelledby="contrast-title">
      <div className="wr-home__col">
        <div className="wr-home__section-intro">
          <p className="wr-home__eyebrow">A preview of what you’ll learn</p>
          <h2 id="contrast-title">One word at a time.</h2>
        </div>
        <SentencePreview />
        <details className="first-examples">
          <summary>See examples by chapter</summary>
          <ol className="home-rows">
            {firstExamples.map(row => (
              <li key={row.number} className="home-rows__row">
                <div>
                  <p className="home-slides__lesson">Chapter {row.number} · <Inline text={chapters[row.number - 1].title} /></p>
                  <h3><Link to={`/chapters/${row.number}`}>{row.title}</Link></h3>
                </div>
                <Example {...row} />
              </li>
            ))}
          </ol>
        </details>
        <FirstQuestion clue={clue} />
      </div>
    </section>
  )
}

export default function Home() {
  useTitle(HOME_TITLE)
  const action = useCourseAction()
  const [colour, setColour] = useState(readHomeColour)
  function chooseColour(value) {
    setColour(value)
    saveHomeColour(value)
  }
  return (
    <div className="wr-home" data-home-theme={colour} data-opening={action.kind === 'start' ? 'first' : 'returning'}>
      <Opening action={action} colour={colour} onColour={chooseColour} />
      <Progression />
      <CourseOutline>
        <div className="wr-home__closing"><CourseAction action={action} /></div>
      </CourseOutline>
    </div>
  )
}

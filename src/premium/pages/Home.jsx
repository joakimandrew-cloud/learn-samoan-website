import { useEffect, useState } from 'react'
import EntryMotif from '../components/EntryMotif.jsx'
import { Link } from 'react-router-dom'
import { useTitle } from '../lib/title.js'
import { HOME_TITLE } from '@app/seo/meta.js'
import { TileBand } from '../components/Tile.jsx'
import HomeBlueprint from '../components/HomeBlueprint.jsx'
import HomePracticePreview from '../components/HomePracticePreview.jsx'
import LearningPaths from '../components/LearningPaths.jsx'
import ChapterDots from '../components/ChapterDots.jsx'
import { CHAPTER_COUNT } from '@app/lib/course.js'
import '../styles/white-red-home.css'
import '../styles/home-practice-film.css'

const COVER_COLOURS = [
  { id: 'charcoal', label: 'Charcoal', description: 'Textured charcoal cover with ivory lettering and blue diagonal stripes.' },
  { id: 'white', label: 'White', description: 'Textured white cover with black lettering and blue diagonal stripes.' },
]
const COVER_PATH = `${import.meta.env.BASE_URL}covers/2026-11-19-textured/`

// The chapters the section's second paragraph names, bracketed under the 52 dots.
const PATTERN_RUNS = [
  { from: 1, to: 4, label: 'Chapters 1 to 4' },
  { from: 6, to: 20, label: 'Chapters 6 to 20', align: 'end' },
]

// The tile band under the hero is 44 px tall, and 34 px under 700 px, where the page is a phone's.
const PHONE_QUERY = '(max-width: 699.98px)'
function usePhone() {
  const [phone, setPhone] = useState(false)
  useEffect(() => {
    const query = window.matchMedia(PHONE_QUERY)
    const sync = () => setPhone(query.matches)
    sync()
    query.addEventListener('change', sync)
    return () => query.removeEventListener('change', sync)
  }, [])
  return phone
}

function CourseBook() {
  const [colour, setColour] = useState(COVER_COLOURS[0])
  const cover = `${COVER_PATH}cover-${colour.id}-3d`

  return (
    <>
      <div className="wr-home__cover">
        <img
          className="sm-book-cover"
          src={`${cover}.webp`}
          srcSet={`${cover}-640.webp 640w, ${cover}.webp 1280w`}
          sizes="(max-width: 700px) 62vw, 300px"
          alt={`Learn Sāmoan by Andrew Joakim, First Edition. ${colour.description}`}
          width={1280}
          height={1740}
          fetchPriority="high"
          decoding="async"
        />
      </div>
      <div className="sm-cover-colours" role="group" aria-label="Book cover colour">
        {COVER_COLOURS.map(option => (
          <button
            key={option.id}
            type="button"
            aria-pressed={colour.id === option.id}
            onClick={() => setColour(option)}
          >
            {option.label}
          </button>
        ))}
      </div>
    </>
  )
}

export default function Home() {
  useTitle(HOME_TITLE)
  const phone = usePhone()

  return (
    <div className="wr-home">
      <section className="wr-home__hero">
        <div className="wr-home__hero-inner">
          <div className="wr-home__hero-copy">
            <p className="wr-home__eyebrow">A complete {CHAPTER_COUNT}-chapter Sāmoan course</p>
            <h1>Build your first<br />Sāmoan sentence.</h1>
            <p className="wr-home__hero-lede">See how the words fit together, change one part, and understand what changed. Begin with the real pattern from Chapter 1.</p>
            <div className="wr-home__hero-action">
              <Link className="wr-home__button wr-home__button--primary" to="/chapters/1">Start Chapter 1, free <EntryMotif size={20} /></Link>
              <p className="wr-home__access-note">All {CHAPTER_COUNT} chapters are open. No account needed.</p>
            </div>
            <div className="wr-home__book-route">
              <span className="wr-home__book-prompt">New to the sounds? </span>
              <Link to="/introduction">Sounds and spelling guide</Link>
              <span className="wr-home__book-or"> or </span>
              <Link to="/pronunciation">Pronunciation guide</Link>
              <span className="wr-home__book-note"><span className="wr-home__book-stop">.</span></span>
            </div>
          </div>
          <div className="wr-home__hero-visual">
            <figure className="wr-home__hero-book">
              <CourseBook />
              <figcaption>{CHAPTER_COUNT} chapters, each with exercises and a quiz.</figcaption>
            </figure>
          </div>
        </div>
      </section>

      <TileBand className="wr-home__band" tile={phone ? 34 : 44} animate={false} />

      <section className="wr-home__sentence" aria-labelledby="wr-sentence-heading">
        <div className="wr-home__block">
          <div className="wr-home__section-intro">
            <p className="wr-home__eyebrow">A preview of what you’ll learn</p>
            <h2 id="wr-sentence-heading">Every chapter adds a piece.</h2>
            <p>Change the time, the action and the person. Add how it was done and who did it, say it did not happen, then add where, when and with what.</p>
          </div>
          <HomeBlueprint />
          {/* The 52 chapters as 52 dots. The paragraph under them says the same in words, so the dots are not read out. */}
          <div className="wr-home__map">
            <ChapterDots filled={[1]} startLabel="Chapter 1" endLabel={String(CHAPTER_COUNT)} brackets={PATTERN_RUNS} />
          </div>
          <div className="wr-home__next">
            <p>Chapters 1 to 4 build this pattern with its pronouns, describing verbs and tense particles. Chapters 6 to 20 add the doer, the negative, places, time words and the with-word.</p>
            <Link className="wr-home__button wr-home__button--primary" to="/chapters/1">Start Chapter 1, free <EntryMotif size={20} /></Link>
          </div>
        </div>
      </section>

      <section className="wr-home__practice" aria-labelledby="wr-practice-heading">
        <div className="wr-home__block">
          <div className="wr-home__section-intro">
            <p className="wr-home__eyebrow">Learn, then use it</p>
            <h2 id="wr-practice-heading">Practise what you learn.</h2>
            <p>See drills, quizzes and flip cards in action. Every quiz answer, right or wrong, comes with an explanation.</p>
          </div>
          <HomePracticePreview />
          <div className="wr-home__next">
            <p>Every chapter has worked examples, exercises with answers and a 10-question quiz.</p>
            <Link className="wr-home__button wr-home__button--secondary" to="/chapters/1">Start Chapter 1, free <EntryMotif size={20} /></Link>
          </div>
        </div>
      </section>

      <LearningPaths />
    </div>
  )
}

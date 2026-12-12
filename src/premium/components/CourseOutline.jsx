import { useState } from 'react'
import { Link } from 'react-router-dom'
import { LESSON_GROUPS } from '@app/lib/lesson-browser.js'
import { CHAPTER_COUNT } from '@app/lib/course.js'
import chapters from '@app/data/chapters.json'
import { Inline } from './T.jsx'
import HomeBlueprint from './HomeBlueprint.jsx'
import HomePracticePreview from './HomePracticePreview.jsx'
import '../styles/home-practice-film.css'

const levels = LESSON_GROUPS.map(group => ({
  ...group,
  items: chapters.filter(chapter => chapter.level === group.key),
}))

const activities = [
  { name: 'Drills', description: 'Put the three parts of a sentence in order.', to: '/drill/ch1-order', action: 'Try a drill' },
  { name: 'Quizzes', description: 'Answer ten questions and revisit any you miss.', to: '/quizzes/1', action: 'Take the quiz' },
  { name: 'Flip cards', description: 'Turn over each card to check the English.', to: '/cards?chapter=1', action: 'Study the words' },
]

// Mount a demonstration only while requested. Closing it also stops its clock.
function Demonstration({ title, children }) {
  const [open, setOpen] = useState(false)
  return (
    <details className="course-demo" name="demonstrations"
      onToggle={event => setOpen(event.currentTarget.open)}>
      <summary>{title}</summary>
      {open && <div className="course-demo-body">{children}</div>}
    </details>
  )
}

const steps = [
  {
    title: 'Learn the sounds and greetings',
    text: 'Read the alphabet guide, then try the greetings aloud.',
    links: [['/alphabet', 'The Sāmoan alphabet'], ['/pronunciation', 'Pronunciation guide'], ['/greetings', 'Greetings']],
  },
  {
    title: 'Build your first sentence',
    text: 'See how three words fit together, then follow the chapters in order.',
    links: [['/introduction', 'Sounds and spelling'], ['/chapters/1', 'Chapter 1'], ['/chapters', 'Browse chapters']],
  },
  {
    title: 'Look things up as you go',
    text: 'Check a word, compare pronouns or revisit a grammar pattern.',
    links: [['/dictionary', 'Dictionary'], ['/charts', 'Charts'], ['/reference', 'Reference']],
  },
]

function Chapters() {
  return (
    <div className="home-stages">
      <ol className="home-stages__list">
        {levels.map(({ key, name, verbPhrase, items }, index) => (
          <li key={key}>
            <details className="home-stages__stage course-level">
              <summary className="home-stages__row">
                <span className="home-stages__number" aria-hidden="true">{index + 1}</span>
                <span className="home-stages__name">{name}</span>
                <span className="home-stages__range">{verbPhrase}</span>
                <span className="home-stages__mark" aria-hidden="true" />
              </summary>
              <ol className="home-stages__lessons" start={items[0].chapter}>
                {items.map(({ chapter, title }) => (
                  <li key={chapter}>
                    <Link to={`/chapters/${chapter}`}>
                      <span className="home-stages__lesson">{chapter}</span>
                      <span><Inline text={title} /></span>
                    </Link>
                  </li>
                ))}
              </ol>
            </details>
          </li>
        ))}
      </ol>
      <Link className="wr-home__more" to="/chapters">Browse all {CHAPTER_COUNT} chapters <span aria-hidden="true">›</span></Link>
    </div>
  )
}

export default function CourseOutline({ children }) {
  return (
    <>
      <section className="wr-home__course course-outline" aria-labelledby="outline-heading">
        <div className="wr-home__col">
          <div className="wr-home__split">
            <div className="wr-home__section-intro">
              <h2 id="outline-heading">Chapters 1 to {CHAPTER_COUNT},<br />in order.</h2>
              <p>Three levels take you from the basic sentence to advanced patterns. Every chapter has worked examples, exercises and a 10-question quiz.</p>
            </div>
            <Chapters />
          </div>
          <div className="wr-home__practice course-practice" aria-labelledby="practice-heading">
            <h3 id="practice-heading">Practise what you learn.</h3>
            <ul className="home-practice">
              {activities.map(({ name, description, to, action }) => (
                <li key={to}>
                  <Link className="home-practice__card" to={to}>
                    <h3>{name}</h3>
                    <p>{description}</p>
                    <span className="wr-home__more">{action} <span aria-hidden="true">›</span></span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
      <div className="wr-home__closing-phone"><div className="wr-home__col">{children}</div></div>
      <section className="learning-paths" aria-labelledby="study-heading">
        <div className="wr-home__col">
          <div className="wr-home__section-intro">
            <p className="wr-home__eyebrow">New to Sāmoan?</p>
            <h2 id="study-heading">Learn Sāmoan, step by step.</h2>
            <p>Start with the sounds, build a first sentence, then follow the course in order. Keep the reference pages nearby when you need them.</p>
          </div>
          <ol className="learning-paths__steps">
            {steps.map(({ title, text, links }) => (
              <li className="learning-paths__step" key={title}>
                <h3>{title}</h3>
                <p>{text}</p>
                <div className="learning-paths__links">
                  {links.map(([to, label]) => <Link key={to} to={to}>{label} <span aria-hidden="true">›</span></Link>)}
                </div>
              </li>
            ))}
          </ol>
          <div className="course-tours">
            <Demonstration title="Watch a sentence grow"><HomeBlueprint /></Demonstration>
            <Demonstration title="Preview drills, quizzes and flip cards"><HomePracticePreview /></Demonstration>
          </div>
          {children}
        </div>
      </section>
    </>
  )
}

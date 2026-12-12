import { useState } from 'react'
import { Link } from 'react-router-dom'
import { LESSON_GROUPS } from '@app/lib/lesson-browser.js'
import { CHAPTER_COUNT } from '@app/lib/course.js'
import chapters from '@app/data/chapters.json'
import { Inline } from './T.jsx'
import EntryMotif from './EntryMotif.jsx'
import HomeBlueprint from './HomeBlueprint.jsx'
import HomePracticePreview from './HomePracticePreview.jsx'
import '../styles/home-practice-film.css'
import '../styles/course-outline.css'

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

export default function CourseOutline() {
  return (
    <>
      <section className="course-outline" aria-labelledby="outline-heading">
        <div className="course-spread">
          <div>
            <p className="first-kicker">The course</p>
            <h2 id="outline-heading">All {CHAPTER_COUNT} chapters,<br />in order.</h2>
            <p className="first-description">Follow the course from your first sentence to advanced grammar. Each chapter includes worked examples, exercises and a quiz.</p>
            <Link className="first-text-link" to="/chapters">Search all chapters</Link>
          </div>
          <div className="course-levels">
            {levels.map(({ key, name, verbPhrase, items }, index) => (
              <details className="course-level" key={key}>
                <summary>
                  <span className="course-index" aria-hidden="true">{index + 1}</span>
                  <strong>{name}</strong>
                  <span className="course-range">{verbPhrase}</span>
                </summary>
                <ol start={items[0].chapter}>
                  {items.map(({ chapter, title }) => (
                    <li key={chapter}>
                      <Link to={`/chapters/${chapter}`}>
                        <span className="course-number">{String(chapter).padStart(2, '0')}</span>
                        <span><Inline text={title} /></span>
                      </Link>
                    </li>
                  ))}
                </ol>
              </details>
            ))}
          </div>
        </div>
      </section>
      <section className="course-practice" aria-labelledby="practice-heading">
        <div className="course-practice-in">
          <p className="first-kicker">Chapter 1</p>
          <h2 id="practice-heading">Practise what you learn.</h2>
          <ul>
            {activities.map(({ name, description, to, action }) => (
              <li key={to}>
                <Link to={to}>
                  <h3>{name}</h3>
                  <p>{description}</p>
                  <span>{action} <EntryMotif size={18} /></span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <section className="course-support" aria-labelledby="study-heading">
        <div className="course-spread">
          <div>
            <h2 id="study-heading">Study guides</h2>
            <p className="first-description">Explore Sāmoan sounds and spelling.</p>
            <div className="course-links">
              <Link to="/introduction">Sounds and spelling</Link>
              <Link to="/pronunciation">Pronunciation guide</Link>
            </div>
          </div>
          <div className="course-tours">
            <Demonstration title="Watch a sentence grow"><HomeBlueprint /></Demonstration>
            <Demonstration title="Preview drills, quizzes and flip cards"><HomePracticePreview /></Demonstration>
          </div>
        </div>
      </section>
    </>
  )
}

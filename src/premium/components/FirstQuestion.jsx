import { useState } from 'react'
import { Link } from 'react-router-dom'
import T, { Inline } from './T.jsx'

// This optional sample has no connection to the learner's quiz scores.
export default function FirstQuestion({ clue }) {
  const [question, setQuestion] = useState(null)
  const [picked, setPicked] = useState(null)
  const [status, setStatus] = useState('closed')
  async function toggle() {
    if (status === 'open') {
      setStatus('closed')
      setPicked(null)
      return
    }
    if (!question) {
      setStatus('loading')
      try {
        const { default: quizzes } = await import('@app/data/quizzes.json')
        setQuestion(quizzes[1].questions.find(q => q.id === 'q2'))
      } catch {
        setStatus('error')
        return
      }
    }
    setStatus('open')
  }
  const open = status === 'open'
  return (
    <div className="first-question">
      <button className="first-text-link" type="button" onClick={toggle}
        aria-expanded={open} aria-controls="sample-quiz" disabled={status === 'loading'}>
        {open ? 'Close question' : status === 'loading' ? 'Loading…' : 'Try a Chapter 1 question'}
        <span aria-hidden="true">{open ? '−' : '+'}</span>
      </button>
      {status === 'error' && <p role="alert">The question couldn’t load. Try again or <Link to="/quizzes/1">open the chapter quiz</Link>.</p>}
      <div id="sample-quiz" hidden={!open}>
        {open && question && (
          <>
            <h3><Inline text={question.prompt} /></h3>
            <p className="first-clue">Hint <T>{clue.sm}</T> ({clue.en})</p>
            <div className="first-options">
              {question.options.map(option => (
                <button key={option.label} type="button" aria-pressed={option === picked}
                  onClick={() => setPicked(option)}>
                  <span>{option.label}</span><Inline text={option.text} />
                </button>
              ))}
            </div>
            <div role="status">
              {picked && <p>{!picked.correct && <strong>Try again. </strong>}<Inline text={picked.explanation} /></p>}
            </div>
          </>
        )}
      </div>
    </div>
  )
}

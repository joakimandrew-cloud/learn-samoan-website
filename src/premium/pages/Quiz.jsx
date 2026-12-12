import EntryMotif from '../components/EntryMotif.jsx'
import { useCallback, useEffect, useRef, useState } from 'react'
import { useTitle } from '../lib/title.js'
import { quizTitle, withTail } from '@app/seo/meta.js'
import { Link, useParams } from 'react-router-dom'
import { AnimatePresence, motion as Motion, useReducedMotion } from 'motion/react'
import quizzes from '@app/data/quizzes.json'
import chapters from '@app/data/chapters.json'
import { Md } from '../components/lesson/Blocks.jsx'
import { saveQuizScore, useProgress } from '../lib/progress.js'
import { QuizChoices, QuizExplanation } from '../components/practice/QuizParts.jsx'
import { conciseQuizExplanation } from '../lib/quiz-copy.js'
import { missedQuestions, practiceQuestions, resultAction } from '../lib/quiz-practice.js'
import '../styles/quiz.css'

/** The score's square frame. It draws itself round, clockwise from its top left corner, to the share that was right. */
function Ring({ right, total }) {
  const frame = 'M0 5H175V175H5V0', c = 690
  return (
    <svg viewBox="0 0 180 180" className="ring" aria-hidden="true">
      <path d={frame} className="ring-bg" />
      <Motion.path
        d={frame} className="ring-fg"
        strokeDasharray={c}
        initial={{ strokeDashoffset: c }}
        animate={{ strokeDashoffset: c * (1 - right / total) }}
        transition={{ duration: 1.6, delay: .3, ease: [.16, 1, .3, 1] }}
      />
    </svg>
  )
}

function Results({ quiz, n, answers, onRetry, onPractice, headingRef }) {
  const total = quiz.questions.length
  const missed = missedQuestions(quiz.questions, answers)
  const right = total - missed.length
  const { quiz: best } = useProgress()
  const nextQuiz = quizzes[String(n + 1)] ? n + 1 : null
  const action = resultAction(right, total)
  const line = action === 'next' ? 'Every one right.'
    : action === 'study' ? 'Worth another read of the chapter.'
    : missed.length === 1 ? 'One to revisit.' : missed.length + ' to revisit.'
  const studyChapter = 'Study Chapter ' + n

  return (
    <Motion.div className="qz-results" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .7, ease: [.16, 1, .3, 1] }}>
      <div className="qz-score">
        <Ring right={right} total={total} />
        <div className="qz-score-n">
          <Motion.span className="display" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: .5 }}>{right}</Motion.span>
          <span>of {total}</span>
        </div>
      </div>
      <p className="qz-k">Chapter {n} quiz complete</p>
      <h1 className="qz-res-h display" ref={headingRef} tabIndex={-1}>{line}</h1>
      {best[n] && best[n].right > right && <p className="qz-best">Your best so far: {best[n].right} of {best[n].total}.</p>}
      {missed.length > 0 && <p className="qz-best">Practice keeps your quiz score at {right} of {total}.</p>}

      <div className="qz-res-actions">
        {action === 'next' && (
          nextQuiz
            ? <Link to={`/chapters/${nextQuiz}`} className="btn btn-primary">Next chapter <EntryMotif size={20} index={nextQuiz - 1} /></Link>
            : <Link to="/chapters" className="btn btn-primary">Review all chapters <EntryMotif size={20} index={n - 1} /></Link>
        )}
        {action === 'study' && <Link to={`/chapters/${n}`} className="btn btn-primary">{studyChapter} <EntryMotif size={20} index={n - 1} /></Link>}
        {missed.length > 0 && (
          <button type="button" className={action === 'practice' ? 'btn btn-primary' : 'btn btn-ghost'} onClick={onPractice}>
            Retry missed {missed.length === 1 ? 'question' : 'questions'}
          </button>
        )}
        {action !== 'study' && <Link to={`/chapters/${n}`} className="btn btn-ghost">{studyChapter}</Link>}
        <button type="button" className="btn btn-ghost" onClick={onRetry}>Retake full quiz</button>
        {nextQuiz && <Link to={`/quizzes/${nextQuiz}`} className="btn btn-ghost">Chapter {nextQuiz} quiz</Link>}
      </div>

      {missed.length > 0 && (
        <div className="qz-review">
          <h2 className="qz-review-h">To revisit</h2>
          {missed.map(({ question: q, index, answer }) => {
            const correct = q.options.find(o => o.correct)
            return (
              <div className="qz-rv" key={q.id}>
                <span className="qz-rv-n">{String(index + 1).padStart(2, '0')}</span>
                <div>
                  <p className="qz-rv-q"><Md text={q.prompt} /></p>
                  <p className="qz-rv-a no">You chose: <Md text={q.options[answer].text} /></p>
                  <p className="qz-rv-a ok">Answer: <Md text={correct.text} /></p>
                  <p className="qz-rv-why"><Md text={conciseQuizExplanation(correct.explanation)} /></p>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </Motion.div>
  )
}

function PracticeResults({ right, total, originalScore, fullTotal, onBack, onPractice, onRetry, headingRef }) {
  return (
    <div className="qz-results qz-practice-results">
      <p className="qz-k">Practice complete</p>
      <h1 className="qz-res-h display" ref={headingRef} tabIndex={-1}>{right} of {total} right</h1>
      <p className="qz-best">Your full quiz score is still {originalScore} of {fullTotal}.</p>
      <div className="qz-res-actions">
        <button type="button" className="btn btn-primary" onClick={onBack}>Back to quiz result</button>
        <button type="button" className="btn btn-ghost" onClick={onPractice}>Practise again</button>
        <button type="button" className="btn btn-ghost" onClick={onRetry}>Retake full quiz</button>
      </div>
    </div>
  )
}

export default function Quiz() {
  const { num } = useParams()
  const n = Number(num)
  const quiz = quizzes[String(n)]
  const lesson = chapters.find(c => c.chapter === n)
  useTitle(quiz && lesson ? quizTitle(n, lesson.title) : withTail(quiz ? `Chapter ${n} Quiz` : 'Quiz not found'))
  if (!quiz) {
    return (
      <div className="qz wrap" style={{ padding: '140px var(--gutter)' }}>
        <h1 className="display" style={{ fontSize: 64 }}>No quiz for Chapter {num}</h1>
        <Link to="/quizzes" className="link">All quizzes</Link>
      </div>
    )
  }
  return <QuizPage key={n} fullQuiz={quiz} n={n} lesson={lesson} />
}

function QuizPage({ fullQuiz, n, lesson }) {
  const [idx, setIdx] = useState(0)
  const [answers, setAnswers] = useState([])
  const [finished, setFinished] = useState(false)
  const [practice, setPractice] = useState(null)
  const footRef = useRef(null)
  const focusPending = useRef(false)
  const reduceMotion = useReducedMotion()

  const questions = practice?.questions ?? fullQuiz.questions
  const fullTotal = fullQuiz.questions.length
  const originalScore = practice ? fullTotal - questions.length : null
  const q = questions[idx]
  const picked = answers[idx]
  const answered = picked !== undefined
  const total = questions.length
  const right = answers.filter((a, i) => questions[i].options[a]?.correct).length

  const focusHeading = useCallback(heading => {
    if (!heading || !focusPending.current) return
    focusPending.current = false
    heading.focus({ preventScroll: true })
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [])

  const choose = useCallback((i) => {
    if (answered || finished || focusPending.current) return
    setAnswers(a => a[idx] === undefined ? [...a, i] : a)
  }, [answered, finished, idx])

  useEffect(() => {
    if (!answered || finished) return
    // Bring the explanation and the Next button into view once they open.
    const timer = setTimeout(() => footRef.current?.scrollIntoView({ block: 'nearest', behavior: reduceMotion ? 'auto' : 'smooth' }), reduceMotion ? 0 : 480)
    return () => clearTimeout(timer)
  }, [answered, finished, idx, reduceMotion])

  const next = useCallback(() => {
    if (!answered || finished || focusPending.current) return
    focusPending.current = true
    if (idx + 1 >= total) {
      if (!practice) saveQuizScore(n, right, total)
      setFinished(true)
    } else setIdx(idx + 1)
  }, [answered, finished, idx, total, n, right, practice])

  useEffect(() => {
    const onKey = (e) => {
      if (finished || e.repeat || e.metaKey || e.ctrlKey || e.altKey) return
      const k = e.key.toLowerCase()
      if (k === 'enter' && answered && e.target instanceof Element && e.target.closest('.qz-opt')) { e.preventDefault(); next(); return }
      if (e.target instanceof Element && e.target.closest('a, button, input, select, textarea, summary, [role="button"]')) return
      const map = { a: 0, b: 1, c: 2, d: 3, 1: 0, 2: 1, 3: 2, 4: 3 }
      if (k in map && q && map[k] < q.options.length) { e.preventDefault(); choose(map[k]) }
      if (k === 'enter' && answered) { e.preventDefault(); next() }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [choose, next, answered, q, finished])

  const startRound = nextPractice => {
    focusPending.current = true
    setPractice(nextPractice)
    setAnswers([])
    setIdx(0)
    setFinished(false)
  }
  const retry = () => startRound(null)
  const practise = () => {
    const originalAnswers = practice?.originalAnswers ?? answers
    const questions = practiceQuestions(fullQuiz.questions, originalAnswers)
    if (questions.length) startRound({ originalAnswers, questions })
  }
  const backToResult = () => {
    focusPending.current = true
    setAnswers(practice.originalAnswers)
    setIdx(fullTotal - 1)
    setFinished(true)
    setPractice(null)
  }

  const chosen = answered ? q.options[picked] : null

  return (
    <div className="qz">
      <div className="qz-top">
        <div className="qz-top-in">
          {practice
            ? <button type="button" className="qz-close" onClick={backToResult} aria-label="Leave practice, back to quiz result"><span aria-hidden="true">←</span> Quiz result</button>
            : <Link to={`/chapters/${n}`} className="qz-close" aria-label={`Leave quiz, back to Chapter ${n}`}><span aria-hidden="true">←</span> Chapter {n}</Link>}
          <div className="qz-title">
            <span className="qz-k">{practice ? 'Practice' : 'Quiz'}</span>
            <span className="qz-t">{practice ? `Quiz score ${originalScore} of ${fullTotal}` : <Md text={lesson?.title || ''} />}</span>
          </div>
          <div className="qz-segs" role="progressbar" aria-valuemin="1" aria-valuemax={total} aria-valuenow={idx + 1} aria-label={`${practice ? 'Practice question' : 'Question'} ${idx + 1} of ${total}`}>
            {questions.map((qq, i) => {
              const a = answers[i]
              const cls = a === undefined ? (i === idx && !finished ? 'cur' : '') : qq.options[a].correct ? 'ok' : 'no'
              return <i key={qq.id} className={cls} />
            })}
          </div>
          <span className="qz-tally" aria-live="polite">{right} right</span>
        </div>
      </div>

      <div className="qz-stage">
        <AnimatePresence mode="wait">
          {finished ? (
            practice
              ? <PracticeResults key="practice-result" right={right} total={total} originalScore={originalScore} fullTotal={fullTotal}
                  onBack={backToResult} onPractice={practise} onRetry={retry} headingRef={focusHeading} />
              : <Results key="res" quiz={fullQuiz} n={n} answers={answers} onRetry={retry} onPractice={practise} headingRef={focusHeading} />
          ) : (
            <Motion.div
              key={q.id}
              className="qz-card"
              initial={reduceMotion ? false : { opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              exit={reduceMotion ? undefined : { opacity: 0, x: -40 }}
              transition={{ duration: .45, ease: [.16, 1, .3, 1] }}
            >
              <p className="qz-count"><span className="display">{String(idx + 1).padStart(2, '0')}</span> / {total}</p>
              <h1 className="qz-q" ref={focusHeading} tabIndex={-1}><Md text={q.prompt} /></h1>
              <QuizChoices q={q} picked={picked} answered={answered} choose={choose} />
              <div aria-live="polite">
                <AnimatePresence>
                  {chosen && <QuizExplanation q={q} chosen={chosen} still={reduceMotion} />}
                </AnimatePresence>
              </div>
              <div className="qz-foot" ref={footRef}>
                <span className="qz-hint kbd-only">{answered ? <>Press <kbd>Enter</kbd> to continue</> : <>Press <kbd>A</kbd>–<kbd>D</kbd> to answer</>}</span>
                <button type="button" className="btn btn-primary" onClick={next} disabled={!answered}>
                  {idx + 1 < total ? 'Next question' : practice ? 'See practice result' : 'See your score'} <EntryMotif size={20} />
                </button>
              </div>
            </Motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}

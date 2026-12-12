import { Fragment, useEffect, useRef, useState } from 'react'
import { useInView, useReducedMotion } from 'motion/react'
import { groupForMove, previewGroups, previewSteps } from '../lib/sentence-preview.js'
import T from './T.jsx'
import '../styles/sentence-preview.css'

const last = previewSteps.length - 1
const initial = { index: 0, group: previewGroups[0], mode: 'auto', changed: false }
const icons = {
  Play: 'M7 5l11 7-11 7Z',
  Pause: 'M9 5v14M15 5v14',
  Replay: 'M4 11a8 8 0 1 1 2 7M4 5v6h6',
  Previous: 'M15 6l-6 6 6 6',
  Next: 'M9 6l6 6-6 6',
}

function Icon({ name }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" aria-hidden="true">
      <path d={icons[name]} />
    </svg>
  )
}

function Sentence({ row, changedSlot }) {
  const emphasis = [2, 2, null, 1, 3][changedSlot]
  return (
    <>
      <div className="sp-sentence" aria-hidden="true" data-extended={row.words.length === 5}>
        {row.roles.map((role, i) => (
          <span key={i} className="sp-part" data-marked={i === changedSlot}>
            <T key={row.words[i]} className="sp-word">{row.words[i]}</T>
            <small>{role}</small>
          </span>
        ))}
      </div>
      <p className="sp-english" aria-hidden="true">
        {row.english.map((word, i) => word && (
          <Fragment key={i}>
            {i > 0 && ' '}<span data-marked={i === emphasis}>{word}</span>
          </Fragment>
        ))}.
      </p>
    </>
  )
}

export default function SentencePreview() {
  const stage = useRef(null)
  const visible = useInView(stage, { amount: 0.55 })
  const reduced = useReducedMotion()
  const [active, setActive] = useState(() => typeof document === 'undefined' || !document.hidden)
  const [state, setState] = useState(initial)
  const { index, group, mode, changed } = state
  const row = previewSteps[index]
  const playing = index < last && (mode === 'play' || (mode === 'auto' && !reduced))
  const action = index === last ? 'Replay' : playing ? 'Pause' : 'Play'
  const caption = changed ? group.caption : 'Start with four words.'

  useEffect(() => {
    const update = () => setActive(!document.hidden)
    document.addEventListener('visibilitychange', update)
    return () => document.removeEventListener('visibilitychange', update)
  }, [])

  useEffect(() => {
    if (!playing || !visible || !active) return
    const timer = setTimeout(() => {
      setState({ index: index + 1, group: groupForMove(index, index + 1), mode, changed: true })
    }, 2000)
    return () => clearTimeout(timer)
  }, [playing, visible, active, index, mode])

  function select(next, options = groupForMove(index, next)) {
    setState({ index: next, group: options, mode: 'pause', changed: true })
  }

  function toggle() {
    if (index === last) setState({ ...initial, mode: 'play' })
    else setState({ ...state, mode: playing ? 'pause' : 'play' })
  }

  function onKeyDown(event) {
    if (event.altKey || event.ctrlKey || event.metaKey) return
    if (event.key === 'ArrowLeft' && index > 0) select(index - 1)
    else if (event.key === 'ArrowRight' && index < last) select(index + 1)
    else return
    event.preventDefault()
  }

  return (
    <div className="sp-film" role="group" aria-label="Sāmoan sentence preview" ref={stage}
      onKeyDown={onKeyDown}
      onFocus={event => {
        if (mode === 'auto' && event.target.matches(':focus-visible')) setState({ ...state, mode: 'pause' })
      }}>
      <div className="sp-main">
        <p className="sp-caption">{caption}</p>
        <Sentence key={changed ? 'tour' : 'start'} row={row} changedSlot={changed ? group.slot : -1} />
        <p className="sp-reader" aria-live={playing ? 'off' : 'polite'} aria-atomic="true">
          <T>{row.sm}</T> {row.en}
        </p>
      </div>
      <div className="sp-choices" role="group" aria-label={group.label}>
        <span aria-hidden="true">{group.label}</span>
        {group.choices.map(target => {
          const option = previewSteps[target]
          const word = option.words[group.slot]
          const selected = row.sm === option.sm
          return (
            <button type="button" key={target} aria-pressed={selected}
              onClick={() => selected ? setState({ ...state, mode: 'pause' }) : select(target, group)}>
              {word ? <T>{word}</T> : 'None'}
            </button>
          )
        })}
      </div>
      <div className="sp-tools">
        <button className="sp-play" type="button" onClick={toggle} aria-label={action + ' sentence preview'}>
          <Icon name={action} /> {action}
        </button>
        <div className="sp-track" aria-hidden="true">
          {previewSteps.map((_, i) => <span key={i} data-active={i <= index} />)}
        </div>
        <span className="sp-count">{index + 1} / {previewSteps.length}</span>
        <button type="button" aria-label="Previous step" disabled={index === 0} onClick={() => select(index - 1)}>
          <Icon name="Previous" />
        </button>
        <button type="button" aria-label="Next step" disabled={index === last} onClick={() => select(index + 1)}>
          <Icon name="Next" />
        </button>
      </div>
    </div>
  )
}

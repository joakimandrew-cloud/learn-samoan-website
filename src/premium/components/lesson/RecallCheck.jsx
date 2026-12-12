import { useId, useState } from 'react'
import { recallItems } from '../../lib/recall-check.js'
import T from '../T.jsx'
import '../../styles/recall-check.css'

function focusReviewTarget(event, sectionId) {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
  const target = document.getElementById(sectionId)
  const heading = target?.querySelector('h2') || target
  if (!heading) return
  if (!heading.hasAttribute('tabindex')) heading.setAttribute('tabindex', '-1')
  requestAnimationFrame(() => heading.focus({ preventScroll: true }))
}

function RecallItem({ item }) {
  const englishId = useId()
  const [shown, setShown] = useState(false)
  const [rating, setRating] = useState(null)

  return (
    <li className="recall-item">
      <T as="p" className="recall-samoan">{item.samoan}</T>
      <div id={englishId} aria-live="polite">
        {shown && <p className="recall-english">{item.english}</p>}
      </div>
      <div className="recall-actions">
        <button type="button" className="recall-btn" aria-expanded={shown} aria-controls={englishId} onClick={() => setShown(!shown)}>
          {shown ? 'Hide English' : 'Show English'}
        </button>
        {shown && (
          <>
            <button type="button" className="recall-btn" aria-pressed={rating === 'known'} onClick={() => setRating('known')}>I knew it</button>
            <button type="button" className="recall-btn" aria-pressed={rating === 'review'} onClick={() => setRating('review')}>Not yet</button>
          </>
        )}
      </div>
      {shown && rating === 'review' && (
        <a
          className="recall-review"
          href={`#${item.sectionId}`}
          aria-label={`Review this example in ${item.sectionTitle}`}
          onClick={event => focusReviewTarget(event, item.sectionId)}
        >
          Review this example
        </a>
      )}
    </li>
  )
}

export default function RecallCheck({ n, sections, intro }) {
  const items = recallItems(n, sections, intro)
  if (!items.length) return null

  return (
    <section className="pl-col recall-check" id="recall-check" data-recall-check aria-labelledby="recall-check-heading">
      <h2 className="recall-title" id="recall-check-heading" tabIndex={-1}>Quick recall</h2>
      <p className="recall-instruction">Optional. Think of each example in English, then check.</p>
      <ul className="recall-list" role="list">
        {items.map(item => <RecallItem key={`${item.sectionId}-${item.samoan}`} item={item} />)}
      </ul>
    </section>
  )
}

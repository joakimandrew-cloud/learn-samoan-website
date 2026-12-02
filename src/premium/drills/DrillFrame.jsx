/**
 * DrillFrame: the one shell a standalone drill page renders inside (the
 * Tongan site's DrillFrame). It owns the page chrome: the 720px column, the
 * "All drills" back link, the title and blurb, and the practice frame, whose
 * head carries the eyebrow (Chapter N · Level).
 * It also provides the two exits the deck's end card offers, which exist on a
 * drill page and nowhere in a chapter.
 */
import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { DrillEndLinks } from './drill-end-links.js'

export default function DrillFrame({ backTo, chapterNum = null, eyebrow, title, blurb, children }) {
  const endLinks = useMemo(() => ({ backTo, chapterNum }), [backTo, chapterNum])
  return (
    <DrillEndLinks.Provider value={endLinks}>
      <div className="pcs-page">
        <header className="pcs-header">
          {backTo && <Link to={backTo} className="x-frame-back">{'←'} All drills</Link>}
          {title && <h1 className="pcs-title">{title}</h1>}
          {blurb && <p className="pcs-sub">{blurb}</p>}
        </header>
        {/* The frame a chapter's practice wears (chapter-page.css): a 2 px ink frame whose head
            holds the label and the deck's own row. */}
        <section className="lesson-practice embedded-drill">
          <header><span className="pcs-eyebrow">{eyebrow}</span></header>
          <div className="premium-core lesson-core">{children}</div>
        </section>
      </div>
    </DrillEndLinks.Provider>
  )
}

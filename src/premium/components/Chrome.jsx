import EntryMotif from './EntryMotif.jsx'
import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { AnimatePresence, motion as Motion, useIsPresent, useReducedMotion, useScroll, useSpring } from 'motion/react'
import { useCourseAction } from '../lib/course-action.js'
import { Tile } from './Tile.jsx'
import { CHAPTER_COUNT, COURSE_NAME } from '@app/lib/course.js'

const GAMES_LINK = { to: '/games', label: 'Games' }
const NAV = [
  { to: '/chapters', label: 'Chapters', related: /^\/__proto\/chapter\/\d/ },
  { to: '/drills', label: 'Drills', related: /^\/drill\// },
  GAMES_LINK,
  { to: '/quizzes', label: 'Quizzes' },
  { to: '/cards', label: 'Flip cards' },
  { to: '/dictionary', label: 'Dictionary' },
  { to: '/reference', label: 'Reference', related: /^\/(charts|introduction|pronunciation|alphabet|greetings|word-lists)\/?$/ },
]

const MENU_NAV = NAV.some(n => n.to === GAMES_LINK.to) ? NAV : [...NAV, GAMES_LINK]
const MENU_LINKS = [{ to: '/', label: 'Home' }, ...MENU_NAV]
const CHAPTER_PATH = /^\/(?:chapters|__proto\/chapter)\/\d+\/?$/

// The chapter reader uses the compact header as its contents bar.
const SLIM_QUERY = '(max-width: 699.98px)'

export function Wordmark({ inert = false }) {
  return (
    <Link to="/" className="wm" aria-label={`${COURSE_NAME}, home`} inert={inert}>
      <Tile kind="block" className="wm-mark" />
      <span className="wm-text">{COURSE_NAME}</span>
    </Link>
  )
}

function MenuSheet({ to, label, other, onNavigate }) {
  const present = useIsPresent()
  const reduced = useReducedMotion()
  return (
    <Motion.div
      id="site-menu"
      className="sheet band grain"
      inert={!present}
      aria-hidden={!present}
      initial={reduced ? false : { clipPath: 'inset(0 0 100% 0)' }}
      animate={{ clipPath: 'inset(0 0 0% 0)' }}
      exit={{ clipPath: 'inset(0 0 100% 0)' }}
      transition={{ duration: reduced ? 0 : .55, ease: [.76, 0, .24, 1] }}
      onClick={event => {
        if (event.target.closest('a')) onNavigate()
      }}
    >
      <nav className="sheet-nav" aria-label="Menu">
        {MENU_LINKS.map((entry, index) => (
          <Motion.div
            key={entry.to}
            initial={reduced ? false : { y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: reduced ? 0 : .18 + index * .05, duration: reduced ? 0 : .6, ease: [.16, 1, .3, 1] }}
          >
            <NavLink to={entry.to} className="sheet-link display">{entry.label}</NavLink>
          </Motion.div>
        ))}
      </nav>
      <div className="sheet-foot">
        <Link to={to} state={{ courseResume: true }} className="btn btn-primary">{label} <EntryMotif size={20} /></Link>
        {other && <Link to={other.to} state={{ courseResume: true, courseDetour: true }} className="btn btn-ghost">{other.label}</Link>}
        <Link to="/reference" className="btn btn-ghost">Pronunciation and reference</Link>
      </div>
    </Motion.div>
  )
}

export function Header({ progress = false }) {
  const [menuLocation, setMenuLocation] = useState(null)
  const [hidden, setHidden] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const { key, pathname } = useLocation()
  const open = menuLocation === key
  const readingChapter = CHAPTER_PATH.test(pathname)
  const menuRef = useRef(null)
  const headerRef = useRef(null)
  const toggleRef = useRef(null)
  const { scrollYProgress } = useScroll()
  const bar = useSpring(scrollYProgress, { stiffness: 140, damping: 28, mass: .3 })

  useEffect(() => {
    let last = window.scrollY
    const onScroll = () => {
      const y = window.scrollY
      setScrolled(y > 8)
      // On a chapter page, scrolling up to reread keeps the bar out of the text.
      if (window.matchMedia(SLIM_QUERY).matches) setHidden(false)
      else if (!open && !headerRef.current?.contains(document.activeElement)) {
        if (readingChapter) setHidden(y > 240)
        else if (y > 240 && y > last + 2) setHidden(true)
        else if (y < last - 2) setHidden(false)
      }
      last = y
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [open, readingChapter])

  // A window narrowed to the slim header brings a hidden header back.
  useEffect(() => {
    const slim = window.matchMedia(SLIM_QUERY)
    const onSlim = () => { if (slim.matches) setHidden(false) }
    slim.addEventListener('change', onSlim)
    return () => slim.removeEventListener('change', onSlim)
  }, [])

  useEffect(() => {
    if (!open) return
    const previousOverflow = document.documentElement.style.overflow
    document.documentElement.style.overflow = 'hidden'
    const onKey = (e) => {
      // A drill's page-level shortcuts must not answer behind the open menu.
      // Native link/button activation still runs because default is preserved.
      e.stopPropagation()
      if (e.key === 'Escape') {
        setMenuLocation(null)
        toggleRef.current?.focus()
      }
      if (e.key !== 'Tab') return
      const controls = [...menuRef.current.querySelectorAll('a[href], button:not(:disabled), summary, [tabindex="0"]')]
        .filter(node => node.getClientRects().length > 0 && !node.closest('[inert]'))
      const first = controls[0]
      const last = controls.at(-1)
      const outside = !menuRef.current.contains(document.activeElement)
      if ((e.shiftKey && document.activeElement === first) || (!e.shiftKey && document.activeElement === last) || outside) {
        e.preventDefault()
        ;(e.shiftKey ? last : first)?.focus()
      }
    }
    const desktop = window.matchMedia('(width > 880px)')
    const onResize = () => {
      if (!desktop.matches) return
      setMenuLocation(null)
      requestAnimationFrame(() => headerRef.current?.querySelector('.wm')?.focus())
    }
    window.addEventListener('keydown', onKey, true)
    desktop.addEventListener('change', onResize)
    return () => {
      window.removeEventListener('keydown', onKey, true)
      desktop.removeEventListener('change', onResize)
      document.documentElement.style.overflow = previousOverflow
    }
  }, [open])

  // Sticky bars below the header read this to slide up when it hides.
  useEffect(() => {
    document.documentElement.dataset.hdr = hidden ? 'hidden' : 'shown'
  }, [hidden])


  const courseAction = useCourseAction()
  const hideCta = readingChapter || /^\/(quizzes|drills?)(\/|$)/.test(pathname)
  const toggleMenu = () => {
    if (!open) setHidden(false)
    setMenuLocation(open ? null : key)
  }

  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <div className="navigation-shell" ref={menuRef} role={open ? 'dialog' : undefined} aria-modal={open || undefined} aria-label={open ? 'Site menu' : undefined} onFocusCapture={event => {
        if (headerRef.current?.contains(event.target)) setHidden(false)
      }}>
        <header ref={headerRef} className={`hdr${hidden ? ' is-hidden' : ''}${scrolled ? ' is-scrolled' : ''}`}>
          <div className="hdr-in">
            <Wordmark inert={open} />
            {/* Contents.jsx inserts the compact chapter controls here. */}
            <div className="hdr-chapter" id="hdr-chapter" inert={open} />
            <nav className="hdr-nav" aria-label="Main" inert={open}>
              {NAV.map(entry => (
                <NavLink key={entry.to} to={entry.to} className={({ isActive }) => `hdr-link${isActive || entry.related?.test(pathname) ? ' is-active' : ''}`}>
                  {entry.label}
                </NavLink>
              ))}
            </nav>
            <div className="hdr-cta">
              {!hideCta && <Link to={courseAction.to} state={{ courseResume: true }} className="btn btn-primary btn-sm" inert={open}>{courseAction.label}</Link>}
              <button ref={toggleRef} type="button" className="hdr-burger" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} aria-controls={open ? 'site-menu' : undefined} onClick={toggleMenu}>
                <span /><span />
              </button>
            </div>
          </div>
          {progress && <Motion.div className="hdr-progress" style={{ scaleX: bar }} />}
        </header>

        <AnimatePresence>
          {open && <MenuSheet {...courseAction} onNavigate={() => setMenuLocation(null)} />}
        </AnimatePresence>
      </div>
    </>
  )
}

export function Footer() {
  const compact = useLocation().pathname === '/'
  return (
    <footer className={`ftr band grain${compact ? ' ftr--compact' : ''}`}>
      <div className="ftr-band" aria-hidden="true">
        {Array.from({ length: 80 }, (_, index) => (
          <Tile key={index} kind={index % 2 ? 'ring' : 'block'} invert={index % 2 === 1} />
        ))}
      </div>
      <div className="wrap ftr-grid">
        <div className="ftr-brand">
          {compact ? <Wordmark /> : <>
            <Tile kind="block" className="ftr-mark" />
            <p className="ftr-big display">{COURSE_NAME}.<br />One sentence<br />at a time.</p>
          </>}
        </div>
        <div className="ftr-col">
          <h2>Learn</h2>
          <Link to="/chapters">All {CHAPTER_COUNT} chapters</Link>
          <Link to="/chapters/1">Chapter 1</Link>
          <Link to="/drills">Drills</Link>
          <Link to="/games">Games</Link>
          <Link to="/quizzes">Quizzes</Link>
          <Link to="/cards">Flip cards</Link>
          <Link to="/dictionary">Dictionary</Link>
          <Link to="/charts">Reference charts</Link>
        </div>
        <div className="ftr-col">
          <h2>Reference</h2>
          <Link to="/introduction">Sounds and spelling</Link>
          <Link to="/pronunciation">Pronunciation guide</Link>
          <Link to="/alphabet">The alphabet</Link>
          <Link to="/greetings">Greetings</Link>
          <Link to="/word-lists">Word lists</Link>
        </div>
        <div className="ftr-col">
          <h2>The course</h2>
          <span className="ftr-note">{CHAPTER_COUNT} chapters, Beginner to Advanced.</span>
          <span className="ftr-note">Every chapter has worked examples, exercises with answers and a 10-question quiz.</span>
        </div>
      </div>
      <div className="wrap ftr-colophon">
        <span>{COURSE_NAME} · © 2026 Andrew Joakim</span>
      </div>
    </footer>
  )
}

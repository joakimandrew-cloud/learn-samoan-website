// The turns a figure takes in the page-wide queue (plan 2026-11-09-figure-loops): what each turn shows, when, that
// every turn hands the queue on once its change has settled, and that a figure the student has used goes on by itself
// (DECISIONS 2026-12-03).
import fs from 'node:fs'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { LOOP_BACK_MS, LOOP_FIRST_MS, LOOP_HOLD_MS, LOOP_LEAD_MS, takePlace } from '../src/premium/figure-engine/lib/clock.js'
import { nextTurn, roundTurn, SETTLE_MS } from '../src/premium/components/interactive/loop.js'

// A turn that records what it was asked to do, and when.
function fakeTurn(first = false) {
  const log = []
  const turn = {
    first,
    later: (fn, ms) => log.push({ ms, fn }),
    done: () => {},
  }
  return { turn, log }
}

describe('the loop timing', () => {
  it('holds a finished example 3.2 s and leads the next one in 0.6 s, as on the Tongan site', () => {
    expect(LOOP_HOLD_MS).toBe(3200)
    expect(LOOP_LEAD_MS).toBe(600)
  })

  it('shows its first change within a second, and goes on ten seconds after the student', () => {
    expect(LOOP_FIRST_MS).toBe(1000)
    expect(LOOP_BACK_MS).toBe(10000)
  })

  it('a next turn holds the example showing, brings in the next, and passes on once it has settled', () => {
    const { turn, log } = fakeTurn()
    const advance = () => {}
    nextTurn(advance)(turn)
    expect(log.map(item => item.ms)).toEqual([LOOP_HOLD_MS, LOOP_HOLD_MS + SETTLE_MS])
    expect(log[0].fn).toBe(advance)
    expect(log[1].fn).toBe(turn.done)
  })

  it('the first next turn since it came into view changes after a second', () => {
    const { turn, log } = fakeTurn(true)
    nextTurn(() => {})(turn)
    expect(log.map(item => item.ms)).toEqual([LOOP_FIRST_MS, LOOP_FIRST_MS + SETTLE_MS])
  })

  it('a round turn shows every state in order, comes back to the first, and passes on last', () => {
    const { turn, log } = fakeTurn()
    const shown = []
    roundTurn(3, i => shown.push(i), { dwell: 2600 })(turn)
    const steps = log.slice(0, -1)
    steps.forEach(item => item.fn())
    expect(shown).toEqual([1, 2, 0])
    expect(steps.map(item => item.ms)).toEqual([2600, 5200, 7800])
    expect(log.at(-1)).toEqual({ ms: 7800 + SETTLE_MS, fn: turn.done })
  })

  it('the first round since it came into view starts after a second and then keeps its pace', () => {
    const { turn, log } = fakeTurn(true)
    roundTurn(3, () => {}, { dwell: 2600 })(turn)
    expect(log.map(item => item.ms)).toEqual([1000, 3600, 6200, 6200 + SETTLE_MS])
  })

  it('a round goes on from the state the student left, and ends on the first', () => {
    const { turn, log } = fakeTurn()
    const shown = []
    roundTurn(5, i => shown.push(i), { at: 3 })(turn)
    log.slice(0, -1).forEach(item => item.fn())
    expect(shown).toEqual([4, 0])
    expect(log.at(-1)).toEqual({ ms: 2 * LOOP_HOLD_MS + SETTLE_MS, fn: turn.done })
  })

  it('a two-form round goes to the second form and back, like a statement and its question', () => {
    const { turn, log } = fakeTurn()
    const shown = []
    roundTurn(2, i => shown.push(i))(turn)
    log.slice(0, -1).forEach(item => item.fn())
    expect(shown).toEqual([1, 0])
    expect(log.at(-1).ms).toBe(2 * LOOP_HOLD_MS + SETTLE_MS)
  })
})

// One figure on a page with no page: a node the queue can watch, and an observer the test speaks for.
describe('a figure in the queue', () => {
  const placed = []
  let watchers

  beforeEach(() => {
    watchers = new Map()
    vi.useFakeTimers()
    // A page is never at its first millisecond when a figure runs, and the queue reads 0 as "has not run yet".
    vi.advanceTimersByTime(1000)
    vi.stubGlobal('IntersectionObserver', class {
      constructor(tell) { this.tell = tell }
      observe(node) { watchers.set(node, this.tell) }
      disconnect() {}
    })
  })
  afterEach(() => {
    placed.splice(0).forEach(place => place.leave())
    vi.unstubAllGlobals()
    vi.useRealTimers()
  })

  const seen = (ratio, { height = 400, screen = 800 } = {}) => ({
    isIntersecting: ratio > 0,
    intersectionRatio: ratio,
    intersectionRect: { height: ratio * height },
    rootBounds: { height: screen },
  })

  // Each of its turns lasts `length` ms; `log` keeps what happened to it, in order.
  function figure(id, { length = 2000, busy } = {}) {
    const listeners = {}
    const node = {
      dataset: {},
      ownerDocument: { activeElement: null },
      contains: el => Boolean(el) && el.inside === id,
      addEventListener: (type, fn) => { listeners[type] = fn },
      removeEventListener: type => { delete listeners[type] },
    }
    // Focus lands on one of its buttons, by the keyboard or by a click; blur() takes it off the page.
    const focus = by => {
      const button = { inside: id, matches: q => q === ':focus-visible' && by === 'keyboard' }
      node.ownerDocument.activeElement = button
      listeners.focusin({ target: button })
    }
    const blur = () => { node.ownerDocument.activeElement = null }
    const log = []
    const handlers = {
      current: {
        play: turn => {
          log.push(turn.first ? 'first' : 'turn')
          turn.later(turn.done, length)
        },
        away: () => log.push('away'),
        interrupt: () => log.push('interrupt'),
        back: () => log.push('back'),
        busy,
      },
    }
    const place = takePlace({ id, node, handlers })
    placed.push(place)
    return { log, node, focus, blur, stop: place.stop, scrollTo: (...crossings) => watchers.get(node)(crossings) }
  }

  it('starts by itself once half of it is in view, and keeps going', () => {
    const f = figure('a')
    f.scrollTo(seen(0.3))
    expect(f.log).toEqual([])
    f.scrollTo(seen(0.5))
    expect(f.log).toEqual(['first'])
    vi.advanceTimersByTime(4000)
    expect(f.log).toEqual(['first', 'turn', 'turn'])
  })

  it('runs where it is too tall for half of it to show, while it covers half the screen', () => {
    const f = figure('a')
    f.scrollTo(seen(0.25, { height: 1154, screen: 560 }))
    expect(f.log).toEqual(['first'])
    const g = figure('b')
    g.scrollTo(seen(0.25, { height: 1154, screen: 900 }))
    vi.advanceTimersByTime(60000)
    expect(g.log).toEqual([])
  })

  it('goes by where it is now when several crossings arrive at once', () => {
    const f = figure('a')
    f.scrollTo(seen(0.1), seen(0.5), seen(1))
    expect(f.log).toEqual(['first'])
  })

  it('moves one figure at a time, and two in view take turns', () => {
    const a = figure('a')
    const b = figure('b')
    a.scrollTo(seen(1))
    b.scrollTo(seen(1))
    expect([a.log.length, b.log.length]).toEqual([1, 0])
    expect([a.node.dataset.running, b.node.dataset.running]).toEqual(['true', undefined])
    vi.advanceTimersByTime(2000)
    expect([a.log.length, b.log.length]).toEqual([1, 1])
    vi.advanceTimersByTime(2000)
    expect([a.log.length, b.log.length]).toEqual([2, 1])
  })

  it('two figures half in view take turns even where one shows more than the other', () => {
    const a = figure('a')
    const b = figure('b')
    b.scrollTo(seen(0.6))
    a.scrollTo(seen(1))
    vi.advanceTimersByTime(7000)
    expect(b.log).toEqual(['first', 'turn'])
    expect(a.log).toEqual(['first', 'turn'])
  })

  it('a figure that has slipped under half gives way at once to one that has come in', () => {
    const a = figure('a', { length: 12000 })
    const b = figure('b')
    a.scrollTo(seen(1))
    a.scrollTo(seen(0.3))
    expect(a.log).toEqual(['first'])
    b.scrollTo(seen(0.5))
    expect(a.log).toEqual(['first', 'away'])
    expect(b.log).toEqual(['first'])
    expect([a.node.dataset.running, b.node.dataset.running]).toEqual([undefined, 'true'])
    // It had not finished, so when it is back it starts as it did the first time.
    a.scrollTo(seen(0.9))
    vi.advanceTimersByTime(2000)
    expect(a.log).toEqual(['first', 'away', 'first'])
  })

  it('with nobody waiting, one that has slipped under half finishes its turn', () => {
    const f = figure('a')
    f.scrollTo(seen(1))
    f.scrollTo(seen(0.3))
    vi.advanceTimersByTime(60000)
    expect(f.log).toEqual(['first'])
    expect(f.node.dataset.running).toBeUndefined()
  })

  it('rests when it is scrolled away, and starts afresh when it comes back', () => {
    const f = figure('a')
    f.scrollTo(seen(1))
    f.scrollTo(seen(0))
    vi.advanceTimersByTime(60000)
    expect(f.log).toEqual(['first', 'away'])
    f.scrollTo(seen(1))
    expect(f.log).toEqual(['first', 'away', 'first'])
  })

  it('stops at a tap, and goes on by itself ten seconds later', () => {
    const f = figure('a')
    f.scrollTo(seen(1))
    f.stop()
    expect(f.log).toEqual(['first', 'interrupt'])
    expect(f.node.dataset.running).toBeUndefined()
    vi.advanceTimersByTime(LOOP_BACK_MS - 1)
    expect(f.log).toEqual(['first', 'interrupt'])
    vi.advanceTimersByTime(1)
    expect(f.log).toEqual(['first', 'interrupt', 'back', 'first'])
    vi.advanceTimersByTime(2000)
    expect(f.log.at(-1)).toBe('turn')
  })

  it('counts the ten seconds from the last tap', () => {
    const f = figure('a')
    f.scrollTo(seen(1))
    for (let i = 0; i < 4; i += 1) {
      f.stop()
      vi.advanceTimersByTime(6000)
    }
    expect(f.log).toEqual(['first', 'interrupt'])
    vi.advanceTimersByTime(4000)
    expect(f.log).toEqual(['first', 'interrupt', 'back', 'first'])
  })

  it('a figure left for another one in view goes on in its turn', () => {
    const a = figure('a')
    const b = figure('b')
    a.scrollTo(seen(1))
    b.scrollTo(seen(1))
    a.stop()
    expect(b.log).toEqual(['first'])
    vi.advanceTimersByTime(LOOP_BACK_MS + 2000)
    expect(a.log.slice(0, 4)).toEqual(['first', 'interrupt', 'back', 'first'])
  })

  it('waits while the student is still at work in it', () => {
    let working = true
    const f = figure('a', { busy: () => working })
    f.scrollTo(seen(1))
    f.stop()
    vi.advanceTimersByTime(5 * LOOP_BACK_MS)
    expect(f.log).toEqual(['first', 'interrupt'])
    working = false
    vi.advanceTimersByTime(LOOP_BACK_MS)
    expect(f.log).toEqual(['first', 'interrupt', 'back', 'first'])
  })

  it('waits while a keyboard reader is on one of its buttons', () => {
    const f = figure('a')
    f.scrollTo(seen(1))
    f.focus('keyboard')
    f.stop()
    vi.advanceTimersByTime(5 * LOOP_BACK_MS)
    expect(f.log).toEqual(['first', 'interrupt'])
    f.blur()
    vi.advanceTimersByTime(LOOP_BACK_MS)
    expect(f.log).toEqual(['first', 'interrupt', 'back', 'first'])
  })

  it('does not wait for a button that was clicked and still has the focus', () => {
    const f = figure('a')
    f.scrollTo(seen(1))
    f.focus('mouse')
    f.stop()
    vi.advanceTimersByTime(LOOP_BACK_MS)
    expect(f.log).toEqual(['first', 'interrupt', 'back', 'first'])
  })

  it('holds a frame a capture tool has sought, whatever is tapped after it', () => {
    const f = figure('a')
    f.scrollTo(seen(1))
    f.stop(true)
    f.stop()
    vi.advanceTimersByTime(20 * LOOP_BACK_MS)
    expect(f.log).toEqual(['first', 'interrupt'])
  })

  it('leaves nothing running behind it', () => {
    const f = figure('a')
    f.scrollTo(seen(1))
    f.stop()
    placed.pop().leave()
    expect(vi.getTimerCount()).toBe(0)
    vi.advanceTimersByTime(60000)
    expect(f.log).toEqual(['first', 'interrupt'])
  })
})

describe('a swipe that scrolls the page', () => {
  // A finger going down on a figure is most often the start of a swipe: only a click, or a key, is the student's.
  it.each(['../src/premium/figure-engine/Figure.jsx', '../src/premium/components/interactive/loop.js'])('is never taken for a tap in %s', file => {
    const source = fs.readFileSync(new URL(file, import.meta.url), 'utf8')
    expect(source).not.toMatch(/pointer-?down|touch-?start|mouse-?down/i)
    expect(source).toMatch(/onClickCapture=|addEventListener\('click'/)
  })
})

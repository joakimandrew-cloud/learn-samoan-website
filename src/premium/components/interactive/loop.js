/**
 * An Interactive figure's place in the page-wide queue the moving figures use
 * (figure-engine/lib/clock.js; plan 2026-11-09-figure-loops). While at least half of its
 * figure panel is in view and nothing else is moving, it takes a turn and shows its next
 * example, and it keeps going; two figures in view take their turns one after the other.
 * The first change comes a second after it is scrolled to. A tap, a click or a key press
 * anywhere in the panel hands it to the student; ten seconds after their last one it goes
 * on by itself from the example showing. A swipe that only scrolls the page is not a tap.
 * With reduced motion, or ?still on a test build, it never moves. It only ever shows the
 * examples its data already holds, in their own order.
 *
 * The panel carries `data-loop` ("on" while it loops, "off" while the student has it) and
 * `data-example` (the example showing), which scripts/figure-loop-sweep.cjs reads.
 */
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { LOOP_FIRST_MS, LOOP_HOLD_MS, reducedMotion, stillPage, useAutoTurn } from '../../figure-engine/lib/clock.js'

/** How long a change takes to settle before the turn passes on, so two never move at once. */
export const SETTLE_MS = 600

/** A turn that shows one more example: the one showing holds, then the next comes in. */
export const nextTurn = advance => turn => {
  const hold = turn.first ? LOOP_FIRST_MS : LOOP_HOLD_MS
  turn.later(advance, hold)
  turn.later(turn.done, hold + SETTLE_MS)
}

/** A turn that goes round the states of one example, from the one showing (`at`) on to the first again. */
export const roundTurn = (count, show, { at = 0, dwell = LOOP_HOLD_MS } = {}) => turn => {
  const hold = turn.first ? LOOP_FIRST_MS : dwell
  const steps = count - at
  for (let i = 1; i <= steps; i += 1) turn.later(() => show((at + i) % count), hold + dwell * (i - 1))
  turn.later(turn.done, hold + dwell * (steps - 1) + SETTLE_MS)
}

/**
 * `rootRef` is the Interactive's own element; the queue watches the figure panel around it.
 * `count` is how many examples there are (one or none never loops), `at` the one showing.
 * `busy` is true while the student is at a task in it, so it waits for them to finish.
 * Returns `auto`: true while it loops, so a live region can stay quiet until the student
 * takes over.
 */
export function useLoop({ id, rootRef, count, at, play, away, busy }) {
  // It moves at all: never with reduced motion. `auto` is false while the student has it.
  const [moves] = useState(() => !reducedMotion() && !stillPage())
  const [auto, setAuto] = useState(moves)
  const panel = useRef(null)
  useLayoutEffect(() => {
    panel.current = rootRef.current?.closest('figure') ?? rootRef.current
  }, [rootRef])
  const loops = count > 1
  const stop = useAutoTurn({ id: `ix:${id}`, rootRef: panel, enabled: moves && loops, play, away, busy, back: () => setAuto(true) })
  const takeOver = useCallback(() => {
    stop()
    setAuto(false)
  }, [stop])

  useEffect(() => {
    const node = panel.current
    if (!node || !moves || !loops) return undefined
    node.addEventListener('click', takeOver, true)
    node.addEventListener('keydown', takeOver, true)
    return () => {
      node.removeEventListener('click', takeOver, true)
      node.removeEventListener('keydown', takeOver, true)
    }
  }, [loops, moves, takeOver])

  useEffect(() => {
    const node = panel.current
    if (!node) return undefined
    if (loops) node.dataset.loop = auto ? 'on' : 'off'
    node.dataset.example = String(at)
    return () => {
      delete node.dataset.loop
      delete node.dataset.example
    }
  }, [at, auto, loops])

  return auto && loops
}

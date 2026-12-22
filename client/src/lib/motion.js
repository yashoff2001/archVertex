/**
 * Motion primitives, built on anime.js.
 *
 * Every animation the site drives from JavaScript goes through this module,
 * so timing, easing and the reduced-motion escape hatch stay in one place.
 * CSS keeps the things it does best — hover states and infinite ambient
 * loops; anime.js drives anything sequenced, scrubbed or interpolated.
 *
 * Each helper returns a cleanup function, so it can be returned straight
 * from a `useEffect`.
 */
import { animate, createTimeline, onScroll, stagger, svg, text, utils } from 'animejs'

/* Mirrors the easing tokens in index.css, so JS and CSS motion match. */
export const easeSoft = 'cubicBezier(0.22, 0.61, 0.36, 1)'
export const easeSpring = 'cubicBezier(0.34, 1.4, 0.64, 1)'
export const easeOutExpo = 'cubicBezier(0.16, 1, 0.3, 1)'

export const duration = {
  fast: 400,
  base: 700,
  slow: 1100,
}

const noop = () => {}

/** True when the visitor has asked their OS to limit motion. */
export function prefersReducedMotion() {
  if (typeof window === 'undefined' || !window.matchMedia) return false
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

/**
 * Runs `onEnter` the first time `node` scrolls into view, then stops
 * observing. Calls straight through where IntersectionObserver is missing.
 *
 * @returns {() => void} cleanup
 */
export function onceInView(node, onEnter, { threshold = 0.12, rootMargin = '0px 0px -40px 0px' } = {}) {
  if (!node) return noop

  if (typeof IntersectionObserver === 'undefined') {
    onEnter()
    return noop
  }

  const observer = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting) return
      observer.disconnect()
      onEnter()
    },
    { threshold, rootMargin },
  )

  observer.observe(node)
  return () => observer.disconnect()
}

/* ------------------------------------------------------------------ Rise */

/**
 * The house entrance: fade up with a touch of defocus, so content settles
 * into place rather than sliding. Plays immediately — use it for anything
 * already in view on load.
 *
 * @returns {() => void} cleanup
 */
export function rise(targets, {
  delay = 0,
  gap = 110,
  distance = 28,
  blur = 5,
  duration: dur = duration.slow,
} = {}) {
  const list = Array.isArray(targets) ? targets.filter(Boolean) : targets
  if (!list || (Array.isArray(list) && list.length === 0)) return noop

  if (prefersReducedMotion()) {
    utils.set(list, { opacity: 1, y: 0, filter: 'blur(0px)' })
    return noop
  }

  const animation = animate(list, {
    opacity: [0, 1],
    y: [distance, 0],
    filter: [`blur(${blur}px)`, 'blur(0px)'],
    duration: dur,
    delay: Array.isArray(list) || typeof list === 'string' ? stagger(gap, { start: delay }) : delay,
    ease: easeOutExpo,
  })

  return () => animation.revert()
}

/**
 * The same entrance, held back until `node` scrolls into view.
 * With `childSelector` the matching descendants are staggered instead of
 * the wrapper moving as one block.
 *
 * @returns {() => void} cleanup
 */
export function riseOnScroll(node, {
  delay = 0,
  distance = 24,
  blur = 5,
  childSelector = null,
  childStagger = 90,
} = {}) {
  if (!node) return noop

  const targets = childSelector ? Array.from(node.querySelectorAll(childSelector)) : node
  if (Array.isArray(targets) && targets.length === 0) return noop

  const hidden = { opacity: 0, y: distance, filter: `blur(${blur}px)` }
  const shown = { opacity: 1, y: 0, filter: 'blur(0px)' }

  // When the children are the ones moving, the wrapper has to come out of
  // the `reveal` class's pre-animation state itself — nothing else will
  // clear it, and it would keep the whole block invisible.
  if (childSelector) utils.set(node, shown)

  if (prefersReducedMotion()) {
    utils.set(targets, shown)
    return noop
  }

  // Hide up front so nothing flashes before the observer fires.
  utils.set(targets, hidden)

  let animation = null
  const stop = onceInView(node, () => {
    animation = animate(targets, {
      opacity: shown.opacity,
      y: shown.y,
      filter: shown.filter,
      duration: duration.slow,
      delay: childSelector ? stagger(childStagger, { start: delay }) : delay,
      ease: easeOutExpo,
    })
  })

  return () => {
    stop()
    animation?.pause()
  }
}

/* ------------------------------------------------------------ Split text */

/**
 * Splits a heading into lines and lifts each one out from behind a mask,
 * the way a printed line would be uncovered. Re-splits on resize, so the
 * reveal survives a reflow.
 *
 * @param {HTMLElement} node
 * @param {{ delay?: number, gap?: number, onScroll?: boolean }} options
 * @returns {() => void} cleanup
 */
export function revealLines(node, { delay = 0, gap = 90, onScroll: whenInView = false } = {}) {
  if (!node) return noop

  if (prefersReducedMotion()) return noop

  // `accessible` keeps the original text in the a11y tree; `wrap: 'clip'`
  // gives every line its own overflow-hidden mask to travel out of.
  const split = text.splitText(node, {
    lines: { wrap: 'clip' },
    accessible: true,
  })

  let cancelled = false
  let stop = noop

  split.addEffect(({ lines }) => {
    if (cancelled) return undefined

    const play = () =>
      animate(lines, {
        y: ['110%', '0%'],
        opacity: [0, 1],
        duration: duration.slow,
        delay: stagger(gap, { start: delay }),
        ease: easeOutExpo,
      })

    if (!whenInView) return play()

    utils.set(lines, { y: '110%', opacity: 0 })
    stop = onceInView(node, play)
    return () => stop()
  })

  return () => {
    cancelled = true
    stop()
    split.revert()
  }
}

/* -------------------------------------------------------------- Marquee */

/**
 * Scrolls a track sideways, for ever. The caller renders the content
 * twice; the track travels exactly half its width, so the seam never
 * shows.
 *
 * @returns {() => void} cleanup
 */
export function marquee(node, { duration: dur = 32000, reverse = false } = {}) {
  if (!node || prefersReducedMotion()) return noop

  const animation = animate(node, {
    x: reverse ? ['-50%', '0%'] : ['0%', '-50%'],
    duration: dur,
    ease: 'linear',
    loop: true,
  })

  // Slow right down while the pointer is over it, rather than stopping
  // dead — the band stays readable without the motion snapping off.
  const slow = () => { animation.speed = 0.15 }
  const resume = () => { animation.speed = 1 }
  node.addEventListener('pointerenter', slow)
  node.addEventListener('pointerleave', resume)

  return () => {
    node.removeEventListener('pointerenter', slow)
    node.removeEventListener('pointerleave', resume)
    animation.revert()
  }
}

/* -------------------------------------------------------------- Parallax */

/**
 * Drifts `node` vertically as the page scrolls past `trigger`. The animation
 * is scrubbed by scroll position rather than played, and smoothed so it
 * lags the scroll slightly.
 *
 * @returns {() => void} cleanup
 */
export function parallax(node, { trigger = node, distance = '6%', smooth = 18 } = {}) {
  if (!node || prefersReducedMotion()) return noop

  const amount = String(distance).replace('-', '')
  const animation = animate(node, {
    y: [`-${amount}`, amount],
    ease: 'linear',
    autoplay: onScroll({
      target: trigger,
      enter: 'top bottom',
      leave: 'bottom top',
      sync: smooth,
    }),
  })

  return () => animation.revert()
}

/**
 * Slow settle on a hero photograph: starts overscaled and eases back to
 * its natural size over the first couple of seconds.
 *
 * @returns {() => void} cleanup
 */
export function settleImage(node, { from = 1.2, to = 1.1, duration: dur = 2600 } = {}) {
  if (!node) return noop

  if (prefersReducedMotion()) {
    utils.set(node, { scale: to })
    return noop
  }

  const animation = animate(node, {
    scale: [from, to],
    duration: dur,
    ease: easeOutExpo,
  })

  return () => animation.revert()
}

/**
 * Travelling tick inside a scroll cue: falls down the rail, over and over.
 *
 * @returns {() => void} cleanup
 */
export function scrollCue(node, { duration: dur = 2000 } = {}) {
  if (!node || prefersReducedMotion()) return noop

  // Percentages are of the tick's own height, so it clears the rail at
  // both ends regardless of how tall the rail is.
  const animation = animate(node, {
    y: ['-100%', '300%'],
    duration: dur,
    ease: easeSoft,
    loop: true,
  })

  return () => animation.revert()
}

/* --------------------------------------------------------------- Counter */

/**
 * Tweens from 0 to `target`, handing each frame's value to `onValue`, once
 * `node` scrolls into view.
 *
 * @returns {() => void} cleanup
 */
export function countUp(node, target, { onValue, duration: dur = 1600, delay = 0 } = {}) {
  if (!node || typeof onValue !== 'function') return noop

  if (prefersReducedMotion()) {
    onValue(target)
    return noop
  }

  let animation = null
  const stop = onceInView(
    node,
    () => {
      const state = { n: 0 }
      animation = animate(state, {
        n: target,
        duration: dur,
        delay,
        ease: 'out(3)',
        onUpdate: () => onValue(state.n),
        onComplete: () => onValue(target),
      })
    },
    { threshold: 0.4, rootMargin: '0px' },
  )

  return () => {
    stop()
    animation?.pause()
  }
}

/* ----------------------------------------------------------- Drawn lines */

/**
 * Draws SVG strokes on, in order, once `root` scrolls into view.
 * `selector` matches geometry elements inside `root`.
 *
 * @returns {() => void} cleanup
 */
export function drawIn(root, selector, { duration: dur = 2000, gap = 260, delay = 0 } = {}) {
  if (!root) return noop

  const paths = Array.from(root.querySelectorAll(selector))
  if (paths.length === 0) return noop

  const drawables = svg.createDrawable(paths)

  if (prefersReducedMotion()) {
    utils.set(drawables, { draw: '0 1' })
    return noop
  }

  utils.set(drawables, { draw: '0 0' })

  let animation = null
  const stop = onceInView(root, () => {
    animation = animate(drawables, {
      draw: '0 1',
      duration: dur,
      delay: stagger(gap, { start: delay }),
      ease: easeOutExpo,
    })
  })

  return () => {
    stop()
    animation?.pause()
  }
}

/**
 * Wipes a hairline in from the left once it reaches the viewport.
 *
 * @returns {() => void} cleanup
 */
export function wipeIn(node, { duration: dur = 1100, threshold = 0.9 } = {}) {
  if (!node) return noop

  if (prefersReducedMotion()) {
    utils.set(node, { scaleX: 1 })
    return noop
  }

  utils.set(node, { scaleX: 0 })

  let animation = null
  const stop = onceInView(node, () => {
    animation = animate(node, {
      scaleX: [0, 1],
      duration: dur,
      ease: easeOutExpo,
    })
  }, { threshold, rootMargin: '0px' })

  return () => {
    stop()
    animation?.pause()
  }
}

/* ----------------------------------------------------------------- Drift */

/**
 * Very slow vertical drift, so decorative graphics are never completely
 * still. Loops back and forth until cleaned up.
 *
 * @returns {() => void} cleanup
 */
export function drift(node, { distance = 12, duration: dur = 9000 } = {}) {
  if (!node || prefersReducedMotion()) return noop

  const animation = animate(node, {
    y: [-distance, distance],
    duration: dur,
    ease: 'inOutSine',
    loop: true,
    alternate: true,
  })

  return () => animation.revert()
}

/* -------------------------------------------------------- Page transition */

/**
 * Route change: a hairline sweeps the top of the window while the incoming
 * page rises into place. Both are one timeline so they stay in step.
 *
 * @returns {() => void} cleanup
 */
export function pageTransition({ page, sweep }) {
  if (!page && !sweep) return noop

  if (prefersReducedMotion()) {
    if (page) utils.set(page, { opacity: 1, y: 0 })
    if (sweep) utils.set(sweep, { opacity: 0 })
    return noop
  }

  const timeline = createTimeline({ defaults: { ease: easeOutExpo } })

  if (sweep) {
    utils.set(sweep, { scaleX: 0, opacity: 1 })
    timeline.add(sweep, { scaleX: [0, 1], duration: 620 }, 0)
    timeline.add(sweep, { opacity: [1, 0], duration: 280 }, 620)
  }

  if (page) {
    utils.set(page, { opacity: 0, y: 12 })
    timeline.add(
      page,
      {
        opacity: [0, 1],
        y: [12, 0],
        duration: 600,
        // Drop the inline styles once the page has arrived. Left in place,
        // the transform would make `main` the containing block for every
        // fixed-position descendant inside the page, and the opacity would
        // trap them in its stacking context.
        onComplete: () => {
          page.style.transform = ''
          page.style.opacity = ''
        },
      },
      60,
    )
  }

  return () => timeline.revert()
}

export { animate, createTimeline, onScroll, stagger, svg, text, utils }

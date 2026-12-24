// Decides when a glass surface starts drawing. Every surface photographs the page
// behind it, so dozens starting in one go froze the page for seconds. Each now
// waits until it is near the screen, then takes its turn while the browser is
// idle. Until then, and for good on weak devices, the host keeps its CSS look.

import { useEffect, useState } from 'react'

import { glassReady } from './engine'
import { whenIdle } from './glass-device'

const queue: (() => void)[] = []
let busy = false

function pump() {
  if (busy || !queue.length) return
  busy = true
  whenIdle(() => {
    for (const start of queue.splice(0, 3)) start()
    busy = false
    // A frame goes by before the next one, so taps and scrolls get through.
    requestAnimationFrame(pump)
  })
}

/**
 * Calls `start` when the element is near the screen and its turn comes. Returns a way to call it off.
 * `first` skips the queue: a slider has no CSS look, so without its drawing it seems to be missing.
 */
export function whenNear(element: Element, start: () => void, first = false) {
  const io = new IntersectionObserver(
    (entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return
      io.disconnect()
      if (first && document.readyState === 'complete') return start()
      if (first) queue.unshift(start)
      else queue.push(start)
      pump()
    },
    { rootMargin: '120px' },
  )
  io.observe(element)
  return () => {
    io.disconnect()
    const at = queue.indexOf(start)
    if (at > -1) queue.splice(at, 1)
  }
}

/** As `whenNear`, once the engine is up. Never, on a device that draws no glass. */
export function whenGlassMayStart(host: Element, start: () => void) {
  let off = false
  let stop = () => {}
  void glassReady().then((ready) => {
    if (ready && !off) stop = whenNear(host, start)
  })
  return () => {
    off = true
    stop()
  }
}

/** True once the engine is up: for what asks for it as it mounts. */
export function useGlassReady() {
  const [ready, setReady] = useState(false)
  useEffect(() => {
    let off = false
    void glassReady().then((up) => {
      if (up && !off) setReady(true)
    })
    return () => {
      off = true
    }
  }, [])
  return ready
}

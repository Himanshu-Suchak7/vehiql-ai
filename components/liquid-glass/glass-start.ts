// Decides when a glass surface starts drawing. Every surface photographs the page
// behind it, so dozens starting in one go froze the page for seconds. Each now
// waits until it is near the screen, then takes its turn while the browser is
// idle. Until then, and for good on weak devices, the host keeps its CSS look.

let able: boolean | undefined

function canDraw() {
  if (able !== undefined) return able
  const device = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } }
  if (device.connection?.saveData || (device.deviceMemory ?? 8) < 4 || device.hardwareConcurrency < 4) return (able = false)
  // No context here means the drawing would run on the processor, which is far too slow.
  const gl = document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: true })
  // Some software renderers pass that check, so they are also known by name.
  const info = gl?.getExtension('WEBGL_debug_renderer_info')
  const renderer = info ? String(gl?.getParameter(info.UNMASKED_RENDERER_WEBGL)) : ''
  gl?.getExtension('WEBGL_lose_context')?.loseContext()
  return (able = !!gl && !/swiftshader|llvmpipe|software|basic render/i.test(renderer))
}

const queue: (() => void)[] = []
let busy = false

function idle(run: () => void) {
  // Safari has no requestIdleCallback.
  if ('requestIdleCallback' in window) window.requestIdleCallback(run, { timeout: 1500 })
  else setTimeout(run, 60)
}

function pump() {
  if (busy || !queue.length) return
  busy = true
  const next = () =>
    idle(() => {
      for (const start of queue.splice(0, 3)) start()
      busy = false
      // A frame goes by before the next one, so taps and scrolls get through.
      requestAnimationFrame(pump)
    })
  if (document.readyState === 'complete') next()
  else addEventListener('load', next, { once: true })
}

/** Calls `start` when the host's turn comes. Returns a way to call it off. */
export function whenGlassMayStart(host: Element, start: () => void) {
  if (!canDraw()) return () => {}
  const io = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting) return
      io.disconnect()
      queue.push(start)
      pump()
    },
    { rootMargin: '120px' },
  )
  io.observe(host)
  return () => {
    io.disconnect()
    const at = queue.indexOf(start)
    if (at > -1) queue.splice(at, 1)
  }
}

// Whether this device can draw glass smoothly. Making a WebGL context without a
// graphics chip can hold the page for a second, so the question is asked in a worker.

const SOFTWARE = 'swiftshader|llvmpipe|software|basic render'

const PROBE = `
const open = (o) => new OffscreenCanvas(1, 1).getContext('webgl2', o)
let answer = 'unknown'
try {
  const gl = open({ failIfMajorPerformanceCaveat: true })
  if (gl) {
    const info = gl.getExtension('WEBGL_debug_renderer_info')
    const name = info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : ''
    answer = /${SOFTWARE}/i.test(name) ? 'no' : 'yes'
  } else if (open()) answer = 'no'
} catch {}
postMessage(answer)
`

function askWorker() {
  return new Promise<string>((resolve) => {
    if (typeof Worker === 'undefined' || typeof OffscreenCanvas === 'undefined') return resolve('unknown')
    const url = URL.createObjectURL(new Blob([PROBE], { type: 'text/javascript' }))
    let worker: Worker | undefined
    const done = (answer: string) => {
      clearTimeout(late)
      worker?.terminate()
      URL.revokeObjectURL(url)
      resolve(answer)
    }
    const late = setTimeout(() => done('unknown'), 8000)
    try {
      worker = new Worker(url)
      worker.onmessage = (event) => done(event.data)
      worker.onerror = () => done('unknown')
    } catch {
      done('unknown')
    }
  })
}

/** For browsers whose workers have no WebGL (older Safari). */
function askHere() {
  const gl = document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: true })
  const info = gl?.getExtension('WEBGL_debug_renderer_info')
  const name = info ? String(gl?.getParameter(info.UNMASKED_RENDERER_WEBGL)) : ''
  gl?.getExtension('WEBGL_lose_context')?.loseContext()
  return !!gl && !new RegExp(SOFTWARE, 'i').test(name)
}

export async function canDraw() {
  const device = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } }
  if (device.connection?.saveData || (device.deviceMemory ?? 8) < 4 || device.hardwareConcurrency < 4) return false
  const answer = await askWorker()
  return answer === 'unknown' ? askHere() : answer === 'yes'
}

/** Runs once the page has loaded and the browser has nothing better to do. */
export function whenIdle(run: () => void) {
  const next = () => {
    // Safari has no requestIdleCallback.
    if ('requestIdleCallback' in window) window.requestIdleCallback(run, { timeout: 1500 })
    else setTimeout(run, 60)
  }
  if (document.readyState === 'complete') next()
  else addEventListener('load', next, { once: true })
}

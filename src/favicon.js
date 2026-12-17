import parseAPNG from 'apng-js'

const SOURCE =
  'https://raw.githubusercontent.com/YouHaveLice/thing/main/potato_pc_448_lite%20(1).png'

let iconLink = document.querySelector('link[rel~="icon"]')
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')

let frames = []
let frameIndex = 0
let timer = null
let ready = false

function showFrame(index) {
  if (!frames.length || !iconLink) return

  frameIndex = index % frames.length

  // Firefox can keep showing a cached favicon when only href is changed.
  // Replacing the link node makes every frame a fresh favicon request.
  const nextLink = iconLink.cloneNode(false)
  nextLink.rel = 'icon'
  nextLink.type = 'image/png'
  nextLink.sizes = '64x64'
  nextLink.href = frames[frameIndex].src
  iconLink.replaceWith(nextLink)
  iconLink = nextLink
}

function stopAnimation() {
  if (timer !== null) {
    window.clearTimeout(timer)
    timer = null
  }
}

function scheduleNextFrame() {
  stopAnimation()

  if (!ready || frames.length < 2 || reducedMotion.matches) return
  if (document.visibilityState !== 'visible') return

  const delay = Math.max(50, Number(frames[frameIndex].delay) || 100)

  timer = window.setTimeout(() => {
    showFrame(frameIndex + 1)
    scheduleNextFrame()
  }, delay)
}

function syncPlayback() {
  stopAnimation()
  if (!ready) return

  if (reducedMotion.matches) {
    showFrame(0)
    return
  }

  if (document.visibilityState === 'visible') scheduleNextFrame()
}

async function loadFrames() {
  if (!iconLink) return

  try {
    const response = await fetch(SOURCE, { mode: 'cors', cache: 'force-cache' })
    if (!response.ok) {
      throw new Error(`Could not fetch Potato PC animation (${response.status}).`)
    }

    const apng = parseAPNG(await response.arrayBuffer())
    if (apng instanceof Error) throw apng
    if (!apng.frames || apng.frames.length < 2) {
      throw new Error('Potato PC source is not an animated PNG.')
    }

    // Render/composite at the source resolution, but store tiny favicon frames.
    // This avoids creating 120 enormous 448px data URLs in browser memory.
    const renderCanvas = document.createElement('canvas')
    renderCanvas.width = apng.width
    renderCanvas.height = apng.height

    const renderContext = renderCanvas.getContext('2d', { alpha: true })
    if (!renderContext) throw new Error('Canvas is unavailable.')

    const faviconCanvas = document.createElement('canvas')
    faviconCanvas.width = 64
    faviconCanvas.height = 64
    const faviconContext = faviconCanvas.getContext('2d', { alpha: true })
    if (!faviconContext) throw new Error('Favicon canvas is unavailable.')

    const player = await apng.getPlayer(renderContext)
    player.stop()

    const extracted = []

    for (let i = 0; i < apng.frames.length; i += 1) {
      if (i > 0) player.renderNextFrame()

      faviconContext.clearRect(0, 0, 64, 64)
      faviconContext.drawImage(renderCanvas, 0, 0, 64, 64)

      extracted.push({
        src: faviconCanvas.toDataURL('image/png'),
        delay: apng.frames[i].delay
      })
    }

    if (extracted.length < 2) throw new Error('Could not extract animation frames.')

    frames = extracted
    ready = true
    showFrame(0)
    syncPlayback()

    console.info(`[DUMBAI favicon] Animated favicon ready: ${frames.length} frames.`)
  } catch (error) {
    // Keep the static source icon if decoding or cross-origin access is unavailable.
    console.warn('[DUMBAI favicon] Frame animation unavailable:', error)
  }
}

document.addEventListener('visibilitychange', syncPlayback)
if (typeof reducedMotion.addEventListener === 'function') {
  reducedMotion.addEventListener('change', syncPlayback)
} else {
  reducedMotion.addListener?.(syncPlayback)
}

loadFrames()

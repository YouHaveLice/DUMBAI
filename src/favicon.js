import parseAPNG from 'apng-js'

const SOURCE =
  'https://raw.githubusercontent.com/YouHaveLice/thing/main/potato_pc_448_lite%20(1).png'

const iconLink = document.querySelector('link[rel~="icon"]')
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')

let frames = []
let frameIndex = 0
let timer = null
let ready = false

function showFrame(index) {
  if (!frames.length || !iconLink) return

  frameIndex = index % frames.length
  iconLink.type = 'image/png'
  iconLink.href = frames[frameIndex].src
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

  const frame = frames[frameIndex]
  const delay = Math.max(50, Number(frame.delay) || 100)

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

  if (document.visibilityState === 'visible') {
    scheduleNextFrame()
  }
}

function canvasFrameToDataUrl(canvas) {
  return canvas.toDataURL('image/png')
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
    if (!apng.frames || apng.frames.length < 1) {
      throw new Error('Potato PC animation contains no frames.')
    }

    const canvas = document.createElement('canvas')
    canvas.width = apng.width
    canvas.height = apng.height

    const context = canvas.getContext('2d', { alpha: true })
    if (!context) throw new Error('Canvas is unavailable.')

    // apng-js composites frame offsets and disposal/blend operations onto
    // this transparent canvas. Each captured PNG is a complete frame.
    const player = await apng.getPlayer(context)
    player.stop()

    const extracted = []
    for (let i = 0; i < apng.frames.length; i += 1) {
      player.renderNextFrame()
      extracted.push({
        src: canvasFrameToDataUrl(canvas),
        delay: apng.frames[i].delay
      })
    }

    if (!extracted.length) throw new Error('No Potato PC frames were decoded.')

    frames = extracted
    ready = true
    showFrame(0)
    syncPlayback()
  } catch (error) {
    // Keep the original APNG link intact as the static/native-animation
    // fallback. A decode or CORS failure must never leave a broken icon.
    console.warn('[DUMBAI favicon] Frame animation unavailable:', error)
  }
}

document.addEventListener('visibilitychange', syncPlayback)
reducedMotion.addEventListener?.('change', syncPlayback)

loadFrames()

// Animated favicon driver.
//
// Browsers do not consistently play animation inside favicon files.
// Instead, let the browser decode the APNG as an ordinary animated image,
// draw its current frame to a small canvas, and replace the favicon URL.
// Firefox can also animate the SVG/APNG natively; this is the cross-browser
// enhancement for engines that only display a favicon's first frame.

const sourceUrl =
  'https://raw.githubusercontent.com/YouHaveLice/thing/main/potato_pc_448_lite%20(1).png'
const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)')
const svgIcon = document.querySelector('#animated-favicon')
const apngIcon = document.querySelector('#apng-favicon')

let frameTimer = 0
let stopped = false

function stopAnimation() {
  stopped = true
  if (frameTimer) window.clearTimeout(frameTimer)
  frameTimer = 0
}

function startAnimation() {
  stopAnimation()

  if (reducedMotion?.matches || document.visibilityState === 'hidden') return

  stopped = false
  const image = new Image()
  // raw.githubusercontent.com permits cross-origin reads. If that ever
  // changes, toDataURL throws and the original APNG/SVG links remain intact.
  image.crossOrigin = 'anonymous'
  image.decoding = 'async'

  image.onload = () => {
    const canvas = document.createElement('canvas')
    const size = 48
    canvas.width = size
    canvas.height = size
    const context = canvas.getContext('2d', { alpha: true })
    if (!context) return

    let lastFrame = 0
    const frameDelay = 110

    const paintFrame = (now) => {
      if (stopped) return
      if (document.visibilityState === 'hidden') {
        frameTimer = window.setTimeout(() => paintFrame(performance.now()), 500)
        return
      }

      if (now - lastFrame >= frameDelay) {
        lastFrame = now
        try {
          context.clearRect(0, 0, size, size)
          context.drawImage(image, 0, 0, size, size)
          const frameUrl = canvas.toDataURL('image/png')
          // Update both candidates so browsers that prefer either link see
          // the same current frame. Changing the URL forces a favicon refresh.
          if (svgIcon) {
            svgIcon.type = 'image/png'
            svgIcon.href = frameUrl
          }
          if (apngIcon) apngIcon.href = frameUrl
        } catch (error) {
          // Cross-origin canvas restrictions or a browser limitation.
          // Keep the original static fallback instead of breaking the icon.
          stopAnimation()
          return
        }
      }

      frameTimer = window.setTimeout(() => paintFrame(performance.now()), 35)
    }

    paintFrame(performance.now())
  }

  image.onerror = () => {
    // The static favicon links in index.html remain as the fallback.
    stopAnimation()
  }

  image.src = sourceUrl
}

if (reducedMotion?.matches) {
  stopAnimation()
} else {
  startAnimation()
}

document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') stopAnimation()
  else startAnimation()
})

reducedMotion?.addEventListener?.('change', () => {
  if (reducedMotion.matches) stopAnimation()
  else startAnimation()
})

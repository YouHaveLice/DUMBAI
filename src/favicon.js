// Animated Potato PC favicon.
// The source is the transparent, looping APNG hosted in the project's asset repo.
const FAVICON_SOURCE =
  'https://raw.githubusercontent.com/YouHaveLice/thing/main/potato_pc_448_lite%20(1).png'

const faviconLink = document.querySelector('#animated-favicon')

if (faviconLink) {
  const image = new Image()
  image.crossOrigin = 'anonymous'
  image.decoding = 'async'

  const canvas = document.createElement('canvas')
  const size = 48
  const context = canvas.getContext('2d', { alpha: true })

  canvas.width = size
  canvas.height = size

  let lastFrame = ''
  let lastUpdate = 0
  let animationFrame = 0

  function useStaticFallback() {
    // A normal PNG favicon still displays the first frame in browsers
    // that cannot animate a changing favicon.
    cancelAnimationFrame(animationFrame)
    faviconLink.type = 'image/png'
    faviconLink.sizes = '48x48'
    faviconLink.href = FAVICON_SOURCE
  }

  function useSvgFallback() {
    cancelAnimationFrame(animationFrame)
    faviconLink.type = 'image/svg+xml'
    faviconLink.href = './favicon.svg'
  }

  function animateFavicon(now) {
    // Keep the tab animation light: about 8 frames per second.
    if (now - lastUpdate >= 125) {
      lastUpdate = now

      try {
        context.clearRect(0, 0, size, size)
        context.drawImage(image, 0, 0, size, size)

        const frame = canvas.toDataURL('image/png')
        if (frame !== lastFrame) {
          faviconLink.type = 'image/png'
          faviconLink.sizes = '48x48'
          faviconLink.href = frame
          lastFrame = frame
        }
      } catch {
        // A browser without usable APNG/canvas support keeps the normal icon.
        useStaticFallback()
        return
      }
    }

    animationFrame = requestAnimationFrame(animateFavicon)
  }

  image.onload = () => {
    animationFrame = requestAnimationFrame(animateFavicon)
  }

  image.onerror = useSvgFallback
  image.src = FAVICON_SOURCE
}

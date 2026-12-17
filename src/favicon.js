// Favicon compatibility helper.
// Keep the APNG as a direct favicon candidate so browsers with native APNG
// favicon support can animate it. The SVG candidate provides a lightweight
// animated wrapper in browsers that support SVG favicons.
const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)')
const animatedSvg = document.querySelector('#animated-favicon')
const apngIcon = document.querySelector('#apng-favicon')

function applyMotionPreference() {
  if (!reducedMotion?.matches) return
  // The SVG itself also honours prefers-reduced-motion. Prefer the still
  // raster candidate when the browser exposes the user's motion preference.
  if (apngIcon) apngIcon.media = 'not all'
}

applyMotionPreference()
reducedMotion?.addEventListener?.('change', applyMotionPreference)

// Deliberately do not redraw the APNG through canvas: that approach is
// browser-dependent, can be blocked by cross-origin canvas rules, and often
// causes favicon flicker. Native formats are more reliable.
void animatedSvg

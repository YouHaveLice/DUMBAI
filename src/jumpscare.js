import './jumpscare.css'

const CREATURE_GIF = 'https://media1.tenor.com/m/FRLEMfb9cfEAAAAd/3d-lick.gif'

export function renderJumpscarePage(container) {
  container.innerHTML = `
    <main class="creature-page">
      <header class="creature-topbar">
        <a href="#simulation">← BACK TO THE SIMULATION</a>
        <span>DUMBAI INCIDENT 002</span>
      </header>
      <section class="creature-stage">
        <p class="creature-warning">YOU HAVE BEEN WARNED</p>
        <h1>THE CREATURE</h1>
        <div class="creature-frame">
          <img src="${CREATURE_GIF}" alt="Animated 3D crawling creature" />
        </div>
        <p class="creature-caption">IT KNOWS YOU ARE LOOKING.</p>
        <button type="button" id="creature-replay">REPLAY THE NIGHTMARE ↻</button>
      </section>
      <footer class="creature-footer"><a href="#">ESCAPE TO DUMBAI HOME</a><span>DO NOT FEED IT POTATOES.</span></footer>
    </main>
  `

  const image = container.querySelector('.creature-frame img')
  const frame = container.querySelector('.creature-frame')
  const stage = container.querySelector('.creature-stage')
  const scareTypes = ['scare-zoom', 'scare-glitch', 'scare-flip', 'scare-flash']
  const escapeLayer = document.createElement('div')
  escapeLayer.className = 'creature-escape-layer'
  escapeLayer.setAttribute('aria-hidden', 'true')
  container.appendChild(escapeLayer)

  let escapeTimer = null
  let escapeFinishTimer = null
  let activeEscaper = null

  function triggerScare() {
    stage.classList.remove(...scareTypes)
    const chosen = scareTypes[Math.floor(Math.random() * scareTypes.length)]
    void stage.offsetWidth
    stage.classList.add(chosen)
    image.src = ''
    image.src = CREATURE_GIF + '?replay=' + Date.now()
  }

  function scheduleEscape() {
    clearTimeout(escapeTimer)
    escapeTimer = setTimeout(makeCreatureEscape, 12000 + Math.random() * 13000)
  }

  function makeCreatureEscape() {
    if (!container.isConnected || activeEscaper) return

    // Do not start a motion sequence that the visitor's system setting disables.
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      scheduleEscape()
      return
    }

    frame.classList.remove('frame-breaking')
    void frame.offsetWidth
    frame.classList.add('frame-breaking', 'creature-escaped')

    const fracture = document.createElement('div')
    fracture.className = 'glass-fracture'
    fracture.setAttribute('aria-hidden', 'true')
    fracture.innerHTML = `
      <svg viewBox="0 0 540 540" preserveAspectRatio="none">
        <defs>
          <filter id="glass-soft"><feGaussianBlur stdDeviation="0.65"/></filter>
        </defs>
        <g fill="none" stroke="#111820" stroke-width="3.1" stroke-linecap="round" stroke-linejoin="round" opacity=".62">
          <path d="M306 181 L288 155 L291 126 L273 101 L279 75 L261 49 M288 155 L260 145 L246 120 L220 111 L204 86 L180 78"/>
          <path d="M306 181 L333 160 L343 133 L369 117 L379 88 L406 70 M333 160 L359 165 L381 151 L407 157 L432 141"/>
          <path d="M306 181 L345 190 L372 180 L399 195 L430 188 L458 205 M372 180 L389 157 L411 145"/>
          <path d="M306 181 L326 218 L352 234 L359 263 L388 282 L397 311 M352 234 L378 229 L398 245 L423 240"/>
          <path d="M306 181 L292 224 L271 248 L276 280 L251 303 L246 334 M271 248 L244 252 L224 272 L197 267 L176 291"/>
          <path d="M306 181 L267 187 L240 174 L211 185 L184 169 L157 179 M240 174 L221 151 L195 148 L176 126"/>
          <path d="M306 181 L291 145 L304 117 L296 91 M343 133 L331 108 L341 83 M369 117 L393 105 L411 81"/>
          <path d="M430 188 L450 171 L474 174 M458 205 L481 224 L501 222 M397 311 L420 329 L424 356"/>
          <path d="M246 334 L225 357 L231 382 L211 402 L217 431 L197 455 M251 303 L225 316 L211 340 L184 348 L166 372"/>
          <path d="M157 179 L133 166 L116 143 M176 291 L151 306 L139 332 M184 348 L162 365 L150 392"/>
          <path d="M279 75 L259 62 L244 39 M204 86 L185 99 L162 94 M261 49 L243 31"/>
          <path d="M397 311 L389 339 L405 360 L395 383 M424 356 L447 369 L457 393"/>
        </g>
        <g fill="none" stroke="#f7fcff" stroke-linecap="round" stroke-linejoin="round">
          <g stroke-width="1.35" opacity=".94">
            <path d="M306 181 L288 155 L291 126 L273 101 L279 75 L261 49 M288 155 L260 145 L246 120 L220 111 L204 86 L180 78"/>
            <path d="M306 181 L333 160 L343 133 L369 117 L379 88 L406 70 M333 160 L359 165 L381 151 L407 157 L432 141"/>
            <path d="M306 181 L345 190 L372 180 L399 195 L430 188 L458 205 M372 180 L389 157 L411 145"/>
            <path d="M306 181 L326 218 L352 234 L359 263 L388 282 L397 311 M352 234 L378 229 L398 245 L423 240"/>
            <path d="M306 181 L292 224 L271 248 L276 280 L251 303 L246 334 M271 248 L244 252 L224 272 L197 267 L176 291"/>
            <path d="M306 181 L267 187 L240 174 L211 185 L184 169 L157 179 M240 174 L221 151 L195 148 L176 126"/>
            <path d="M306 181 L291 145 L304 117 L296 91 M343 133 L331 108 L341 83 M369 117 L393 105 L411 81"/>
            <path d="M430 188 L450 171 L474 174 M458 205 L481 224 L501 222 M397 311 L420 329 L424 356"/>
            <path d="M246 334 L225 357 L231 382 L211 402 L217 431 L197 455 M251 303 L225 316 L211 340 L184 348 L166 372"/>
            <path d="M157 179 L133 166 L116 143 M176 291 L151 306 L139 332 M184 348 L162 365 L150 392"/>
            <path d="M279 75 L259 62 L244 39 M204 86 L185 99 L162 94 M261 49 L243 31"/>
            <path d="M397 311 L389 339 L405 360 L395 383 M424 356 L447 369 L457 393"/>
          </g>
          <g stroke-width=".8" opacity=".7">
            <path d="M288 155 L277 165 L267 181 M246 120 L230 133 L214 130 M343 133 L357 119 L362 99 M381 151 L397 132 L420 127"/>
            <path d="M345 190 L361 207 L380 211 M359 263 L345 280 L349 302 M276 280 L291 299 L288 321"/>
            <path d="M224 272 L212 293 L190 302 M211 185 L195 204 L174 208 M133 166 L116 179 L98 177"/>
            <path d="M225 357 L205 350 L188 360 M231 382 L248 399 L247 420 M420 329 L443 319 L459 326"/>
          </g>
        </g>
        <g fill="none" stroke="#ffffff" opacity=".52" stroke-width=".8">
          <path d="M306 181 Q282 157 295 139 Q307 123 323 138 Q338 155 321 171 Q310 181 306 181"/>
          <path d="M306 181 Q276 171 266 194 Q256 215 279 227 Q300 237 316 218"/>
          <path d="M306 181 Q329 163 350 177 Q370 193 357 213"/>
          <path d="M306 181 Q289 206 303 229 Q318 249 340 237"/>
        </g>
        <g fill="#ffffff" opacity=".72">
          <path d="M304 177 L309 173 L312 181 L307 187 Z"/>
          <path d="M290 164 L294 161 L297 167 L292 170 Z"/>
          <path d="M321 196 L325 193 L327 199 L323 202 Z"/>
        </g>
      </svg>`
    frame.appendChild(fracture)

    const crawler = document.createElement('img')
    crawler.className = 'creature-escape-crawler'
    crawler.src = CREATURE_GIF + '?escape=' + Date.now()
    crawler.alt = ''
    escapeLayer.appendChild(crawler)
    activeEscaper = crawler

    let escapeFinished = false
    const finishEscape = () => {
      if (escapeFinished) return
      escapeFinished = true
      clearTimeout(escapeFinishTimer)
      crawler.remove()
      if (activeEscaper === crawler) activeEscaper = null
      frame.classList.remove('frame-breaking', 'creature-escaped')
      fracture.remove()
      scheduleEscape()
    }

    crawler.addEventListener('animationend', finishEscape, { once: true })
    // Safety net in case the browser skips animationend (tab suspension, asset failure, etc.).
    escapeFinishTimer = setTimeout(finishEscape, 5500)
  }

  triggerScare()
  scheduleEscape()

  container.querySelector('#creature-replay').addEventListener('click', () => {
    triggerScare()
    if (!activeEscaper) {
      clearTimeout(escapeTimer)
      scheduleEscape()
    }
  })

  return () => {
    clearTimeout(escapeTimer)
    clearTimeout(escapeFinishTimer)
    if (activeEscaper) activeEscaper.remove()
    frame.classList.remove('creature-escaped', 'frame-breaking')
    container.querySelector('.glass-fracture')?.remove()
    escapeLayer.remove()
    container.innerHTML = ''
  }
}

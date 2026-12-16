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

    frame.classList.remove('frame-breaking')
    void frame.offsetWidth
    frame.classList.add('frame-breaking', 'creature-escaped')

    const fracture = document.createElement('div')
    fracture.className = 'glass-fracture'
    fracture.setAttribute('aria-hidden', 'true')
    fracture.innerHTML = `
      <svg viewBox="0 0 540 540" preserveAspectRatio="none">
        <g class="fracture-shadow" fill="none" stroke="#18202a" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M263 247 L238 213 L229 177 L205 145 L197 112 L174 82 M238 213 L210 205 L187 180 L157 171 L133 145"/>
          <path d="M263 247 L276 211 L270 177 L289 145 L286 112 L305 79 M276 211 L306 195 L326 169 L356 156 L376 128"/>
          <path d="M263 247 L222 253 L188 239 L155 250 L122 235 L88 244 M222 253 L198 276 L168 285 L148 314 L116 326"/>
          <path d="M263 247 L298 258 L329 244 L360 254 L393 236 L427 242 M329 244 L349 219 L380 207 L398 178 L431 164"/>
          <path d="M263 247 L245 286 L251 321 L228 350 L235 384 L214 419 M245 286 L217 304 L201 333 L172 350"/>
          <path d="M263 247 L286 290 L281 326 L305 356 L299 390 L322 424 M281 326 L311 311 L333 287 L365 279"/>
          <path d="M197 112 L177 124 L169 151 M305 79 L326 95 L332 126 M88 244 L103 222 L99 199 M427 242 L412 264 L418 291"/>
          <path d="M116 326 L139 344 L145 373 M431 164 L414 146 L410 119 M214 419 L194 438 L185 468 M322 424 L345 444 L351 474"/>
        </g>
        <g class="fracture-lines" fill="none" stroke="#f4fbff" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round">
          <path d="M263 247 L238 213 L229 177 L205 145 L197 112 L174 82 M238 213 L210 205 L187 180 L157 171 L133 145"/>
          <path d="M263 247 L276 211 L270 177 L289 145 L286 112 L305 79 M276 211 L306 195 L326 169 L356 156 L376 128"/>
          <path d="M263 247 L222 253 L188 239 L155 250 L122 235 L88 244 M222 253 L198 276 L168 285 L148 314 L116 326"/>
          <path d="M263 247 L298 258 L329 244 L360 254 L393 236 L427 242 M329 244 L349 219 L380 207 L398 178 L431 164"/>
          <path d="M263 247 L245 286 L251 321 L228 350 L235 384 L214 419 M245 286 L217 304 L201 333 L172 350"/>
          <path d="M263 247 L286 290 L281 326 L305 356 L299 390 L322 424 M281 326 L311 311 L333 287 L365 279"/>
          <path d="M197 112 L177 124 L169 151 M305 79 L326 95 L332 126 M88 244 L103 222 L99 199 M427 242 L412 264 L418 291"/>
          <path d="M116 326 L139 344 L145 373 M431 164 L414 146 L410 119 M214 419 L194 438 L185 468 M322 424 L345 444 L351 474"/>
          <path d="M242 230 Q216 218 202 232 Q189 247 203 263 Q219 279 240 268 M278 226 Q302 209 320 225 Q337 241 319 258 Q302 274 280 264"/>
          <path d="M228 236 L207 224 L193 211 M291 235 L314 224 L333 209 M237 270 L220 291 L207 315 M289 270 L307 291 L321 316"/>
          <path d="M205 145 L185 139 L173 121 M356 156 L373 169 L391 165 M155 250 L137 268 L119 272 M360 254 L380 269 L398 267"/>
          <path d="M228 350 L211 365 L190 368 M305 356 L324 371 L346 369 M235 384 L221 405 L225 426 M299 390 L313 410 L307 433"/>
        </g>
        <g fill="#ffffff" opacity=".8">
          <circle cx="263" cy="247" r="3.5"/><circle cx="259" cy="243" r="1.2"/><circle cx="268" cy="251" r="1"/>
        </g>
      </svg>`
    frame.appendChild(fracture)

    const crawler = document.createElement('img')
    crawler.className = 'creature-escape-crawler'
    crawler.src = CREATURE_GIF + '?escape=' + Date.now()
    crawler.alt = ''
    escapeLayer.appendChild(crawler)
    activeEscaper = crawler

    crawler.addEventListener('animationend', () => {
      crawler.remove()
      if (activeEscaper === crawler) activeEscaper = null
      frame.classList.remove('frame-breaking', 'creature-escaped')
      fracture.remove()
      scheduleEscape()
    }, { once: true })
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
    if (activeEscaper) activeEscaper.remove()
    frame.classList.remove('creature-escaped', 'frame-breaking')
    container.querySelector('.glass-fracture')?.remove()
    escapeLayer.remove()
    container.innerHTML = ''
  }
}

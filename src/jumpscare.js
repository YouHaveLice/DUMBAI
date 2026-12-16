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
    escapeLayer.remove()
    container.innerHTML = ''
  }
}

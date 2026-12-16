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
  const stage = container.querySelector('.creature-stage')
  const scareTypes = ['scare-zoom', 'scare-glitch', 'scare-flip', 'scare-flash']

  function triggerScare() {
    stage.classList.remove(...scareTypes)
    const chosen = scareTypes[Math.floor(Math.random() * scareTypes.length)]
    void stage.offsetWidth
    stage.classList.add(chosen)
    image.src = ''
    image.src = CREATURE_GIF + '?replay=' + Date.now()
  }

  triggerScare()
  container.querySelector('#creature-replay').addEventListener('click', triggerScare)

  return () => { container.innerHTML = '' }
}

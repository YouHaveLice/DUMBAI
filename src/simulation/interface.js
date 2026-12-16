
import './simulation.css'
import {
  startSimulation,
  stopSimulation,
  resumeSimulation,
  isSimulationPaused,
  getSimulationSpeed,
  setSimulationSpeed,
  detachSimulationUpdates
} from './world.js'

export function renderSimulation(container) {
  container.innerHTML = `
    <section class="simulation-page">
      <header class="simulation-header">
        <div>
          <span class="simulation-eyebrow">DUMBAI EXPERIMENT 001</span>
          <h1>THE SIMULATED WORLD</h1>
          <p>A tiny universe. An enormous amount of stupidity.</p>
        </div>
        <div class="simulation-header-links"><a href="#jumpscare" class="simulation-back">☠ THE CREATURE</a><a href="#chat-section" class="simulation-back">← BACK HOME</a></div>
      </header>

      <section class="world-overview">
        <div class="world-clock">
          <span>WORLD TIME</span>
          <strong id="world-clock">08:00</strong>
          <small id="world-day">DAY 1</small>
        </div>
        <div class="world-status">
          <span class="world-status-dot"></span>
          <strong id="world-status">STARTING WORLD...</strong>
        </div>
        <div class="simulation-speed" role="group" aria-label="Simulation speed">
          <span>SPEED</span>
          <button type="button" data-speed="1" aria-pressed="true">1×</button>
          <button type="button" data-speed="2" aria-pressed="false">2×</button>
          <button type="button" data-speed="4" aria-pressed="false">4×</button>
        </div>
        <button id="world-toggle">PAUSE WORLD</button>
      </section>

      <section class="map-section">
        <span class="simulation-eyebrow">WORLD MAP</span>
        <h2>Explore the universe.</h2>
        <p class="map-description">A highly questionable geographical 
masterpiece.</p>

        <div class="world-map">
          <div class="map-water-label">THE GREAT POTATO SEA</div>

          <svg class="map-paths" viewBox="0 0 1000 600" 
preserveAspectRatio="none">
            <path d="M 270 190 Q 450 80 690 220" />
            <path d="M 270 190 Q 420 420 690 390" />
            <path d="M 690 220 Q 780 300 690 390" />
          </svg>

          <div class="map-land"></div>

          <div class="map-location village">
            <span class="location-icon">🏘️</span>
            <strong>Potato Village</strong>
          </div>

          <div class="map-location restaurant">
            <span class="location-icon">🍲</span>
            <strong>Restaurant</strong>
          </div>

          <div class="map-location vortex">
            <span class="location-icon">🌀</span>
            <strong>Vortex Soup</strong>
          </div>

          <div id="map-characters"></div>

          <div class="map-compass">N<br>↑</div>
          <div class="map-legend">
            <span>●</span> Character locations
          </div>
        </div>
      </section>

      <section class="world-location">
        <span class="simulation-eyebrow">CURRENT WORLD ACTIVITY</span>
        <h2 id="world-location-title">The world is waking up...</h2>
        <p id="world-location-description">Three residents. Three locations. Zero sensible decisions.</p>
      </section>

      <section class="character-section">
        <span class="simulation-eyebrow">WORLD INHABITANTS</span>
        <h2>Characters</h2>
        <div class="character-grid" id="character-grid"></div>
      </section>

      <section class="event-section">
        <span class="simulation-eyebrow">LIVE WORLD ACTIVITY</span>
        <h2>Event history</h2>
        <div id="event-feed" class="event-feed"></div>
      </section>
      <div id="jumpscare-overlay" aria-hidden="true"><img src="https://media1.tenor.com/m/FRLEMfb9cfEAAAAd/3d-lick.gif" alt="The crawling 3D creature" /></div>
    </section>
  `

  const clock = container.querySelector('#world-clock')
  const day = container.querySelector('#world-day')
  const status = container.querySelector('#world-status')
  const toggle = container.querySelector('#world-toggle')
  const speedButtons = [...container.querySelectorAll('[data-speed]')]
  const characters = container.querySelector('#character-grid')
  const events = container.querySelector('#event-feed')
  const mapCharacters = container.querySelector('#map-characters')
  const jumpScareOverlay = container.querySelector('#jumpscare-overlay')
  let shownJumpScareId = 0
  const locationTitle = container.querySelector('#world-location-title')
  const locationDescription = container.querySelector('#world-location-description')

  let paused = isSimulationPaused()

  const mapPositions = {
    'Potato Village': { x: 27, y: 32 },
    'Restaurant': { x: 69, y: 37 },
    'Vortex Soup': { x: 69, y: 65 }
  }

  function update(world) {
    if (world.jumpScareId > shownJumpScareId) {
      shownJumpScareId = world.jumpScareId
      jumpScareOverlay.setAttribute('aria-hidden', 'false')
      jumpScareOverlay.classList.remove('jumpscare-active')
      void jumpScareOverlay.offsetWidth
      jumpScareOverlay.classList.add('jumpscare-active')
      jumpScareOverlay.addEventListener('animationend', () => {
        jumpScareOverlay.classList.remove('jumpscare-active')
        jumpScareOverlay.setAttribute('aria-hidden', 'true')
      }, { once: true })
    }

    clock.textContent =
      `${String(world.hour).padStart(2, 
'0')}:${String(world.minute).padStart(2, '0')}`

    day.textContent = `DAY ${world.day}`

    characters.innerHTML = world.characters.map(character => {
      const icon = {
        dumbai: '🧠',
        'chef-spud': '🐜',
        'potato-phin': '🥔'
      }[character.id] || '👤'

      return `
        <article class="character-card">
          <div class="character-icon">${icon}</div>
          <h3>${character.name}</h3>
          <p class="character-location">📍 ${character.location}</p>
          <div class="character-stat character-goal">
            <span>CURRENT GOAL</span>
            <strong>${character.goal || 'Find something interesting to do'}</strong>
          </div>
          <div class="character-stat">
            <span>ACTIVITY</span>
            <strong>${character.activity}</strong>
          </div>
          <div class="character-stat">
            <span>MOOD</span>
            <strong>${character.mood}</strong>
          </div>
          <div class="character-stat">
            <span>ENERGY</span>
            <strong>${character.energy}%</strong>
          </div>
          <div class="character-stat">
            <span>HUNGER</span>
            <strong>${character.hunger}%</strong>
          </div>
          <div class="character-stat stamina-stat">
            <span>STAMINA ${Math.round(character.stamina ?? 100)}%</span>
            <div class="stamina-track"><i style="width: ${Math.max(0, Math.min(100, character.stamina ?? 100))}%"></i></div>
          </div>
          <div class="character-stat">
            <span>EQUIPMENT</span>
            <strong>🫧 ${character.equipment || 'Foam blaster'} · ${character.foamAmmo ?? 6} foam</strong>
          </div>
          <div class="character-stat">
            <span>COMBAT STYLE</span>
            <strong>${character.combatStyle || 'Foam-blaster beginner'}</strong>
          </div>
          <div class="character-stat">
            <span>MOVEMENT</span>
            <strong>${character.sprinting ? '🏃 SPRINTING' : character.traveling ? '🚶 WALKING' : '🧍 WANDERING'}</strong>
          </div>
        </article>
      `
    }).join('')

    const activeShotIds = new Set()
    ;(world.foamShots || []).forEach(shot => {
      activeShotIds.add(shot.id)
      if (mapCharacters.querySelector(`[data-shot-id="${shot.id}"]`)) return

      const projectile = document.createElement('span')
      projectile.className = 'foam-projectile'
      projectile.dataset.shotId = shot.id
      projectile.style.left = `${shot.fromX}%`
      projectile.style.top = `${shot.fromY}%`
      projectile.style.setProperty('--shot-end-x', `${shot.toX}%`)
      projectile.style.setProperty('--shot-end-y', `${shot.toY}%`)
      projectile.innerHTML = '<span></span>'
      mapCharacters.appendChild(projectile)
      projectile.addEventListener('animationend', () => {
        const splat = document.createElement('span')
        splat.className = 'foam-splat'
        splat.style.left = `${shot.toX}%`
        splat.style.top = `${shot.toY}%`
        splat.innerHTML = '<span></span>'
        mapCharacters.appendChild(splat)
        splat.addEventListener('animationend', () => splat.remove(), { once: true })
        projectile.remove()
      }, { once: true })
    })

    mapCharacters.querySelectorAll('.foam-projectile').forEach(projectile => {
      if (!activeShotIds.has(projectile.dataset.shotId)) projectile.remove()
    })

    const activeMarkerIds = new Set()

    world.characters.forEach(character => {
      activeMarkerIds.add(character.id)
      let marker = mapCharacters.querySelector(`[data-character-id="${character.id}"]`)

      if (!marker) {
        marker = document.createElement('div')
        marker.className = 'map-character'
        marker.dataset.characterId = character.id
        marker.innerHTML = '<span></span><small></small>'
        mapCharacters.appendChild(marker)
      }

      const icon = {
        dumbai: '🧠',
        'chef-spud': '🐜',
        'potato-phin': '🥔'
      }[character.id] || '👤'

      marker.style.left = `${character.mapX ?? mapPositions[character.location]?.x ?? 27}%`
      marker.style.top = `${character.mapY ?? mapPositions[character.location]?.y ?? 32}%`
      marker.title = Number(character.flyingUntil) > world.tick
        ? character.name + ': FLYING. FOR SOME REASON.'
        : character.sprinting
        ? character.name + ': sprinting to ' + (character.destination || character.location)
        : character.traveling
          ? character.name + ': walking to ' + character.destination
          : character.name + ': wandering around ' + character.location
      marker.classList.toggle('sprinting', Boolean(character.sprinting))
      marker.classList.toggle('flying', Number(character.flyingUntil) >= world.tick)
      marker.classList.toggle('foam-tagged', Number(character.foamTaggedUntil) >= world.tick)
      marker.classList.toggle('foam-stumbling', Number(character.foamStumbleUntil) >= world.tick)
      marker.classList.toggle('foam-dodging', Number(character.foamDodgeUntil) >= world.tick)
      const cursed = Number(character.foamCurseUntil) >= world.tick
      marker.classList.toggle('foam-cursed', cursed)
      ;[0, 1, 2, 3].forEach(index => marker.classList.toggle('foam-curse-' + index, cursed && character.foamCurse === ['👶🐕', '🦑🥔', '👁️🫠', '🐸🧠'][index]))
      marker.querySelector('span').textContent = cursed ? character.foamCurse : icon
      marker.querySelector('small').textContent = cursed ? '???' : character.name
    })

    mapCharacters.querySelectorAll('.map-character').forEach(marker => {
      if (!activeMarkerIds.has(marker.dataset.characterId)) marker.remove()
    })


    const locations = ['Potato Village', 'Restaurant', 'Vortex Soup']
    locationTitle.textContent = 'The world is doing things.'
    locationDescription.textContent = locations.map(location => {
      const residents = world.characters.filter(character => character.location === location)
      if (!residents.length) return `${location}: currently empty.`
      return `${location}: ${residents.map(character => `${character.name} is ${character.activity.toLowerCase()}`).join(', ')}.`
    }).join(' ')


    events.innerHTML = world.events.map(event => `
      <div class="event-entry">
        <span>${event.time}</span>
        <p>${event.text}</p>
      </div>
    `).join('')
  }

  function updateSpeedControls() {
    const speed = getSimulationSpeed()
    speedButtons.forEach(button => {
      const selected = Number(button.dataset.speed) === speed
      button.setAttribute('aria-pressed', String(selected))
    })
    mapCharacters.style.setProperty('--movement-duration', `${2300 / speed}ms`)
  }

  speedButtons.forEach(button => {
    button.addEventListener('click', () => {
      setSimulationSpeed(Number(button.dataset.speed))
      updateSpeedControls()
    })
  })

  function setPaused(value) {
    paused = value

    if (paused) {
      stopSimulation()
      status.textContent = 'WORLD PAUSED'
      toggle.textContent = 'RESUME WORLD'
    } else {
      status.textContent = 'WORLD RUNNING'
      toggle.textContent = 'PAUSE WORLD'
      resumeSimulation(update)
    }
  }

  updateSpeedControls()

  toggle.addEventListener('click', () => {
    setPaused(!paused)
  })

  status.textContent = paused ? 'WORLD PAUSED' : 'WORLD RUNNING'
  toggle.textContent = paused ? 'RESUME WORLD' : 'PAUSE WORLD'
  startSimulation(update)

  return () => {
    detachSimulationUpdates(update)
  }
}


const STORAGE_KEY = 'dumbai_simulation_v1'

const initialWorld = () => ({
  worldTime: Date.now(),
  lastUpdated: Date.now(),
  day: 1,
  hour: 8,
  minute: 0,

  characters: [
    {
      id: 'dumbai',
      name: 'DUMBAI',
      location: 'Potato Village',
      activity: 'Waking up',
      mood: 'Confused',
      energy: 85,
      hunger: 20
    },
    {
      id: 'chef-spud',
      name: 'Chef Spud',
      location: 'Restaurant',
      activity: 'Preparing soup',
      mood: 'Busy',
      energy: 90,
      hunger: 10
    },
    {
      id: 'potato-phin',
      name: 'Potato-phin',
      location: 'Vortex Soup',
      activity: 'Swimming',
      mood: 'Happy',
      energy: 95,
      hunger: 15
    }
  ],

  events: [
    { time: '08:00', text: 'DUMBAI woke up in Potato Village.' },
    { time: '08:00', text: 'Chef Spud started preparing soup.' },
    { time: '08:00', text: 'A potato-phin went swimming in Vortex Soup.' }
  ]
})

const characterDefaults = {
  dumbai: {
    name: 'DUMBAI',
    location: 'Potato Village',
    activity: 'Waking up',
    mood: 'Confused',
    energy: 85,
    hunger: 20
  },
  'chef-spud': {
    name: 'Chef Spud',
    location: 'Restaurant',
    activity: 'Preparing soup',
    mood: 'Busy',
    energy: 90,
    hunger: 10
  },
  'potato-phin': {
    name: 'Potato-phin',
    location: 'Vortex Soup',
    activity: 'Swimming',
    mood: 'Happy',
    energy: 95,
    hunger: 15
  }
}

let world
let interval = null
let updateCallback = () => {}
let paused = false

function loadWorld() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY))

    if (saved && Array.isArray(saved.characters)) {
      const defaults = initialWorld()

      saved.characters = defaults.characters.map(defaultCharacter => {
        const existing = saved.characters.find(
          character => character.id === defaultCharacter.id
        )

        return {
          ...defaultCharacter,
          ...(existing || {})
        }
      })

      saved.events = Array.isArray(saved.events) ? saved.events : 
defaults.events
      saved.day = Number(saved.day) || 1
      saved.hour = Number(saved.hour) || 0
      saved.minute = Number(saved.minute) || 0
      saved.worldTime = Number(saved.worldTime) || Date.now()
      saved.lastUpdated = Number(saved.lastUpdated) || Date.now()

      return saved
    }
  } catch (error) {
    console.warn('Simulation save could not be loaded.', error)
  }

  return initialWorld()
}

function saveWorld() {
  if (!world) return

  world.lastUpdated = Date.now()

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(world))
  } catch (error) {
    console.warn('Simulation could not be saved.', error)
  }
}

function notify() {
  if (world) {
    updateCallback(structuredClone(world))
  }
}

function clockText() {
  return `${String(world.hour).padStart(2, 
'0')}:${String(world.minute).padStart(2, '0')}`
}

function addEvent(text) {
  world.events.unshift({
    time: clockText(),
    text
  })

  world.events = world.events.slice(0, 40)
}

function advanceClock() {
  world.minute += 5

  if (world.minute >= 60) {
    world.minute = 0
    world.hour += 1
  }

  if (world.hour >= 24) {
    world.hour = 0
    world.day += 1
  }

  world.worldTime += 5 * 60 * 1000
}

function randomChoice(items) {
  return items[Math.floor(Math.random() * items.length)]
}

function travel(character, destination, activity) {
  if (character.location !== destination) {
    const previousLocation = character.location

    character.location = destination

    addEvent(
      `${character.name} travelled from ${previousLocation} to 
${destination}.`
    )
  }

  character.activity = activity
}

function eat(character, foodName) {
  const previousHunger = character.hunger

  character.hunger = Math.max(0, character.hunger - 45)
  character.activity = `Eating ${foodName}`

  addEvent(
    `${character.name} ate ${foodName}. Hunger: 
${Math.round(previousHunger)}% → ${Math.round(character.hunger)}%.`
  )
}

function rest(character, activity) {
  character.activity = activity
  character.energy = Math.min(100, character.energy + 15)
}

function decideDumbai() {
  const character = world.characters.find(c => c.id === 'dumbai')

  if (character.energy < 25) {
    travel(character, 'Potato Village', 'Looking for somewhere to sleep')
    return
  }

  if (character.hunger >= 60) {
    travel(character, 'Restaurant', 'Looking for food')
    return
  }

  if (Math.random() > 0.45) return

  const destination = randomChoice([
    {
      location: 'Potato Village',
      activity: 'Exploring the village'
    },
    {
      location: 'Restaurant',
      activity: 'Investigating the kitchen'
    },
    {
      location: 'Vortex Soup',
      activity: 'Watching potato-phins'
    },
    {
      location: 'Potato Village',
      activity: 'Staring at a potato'
    },
    {
      location: 'Vortex Soup',
      activity: 'Investigating suspicious bubbles'
    }
  ])

  travel(character, destination.location, destination.activity)
  character.mood = randomChoice([
    'Confused',
    'Excited',
    'Suspicious',
    'Curious'
  ])
}

function decideChefSpud() {
  const character = world.characters.find(c => c.id === 'chef-spud')

  if (character.energy < 25) {
    travel(character, 'Restaurant', 'Taking a break')
    return
  }

  if (character.hunger >= 60) {
    travel(character, 'Restaurant', 'Looking for something to eat')
    return
  }

  if (Math.random() > 0.4) return

  const choices = [
    { location: 'Restaurant', activity: 'Cooking soup' },
    { location: 'Restaurant', activity: 'Inventing a new recipe' },
    { location: 'Potato Village', activity: 'Buying potatoes' },
    { location: 'Potato Village', activity: 'Taking a walk' },
    { location: 'Vortex Soup', activity: 'Visiting Potato-phin' },
    { location: 'Vortex Soup', activity: 'Inspecting suspicious bubbles' }
  ]

  const choice = randomChoice(choices)
  travel(character, choice.location, choice.activity)
}

function decidePotatoPhin() {
  const character = world.characters.find(c => c.id === 'potato-phin')

  if (character.energy < 25) {
    travel(character, 'Vortex Soup', 'Finding a quiet place to float')
    return
  }

  if (character.hunger >= 60) {
    travel(character, 'Vortex Soup', 'Searching for aquatic snacks')
    return
  }

  if (Math.random() > 0.35) return

  const destination = randomChoice([
    'Vortex Soup',
    'Vortex Soup',
    'Potato Village',
    'Restaurant'
  ])

  if (destination === 'Vortex Soup') {
    travel(
      character,
      destination,
      randomChoice([
        'Swimming',
        'Dancing underwater',
        'Exploring Vortex Soup',
        'Looking for snacks'
      ])
    )
  } else {
    travel(character, destination, 'Exploring somewhere new')
  }
}

function handleNeeds() {
  for (const character of world.characters) {
    character.energy = Math.max(0, character.energy - 1)
    character.hunger = Math.min(100, character.hunger + 1)
  }

  const dumbai = world.characters.find(c => c.id === 'dumbai')
  const chef = world.characters.find(c => c.id === 'chef-spud')
  const phin = world.characters.find(c => c.id === 'potato-phin')

  decideDumbai()
  decideChefSpud()
  decidePotatoPhin()

  // Everyone can eat at their own food location.
  if (dumbai.location === 'Restaurant' && dumbai.hunger >= 35) {
    eat(dumbai, 'a suspicious potato sandwich')
  }

  if (chef.location === 'Restaurant' && chef.hunger >= 35) {
    eat(chef, 'his freshly cooked soup')
  }

  if (phin.location === 'Vortex Soup' && phin.hunger >= 35) {
    eat(phin, 'aquatic potato snacks')
  }

  // Everyone gets a chance to recover energy.
  if (dumbai.energy < 15 && dumbai.location === 'Potato Village') {
    rest(dumbai, 'Sleeping')
    addEvent('DUMBAI fell asleep. Its brain cell needed a break.')
  }

  if (chef.energy < 15 && chef.location === 'Restaurant') {
    rest(chef, 'Taking a well-deserved break')
  }

  if (phin.energy < 15 && phin.location === 'Vortex Soup') {
    rest(phin, 'Floating peacefully')
  }
}

function simulateTick(shouldSave = true) {
  advanceClock()
  handleNeeds()

  if (Math.random() < 0.12) {
    addEvent(randomChoice([
      'A mysterious soup bubble appeared in the village.',
      'A rubber duck was spotted near the restaurant.',
      'A potato rolled down the village street.',
      'Someone heard suspicious noises near Vortex Soup.',
      'A spoon fell out of the sky.'
    ]))
  }

  if (shouldSave) {
    saveWorld()
    notify()
  }
}

export function startSimulation(onUpdate) {
  if (typeof onUpdate === 'function') {
    updateCallback = onUpdate
  }

  if (!world) {
    world = loadWorld()

    const elapsed = Math.max(0, Date.now() - world.lastUpdated)
    const missedTicks = Math.min(12, Math.floor(elapsed / 5000))

    for (let i = 0; i < missedTicks; i++) {
      simulateTick(false)
    }

    saveWorld()
  }

  if (!paused && !interval) {
    interval = setInterval(() => {
      simulateTick(true)
    }, 5000)
  }

  notify()
}

export function stopSimulation() {
  paused = true

  if (interval) {
    clearInterval(interval)
    interval = null
  }

  saveWorld()
}

export function resumeSimulation(onUpdate) {
  paused = false
  startSimulation(onUpdate)
}

export function isSimulationPaused() {
  return paused
}

export function detachSimulationUpdates(callback) {
  if (updateCallback === callback) {
    updateCallback = () => {}
  }
}

export function getSimulationState() {
  return world ? structuredClone(world) : null
}

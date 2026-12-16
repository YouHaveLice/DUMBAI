const STORAGE_KEY = 'dumbai_simulation_v1'

const initialWorld = () => ({
  worldTime: Date.now(),
  lastUpdated: Date.now(),
  tick: 0,
  lastSocialTick: -30,
  lastFoamTick: -20,
  foamShots: [],
  jumpScareId: 0,
  lastJumpScareTick: 0,
  day: 1,
  hour: 8,
  minute: 0,

  characters: [
    {
      id: 'dumbai',
      name: 'DUMBAI',
      location: 'Potato Village',
      activity: 'Waking up',
      goal: 'Find the strangest thing in the village',
      mood: 'Confused',
      energy: 85,
      hunger: 20,
      stamina: 100,
      flyingUntil: 0,
      nextFlightTick: 18,
      sprinting: false,
      equipment: 'Foam blaster',
      foamAmmo: 6,
      foamCooldown: 0,
      combatStyle: 'Chaotic aim'
    },
    {
      id: 'chef-spud',
      name: 'Chef Spud',
      location: 'Restaurant',
      activity: 'Preparing soup',
      goal: 'Perfect the restaurant soup',
      mood: 'Busy',
      energy: 90,
      hunger: 10,
      stamina: 100,
      flyingUntil: 0,
      nextFlightTick: 18,
      sprinting: false,
      equipment: 'Foam blaster',
      foamAmmo: 6,
      foamCooldown: 0,
      combatStyle: 'Patient tactics'
    },
    {
      id: 'potato-phin',
      name: 'Potato-phin',
      location: 'Vortex Soup',
      activity: 'Swimming',
      goal: 'Explore every corner of Vortex Soup',
      mood: 'Happy',
      energy: 95,
      hunger: 15,
      stamina: 100,
      flyingUntil: 0,
      nextFlightTick: 18,
      sprinting: false,
      equipment: 'Foam blaster',
      foamAmmo: 6,
      foamCooldown: 0,
      combatStyle: 'Evasive surprise'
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
    goal: 'Find the strangest thing in the village',
    mood: 'Confused',
    energy: 85,
    hunger: 20,
    stamina: 100,
    flyingUntil: 0,
    nextFlightTick: 18,
    sprinting: false,
    equipment: 'Foam blaster',
    foamAmmo: 6,
    foamCooldown: 0,
    combatStyle: 'Chaotic aim'
  },
  'chef-spud': {
    name: 'Chef Spud',
    location: 'Restaurant',
    activity: 'Preparing soup',
    goal: 'Perfect the restaurant soup',
    mood: 'Busy',
    energy: 90,
    hunger: 10,
    stamina: 100,
    flyingUntil: 0,
    nextFlightTick: 18,
    sprinting: false,
    equipment: 'Foam blaster',
    foamAmmo: 6,
    foamCooldown: 0,
    combatStyle: 'Patient tactics'
  },
  'potato-phin': {
    name: 'Potato-phin',
    location: 'Vortex Soup',
    activity: 'Swimming',
    goal: 'Explore every corner of Vortex Soup',
    mood: 'Happy',
    energy: 95,
    hunger: 15,
    stamina: 100,
    flyingUntil: 0,
    nextFlightTick: 18,
    sprinting: false,
    equipment: 'Foam blaster',
    foamAmmo: 6,
    foamCooldown: 0,
    combatStyle: 'Evasive surprise'
  }
}

let world
let interval = null
let updateCallback = () => {}
let paused = false
let simulationSpeed = 1
const BASE_TICK_MS = 2500

function restartSimulationInterval() {
  if (interval) {
    clearInterval(interval)
    interval = null
  }

  if (!paused) {
    interval = setInterval(() => simulateTick(true), BASE_TICK_MS / simulationSpeed)
  }
}

export function getSimulationSpeed() {
  return simulationSpeed
}

export function setSimulationSpeed(speed) {
  const nextSpeed = [1, 2, 4].includes(Number(speed)) ? Number(speed) : 1
  simulationSpeed = nextSpeed
  restartSimulationInterval()
}


const locationCenters = {
  'Potato Village': { x: 27, y: 32 },
  'Restaurant': { x: 69, y: 37 },
  'Vortex Soup': { x: 69, y: 65 }
}

function ensureMovementState(character, index = 0) {
  const center = locationCenters[character.location] || locationCenters['Potato Village']
  const offsets = [{ x: -3, y: -3 }, { x: 3, y: -3 }, { x: 0, y: 4 }]
  const offset = offsets[index % offsets.length]
  if (!Number.isFinite(character.mapX)) character.mapX = center.x + offset.x
  if (!Number.isFinite(character.mapY)) character.mapY = center.y + offset.y
  if (!Number.isFinite(character.targetX)) character.targetX = character.mapX
  if (!Number.isFinite(character.targetY)) character.targetY = character.mapY
  if (!Number.isFinite(character.wanderWait)) character.wanderWait = 1 + index
  if (typeof character.traveling !== 'boolean') character.traveling = false
}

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
      saved.tick = Number(saved.tick) || 0
      saved.lastSocialTick = Number.isFinite(Number(saved.lastSocialTick))
        ? Number(saved.lastSocialTick)
        : -30
      saved.lastFoamTick = Number.isFinite(Number(saved.lastFoamTick))
        ? Number(saved.lastFoamTick)
        : -20
      saved.foamShots = []
      saved.jumpScareId = Number(saved.jumpScareId) || 0
      saved.lastJumpScareTick = Number(saved.lastJumpScareTick) || 0
      saved.characters.forEach(character => {
        character.flyingUntil = 0
        character.nextFlightTick = Number(character.nextFlightTick) || (saved.tick + 18 + Math.floor(Math.random() * 24))
        character.stamina = Number.isFinite(Number(character.stamina)) ? Math.max(0, Math.min(100, Number(character.stamina))) : 100
        character.sprinting = false
        character.equipment = 'Foam blaster'
        character.foamAmmo = Number.isFinite(Number(character.foamAmmo)) ? Math.max(0, Number(character.foamAmmo)) : 6
        character.foamCooldown = Number.isFinite(Number(character.foamCooldown)) ? Math.max(0, Number(character.foamCooldown)) : 0
      })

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

function travel(character, destination, activity, goal = character.goal) {
  ensureMovementState(character)

  if (character.location !== destination && !character.traveling) {
    const center = locationCenters[destination]
    if (center) {
      character.targetX = center.x + (Math.random() * 5 - 2.5)
      character.targetY = center.y + (Math.random() * 5 - 2.5)
      character.traveling = true
      character.destination = destination
      character.wanderWait = 2
      addEvent(character.name + ' started travelling toward ' + destination + '.')
    }
  }

  character.activity = activity
  character.goal = goal
}

function advanceMovement() {
  world.characters.forEach((character, index) => {
    ensureMovementState(character, index)

    if (!character.traveling && character.wanderWait <= 0) {
      const center = locationCenters[character.location] || locationCenters['Potato Village']
      character.targetX = center.x + (Math.random() * 12 - 6)
      character.targetY = center.y + (Math.random() * 10 - 5)
      character.wanderWait = 2 + Math.floor(Math.random() * 4)
    }

    if (!character.traveling) character.wanderWait -= 1

    const dx = character.targetX - character.mapX
    const dy = character.targetY - character.mapY
    const distance = Math.hypot(dx, dy)
    if (character.foamCooldown > 0) character.foamCooldown -= 1
    if (character.stamina < 100 && !character.sprinting && world.tick > character.flyingUntil) character.stamina = Math.min(100, character.stamina + 7)
    if (character.traveling && character.stamina >= 18 && Math.random() < 0.3) {
      character.sprinting = true
      character.stamina = Math.max(0, character.stamina - 14)
    } else {
      character.sprinting = false
    }
    const speed = character.traveling ? (character.sprinting ? 4.8 : 2.4) : 0.65

    if (distance > 0.25) {
      const step = Math.min(speed, distance)
      character.mapX += (dx / distance) * step
      character.mapY += (dy / distance) * step
    } else {
      character.mapX = character.targetX
      character.mapY = character.targetY
      if (character.traveling) {
        const previousLocation = character.location
        character.location = character.destination || character.location
        character.traveling = false
        character.sprinting = false
        character.destination = null
        character.wanderWait = 1 + Math.floor(Math.random() * 3)
        if (previousLocation !== character.location) {
          addEvent(character.name + ' arrived at ' + character.location + '.')
        }
      }
    }
  })
}

function eat(character, foodName) {
  const previousHunger = character.hunger

  character.hunger = Math.max(0, character.hunger - 45)
  character.activity = `Eating ${foodName}`
  character.goal = 'Enjoy a proper meal and regain energy'

  addEvent(
    `${character.name} ate ${foodName}. Hunger: 
${Math.round(previousHunger)}% → ${Math.round(character.hunger)}%.`
  )
}

function rest(character, activity) {
  character.activity = activity
  character.goal = 'Rest until feeling energetic again'
  character.energy = Math.min(100, character.energy + 15)
}

function decideDumbai() {
  const character = world.characters.find(c => c.id === 'dumbai')

  if (character.traveling) return

  if (character.energy < 25) {
    travel(character, 'Potato Village', 'Looking for somewhere to sleep', 'Find a quiet place to recharge')
    return
  }

  if (character.hunger >= 60) {
    travel(character, 'Restaurant', 'Looking for food', 'Find a suspiciously delicious meal')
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

  const goals = {
    'Exploring the village': 'Find the strangest thing in the village',
    'Investigating the kitchen': 'Discover what Chef Spud is cooking',
    'Watching potato-phins': 'Understand the potato-phin dance',
    'Staring at a potato': 'Figure out why the potato looks familiar',
    'Investigating suspicious bubbles': 'Find out what is inside the suspicious bubbles'
  }
  travel(character, destination.location, destination.activity, goals[destination.activity])
  character.mood = randomChoice([
    'Confused',
    'Excited',
    'Suspicious',
    'Curious'
  ])
}

function decideChefSpud() {
  const character = world.characters.find(c => c.id === 'chef-spud')

  if (character.traveling) return

  if (character.energy < 25) {
    travel(character, 'Restaurant', 'Taking a break', 'Recover energy for the next cooking adventure')
    return
  }

  if (character.hunger >= 60) {
    travel(character, 'Restaurant', 'Looking for something to eat', 'Get a meal before returning to the kitchen')
    return
  }

  if (Math.random() > 0.4) return

  const choices = [
    { location: 'Restaurant', activity: 'Cooking soup', goal: 'Perfect the restaurant soup' },
    { location: 'Restaurant', activity: 'Inventing a new recipe', goal: 'Create a recipe worthy of the soup crown' },
    { location: 'Potato Village', activity: 'Buying potatoes', goal: 'Stock up on the finest potatoes' },
    { location: 'Potato Village', activity: 'Taking a walk', goal: 'Check what is happening around the village' },
    { location: 'Vortex Soup', activity: 'Visiting Potato-phin', goal: 'Visit Potato-phin and discuss soup' },
    { location: 'Vortex Soup', activity: 'Inspecting suspicious bubbles', goal: 'Investigate the suspicious bubbles' }
  ]

  const choice = randomChoice(choices)
  travel(character, choice.location, choice.activity, choice.goal)
}

function decidePotatoPhin() {
  const character = world.characters.find(c => c.id === 'potato-phin')

  if (character.traveling) return

  if (character.energy < 25) {
    travel(character, 'Vortex Soup', 'Finding a quiet place to float', 'Float peacefully and recover energy')
    return
  }

  if (character.hunger >= 60) {
    travel(character, 'Vortex Soup', 'Searching for aquatic snacks', 'Find tasty aquatic potato snacks')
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
      ]),
      randomChoice([
        'Explore the deepest soup currents',
        'Practice the underwater dance',
        'Find the best snack spot'
      ])
    )
  } else {
    travel(character, destination, 'Exploring somewhere new', 'Explore beyond the familiar soup waters')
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

function handleSocialInteractions() {
  if (world.tick - world.lastSocialTick < 6) return
  if (Math.random() > 0.22) return

  const groups = world.characters.reduce((result, character) => {
    if (!result[character.location]) result[character.location] = []
    result[character.location].push(character)
    return result
  }, {})

  const possibleGroups = Object.values(groups).filter(group => group.length > 1)
  if (!possibleGroups.length) return

  const group = randomChoice(possibleGroups)
  const pair = group.slice(0, 2)
  const ids = pair.map(character => character.id).sort().join(':')
  const interactions = {
    'chef-spud:dumbai': [
      'DUMBAI asked Chef Spud whether soup has a ceiling. Chef Spud returned to cooking.',
      'Chef Spud offered DUMBAI a spoon. DUMBAI inspected it suspiciously.'
    ],
    'dumbai:potato-phin': [
      'DUMBAI watched Potato-phin dance and attempted to copy the moves.',
      'Potato-phin splashed DUMBAI. DUMBAI has many questions.'
    ],
    'chef-spud:potato-phin': [
      'Chef Spud discussed soup with Potato-phin. The meeting was extremely serious.',
      'Potato-phin showed Chef Spud a suspicious bubble. Chef Spud took notes.'
    ]
  }
  const options = interactions[ids] || [
    `${pair[0].name} and ${pair[1].name} stopped for a brief chat.`
  ]

  addEvent(randomChoice(options))
  world.lastSocialTick = world.tick

  pair.forEach(character => {
    character.mood = randomChoice(
      character.id === 'dumbai'
        ? ['Curious', 'Confused', 'Excited']
        : character.id === 'chef-spud'
          ? ['Busy', 'Pleased', 'Focused']
          : ['Happy', 'Curious', 'Playful']
    )
  })
}

function handleFoamBlasters() {
  if (world.tick - world.lastFoamTick < 3) return

  const characters = world.characters
  const candidates = []

  for (let i = 0; i < characters.length; i++) {
    for (let j = 0; j < characters.length; j++) {
      if (i === j) continue
      const shooter = characters[i]
      const target = characters[j]
      const distance = Math.hypot(shooter.mapX - target.mapX, shooter.mapY - target.mapY)
      if (distance > 10 || shooter.foamCooldown > 0 || shooter.foamAmmo <= 0) continue

      let chance = 0.18
      if (shooter.id === 'dumbai') chance = 0.34
      if (shooter.id === 'chef-spud') {
        chance = distance <= 7 && !target.sprinting && target.stamina < 75 ? 0.48 : 0.04
      }
      if (shooter.id === 'potato-phin') {
        chance = target.traveling || target.sprinting ? 0.38 : 0.22
      }

      if (Math.random() < chance) candidates.push({ shooter, target, distance })
    }
  }

  if (!candidates.length) return

  // Chef Spud prefers the closest, tired target. DUMBAI chooses chaos.
  const chefShots = candidates.filter(item => item.shooter.id === 'chef-spud')
  const dumbaiShots = candidates.filter(item => item.shooter.id === 'dumbai')
  const phinShots = candidates.filter(item => item.shooter.id === 'potato-phin')
  let chosen

  if (chefShots.length) {
    chosen = chefShots.sort((a, b) =>
      (a.distance + a.target.stamina * 0.025) - (b.distance + b.target.stamina * 0.025)
    )[0]
  } else if (dumbaiShots.length) {
    chosen = randomChoice(dumbaiShots)
  } else if (phinShots.length) {
    chosen = randomChoice(phinShots)
  } else {
    return
  }

  const { shooter, target } = chosen
  shooter.foamAmmo -= 1
  shooter.foamCooldown = shooter.id === 'chef-spud' ? 3 : 2
  if (!Array.isArray(world.foamShots)) world.foamShots = []

  // Potato-phin has a quick evasive move, but dodging costs stamina.
  const dodges = target.id === 'potato-phin' && target.stamina >= 12 && Math.random() < 0.55
  let hitX = target.mapX
  let hitY = target.mapY

  if (dodges) {
    const center = locationCenters[target.location] || locationCenters['Vortex Soup']
    const dodgeX = Math.max(center.x - 7, Math.min(center.x + 7, target.mapX + (Math.random() < 0.5 ? -1 : 1) * 5))
    const dodgeY = Math.max(center.y - 6, Math.min(center.y + 6, target.mapY + (Math.random() < 0.5 ? -1 : 1) * 4))
    target.targetX = dodgeX
    target.targetY = dodgeY
    target.traveling = false
    target.destination = null
    target.stamina = Math.max(0, target.stamina - 12)
    target.activity = 'Dodging a foam dart'
    target.mood = 'Playful'
    addEvent('Potato-phin performed a spectacular soup-dodge! SPLASH!')
  }

  // DUMBAI occasionally forgets who it was aiming at.
  const confusedShot = shooter.id === 'dumbai' && Math.random() < 0.28
  const actualTarget = confusedShot
    ? randomChoice(characters.filter(character => character.id !== shooter.id))
    : target
  if (confusedShot) {
    addEvent('DUMBAI forgot who it was aiming at. The foam dart has selected a new potato.')
    hitX = actualTarget.mapX
    hitY = actualTarget.mapY
  } else if (dodges) {
    hitX = target.mapX
    hitY = target.mapY
  }

  world.foamShots.push({
    id: `${world.tick}-${shooter.id}-${actualTarget.id}`,
    fromX: shooter.mapX,
    fromY: shooter.mapY,
    toX: hitX,
    toY: hitY,
    expiresAt: world.tick + 1
  })
  world.foamShots = world.foamShots.filter(shot => shot.expiresAt >= world.tick)

  if (!dodges || confusedShot) {
    actualTarget.mood = randomChoice(['Surprised', 'Amused', 'Playful'])
    actualTarget.foamTaggedUntil = world.tick + 3
    actualTarget.foamCurseUntil = world.tick + 3
    actualTarget.foamCurse = randomChoice(['👶🐕', '🦑🥔', '👁️🫠', '🐸🧠'])
    actualTarget.stamina = Math.max(0, actualTarget.stamina - 9)
    actualTarget.foamStumbleUntil = world.tick + 2
    actualTarget.activity = 'Stumbling after a foam hit'

    if (actualTarget.id === 'chef-spud') {
      actualTarget.mood = 'Annoyed'
      actualTarget.activity = 'Grumbling about foam near the soup'
      addEvent('Chef Spud was interrupted mid-cooking and is NOT amused. The soup has witnessed everything.')
    } else if (actualTarget.id === 'dumbai') {
      actualTarget.mood = 'Excited'
      addEvent('DUMBAI got hit by foam and celebrated anyway. It has no idea what team it is on.')
    } else {
      actualTarget.mood = 'Playful'
      addEvent('Potato-phin got splatted and immediately turned it into a victory dance.')
    }

    addEvent(shooter.name + ' tagged ' + actualTarget.name + ' with a harmless foam dart! SPLAT.')
  } else {
    target.mood = 'Playful'
    target.activity = 'Celebrating an evasive foam dodge'
    target.foamDodgeUntil = world.tick + 2
    addEvent('Potato-phin escaped the foam dart by a whisker. The whisker was imaginary.')
  }

  if (shooter.id === 'chef-spud') {
    shooter.activity = 'Taking a carefully calculated foam-blaster shot'
  } else if (shooter.id === 'dumbai') {
    shooter.activity = confusedShot ? 'Firing at absolutely nobody in particular' : 'Firing foam darts enthusiastically'
  } else {
    shooter.activity = 'Launching a surprise foam attack'
  }

  world.lastFoamTick = world.tick

  if (shooter.foamAmmo === 0) {
    shooter.foamAmmo = 6
    addEvent(shooter.name + ' reloaded their foam blaster. The foam supply is endless.')
  }
}

function handleFlight() {
  for (const character of world.characters) {
    if (world.tick <= character.flyingUntil && character.stamina > 0) {
      character.stamina = Math.max(0, character.stamina - 8)
      character.mapX = Math.max(5, Math.min(95, character.mapX + (Math.random() - 0.5) * 7))
      character.mapY = Math.max(7, Math.min(90, character.mapY + (Math.random() - 0.5) * 7))
      if (character.stamina === 0) {
        character.flyingUntil = world.tick
        character.activity = 'LANDED UNGRACEFULLY'
        character.mood = 'Slightly dizzy'
        addEvent(character.name + ' ran out of flying stamina and landed in a heap.')
      }
      continue
    }
    if (world.tick >= character.nextFlightTick && character.stamina >= 40) {
      character.flyingUntil = world.tick + 4
      character.nextFlightTick = world.tick + 32 + Math.floor(Math.random() * 34)
      character.activity = 'FLYING FOR NO REASON'
      character.mood = 'Extremely airborne'
      addEvent(character.name + ' suddenly achieved FLIGHT. Nobody knows how.')
    }
  }
}

function simulateTick(shouldSave = true) {
  world.tick = (world.tick || 0) + 1
  world.foamShots = (world.foamShots || []).filter(shot => shot.expiresAt >= world.tick)
  advanceClock()
  handleNeeds()
  advanceMovement()
  handleFlight()
  handleFoamBlasters()
  handleSocialInteractions()

  if (world.tick - world.lastJumpScareTick > 18 && Math.random() < 0.06) {
    world.jumpScareId += 1
    world.lastJumpScareTick = world.tick
    addEvent('THE CREATURE HAS ENTERED THE CHAT. Everyone screamed internally.')
  }

  if (Math.random() < 0.12) {
    const recentEvents = new Set(world.events.slice(0, 5).map(event => event.text))
    const randomEvents = [
      'A mysterious soup bubble appeared in the village.',
      'A rubber duck was spotted near the restaurant.',
      'A potato rolled down the village street.',
      'Someone heard suspicious noises near Vortex Soup.',
      'A spoon fell out of the sky.'
    ].filter(event => !recentEvents.has(event))
    if (randomEvents.length) addEvent(randomChoice(randomEvents))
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
    world.characters.forEach((character, index) => ensureMovementState(character, index))

    const elapsed = Math.max(0, Date.now() - world.lastUpdated)
    const missedTicks = Math.min(12, Math.floor(elapsed / BASE_TICK_MS))

    for (let i = 0; i < missedTicks; i++) {
      simulateTick(false)
    }

    saveWorld()
  }

  if (!paused && !interval) restartSimulationInterval()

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

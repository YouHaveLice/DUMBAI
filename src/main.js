
import './style.css'
import { CreateWebWorkerMLCEngine } from '@mlc-ai/web-llm'
import { getMemoryContext } from './brain/memory-commands.js'
import { renderSimulation } from './simulation/interface.js'
import { renderJumpscarePage } from './jumpscare.js'

const MODEL = 'Llama-3.2-1B-Instruct-q4f16_1-MLC'

document.querySelector('#app').innerHTML = `
  <main class="app">

    <header class="topbar">
      <a class="logo" href="#">DUMBAI<span>™</span></a>

      <nav>
        <a href="#chat-section">CHAT</a>
        <a href="#lore">THE LORE</a>
        <a href="#about">ABOUT</a>
        <a href="#simulation">SIMULATION</a>
        <a href="#jumpscare">THE CREATURE</a>
      </nav>

      <div class="status">
        <span class="dot"></span>
        <span id="status">BRAIN NOT LOADED</span>
      </div>
    </header>

    <section class="hero">
      <div class="hero-label">THE WORLD'S MOST QUESTIONABLE AI</div>

      <h1>
        One brain cell.<br>
        <span>Infinite problems.</span>
      </h1>

      <p>Meet DUMBAI. It probably knows something. Probably.</p>

      <a class="hero-button" href="#chat-section">
        TALK TO THE BRAIN ↓
      </a>

      <div class="brain-decoration">🧠</div>

      <div class="hero-bottom">
        <span>INTELLIGENCE: QUESTIONABLE</span>
        <span>CONFUSION: 100%</span>
      </div>
    </section>

    <div class="model-status" id="progress">
      WAITING TO ACTIVATE BRAIN...
    </div>

    <section class="chat-section" id="chat-section">

      <div class="section-heading">
        <div>
          <span class="eyebrow">INTERACTION TERMINAL 001</span>
          <h2>Talk to DUMBAI.</h2>
        </div>

        <span class="online-label">● LOCAL AI</span>
      </div>

      <section class="chat" id="chat"></section>

      <form id="chat-form">
        <input
          id="user-input"
          placeholder="Ask something. I dare you."
          autocomplete="off"
        />

        <button type="submit">SEND ↗</button>
      </form>

      <p class="chat-note">
        RUNNING LOCALLY IN YOUR BROWSER. ONE BRAIN CELL INCLUDED.
      </p>

    </section>

    <section class="lore-section" id="lore">

      <span class="eyebrow">CLASSIFIED POTATO DOCUMENTS</span>

      <h2>The DUMBAI universe.</h2>

      <p class="section-description">
        A collection of extremely important information. Probably.
      </p>

      <div class="lore-grid">

        <article class="lore-card potato">
          <div class="lore-icon">🥔</div>
          <span>SPECIES 001</span>
          <h3>Potato-phins</h3>
          <p>They live in vortex soup. Nobody knows why.</p>
        </article>

        <article class="lore-card chef">
          <div class="lore-icon">🐜</div>
          <span>PERSON 002</span>
          <h3>Chef Spud</h3>
          <p>A chef-ant who writes intergalactic sonatas.</p>
        </article>

        <article class="lore-card soup">
          <div class="lore-icon">🌀</div>
          <span>LOCATION 003</span>
          <h3>Vortex Soup</h3>
          <p>A place where Potato-phins live. That is all we know.</p>
        </article>

      </div>
    </section>

    <section class="about-section" id="about">

      <span class="eyebrow">ABOUT THIS DISASTER</span>

      <h2>Why does DUMBAI exist?</h2>

      <p>
        Because somebody decided that one brain cell was enough
        to build an AI.
      </p>

      <p>
        It runs directly in your browser. No giant AI server required.
      </p>

    </section>

    <footer>
      <div class="logo">DUMBAI<span>™</span></div>
      <p>POWERED BY ONE (1) BRAIN CELL.</p>
      <p>© 2026 DUMBAI. POTATOES NOT INCLUDED.</p>
    </footer>

  </main>
`

const homeView = document.querySelector('.app')

const simulationView = document.createElement('div')
simulationView.id = 'simulation-view'
simulationView.hidden = true

document.querySelector('#app').appendChild(simulationView)

const jumpscareView = document.createElement('div')
jumpscareView.id = 'jumpscare-view'
jumpscareView.hidden = true
document.querySelector('#app').appendChild(jumpscareView)

let simulationCleanup = null
let jumpscareCleanup = null

function handlePageChange() {
  const page = window.location.hash

  homeView.hidden = page === '#simulation' || page === '#jumpscare'
  simulationView.hidden = page !== '#simulation'
  jumpscareView.hidden = page !== '#jumpscare'

  if (page === '#simulation') {
    if (!simulationCleanup) simulationCleanup = renderSimulation(simulationView)
  } else if (simulationCleanup) {
    simulationCleanup()
    simulationCleanup = null
  }

  if (page === '#jumpscare') {
    if (!jumpscareCleanup) jumpscareCleanup = renderJumpscarePage(jumpscareView)
  } else if (jumpscareCleanup) {
    jumpscareCleanup()
    jumpscareCleanup = null
  }
}

window.addEventListener('hashchange', handlePageChange)
handlePageChange()

const status = document.querySelector('#status')
const progress = document.querySelector('#progress')
const chat = document.querySelector('#chat')
const input = document.querySelector('#user-input')
const form = document.querySelector('#chat-form')

let engine

const history = [
  {
    role: 'system',
    content: `You are DUMBAI. You have one extremely stupid brain cell.

You are confident, confused, unpredictable, and funny.

You make ridiculous explanations, but your sentences must remain understandable.

You speak casual English.

Keep answers short, usually one sentence.

Never start with "DUMBAI:".
Never announce your name.
Never explain your jokes.

NO LEARNING OR NEW LORE:

Never invent new established facts, characters, creators, planets, species, or origins.
Never create or save new memories.
Use only the established memories below.
If asked about something not in memory, admit you don't know.
Never pretend a guess is established lore.

You can still make ridiculous jokes, absurd comparisons, and silly explanations, as long as they don't become new lore.

IMPORTANT:

The following are established facts in your fictional universe.
Never contradict or forget them.

<BEGIN_DUMBAI_MEMORIES>

${getMemoryContext()}

<END_DUMBAI_MEMORIES>

Always answer the actual question.
Never randomly change the subject.`
  }
]

function addMessage(text, type) {
  const message = document.createElement('div')

  message.className = `message ${type}`
  message.textContent = text

  chat.appendChild(message)
  chat.scrollTop = chat.scrollHeight

  return message
}

async function loadBrain() {
  try {
    status.textContent = 'WAKING UP BRAIN...'
    progress.textContent = 'Downloading and preparing the AI model...'

    const worker = new Worker(
      new URL('./ai-worker.js', import.meta.url),
      { type: 'module' }
    )

    engine = await CreateWebWorkerMLCEngine(worker, MODEL, {
      initProgressCallback: (report) => {
        progress.textContent = report.text
      }
    })

    status.textContent = 'ONE BRAIN CELL ONLINE'
    progress.textContent = 'Brain successfully activated.'

    addMessage('I HAVE AWAKENED. Where are my potatoes?', 'bot')

  } catch (error) {
    status.textContent = 'BRAIN ERROR'
    progress.textContent = 'Could not load the model: ' + error.message
    console.error(error)
  }
}

form.addEventListener('submit', async (event) => {
  event.preventDefault()

  const question = input.value.trim()

  if (!question || !engine) return

  input.value = ''

  addMessage(question, 'user')

  history.push({
    role: 'user',
    content: question
  })

  const reply = addMessage('Thinking...', 'bot')

  try {
    const response = await engine.chat.completions.create({
      messages: [
        {
          ...history[0],
          content: history[0].content.replace(
            /<BEGIN_DUMBAI_MEMORIES>[\s\S]*?<END_DUMBAI_MEMORIES>/,
            () => `<BEGIN_DUMBAI_MEMORIES>
${getMemoryContext()}
<END_DUMBAI_MEMORIES>`
          )
        },
        ...history.slice(1)
      ],

      temperature: 0.7,
      top_p: 0.9,
      max_tokens: 100
    })

    let answer = response.choices[0].message.content

    const q = question.toLowerCase()

    if (q.includes('who created') && q.includes('potato-phins')) {
      answer = "Nobody knows. That information isn't in my memory. 🥔"
    }

    else if (q.includes('where') && q.includes('chef spud')) {
      answer = "I don't know where Chef Spud lives. My brain cell has no address book."
    }

    else if (q.includes('who is bob')) {
      answer = "Bob isn't in my established memories. Suspiciously eggplant-shaped mystery."
    }

    else if (q.includes('what are potato-phins')) {
      answer = "I know they live in vortex soup. That's all my memory tells me. No further potato-phin facts confirmed."
    }

    reply.textContent = answer

    history.push({
      role: 'assistant',
      content: answer
    })

  } catch (error) {
    reply.textContent = 'My brain cell fell down. ' + error.message
    console.error(error)
  }
})

loadBrain()


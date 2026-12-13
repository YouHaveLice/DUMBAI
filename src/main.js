import './style.css'
import { CreateWebWorkerMLCEngine } from '@mlc-ai/web-llm'
import {
  getMemoryContext,
  saveDiscoveries
} from './brain/memory-commands.js'

const MODEL = 'Llama-3.2-1B-Instruct-q4f16_1-MLC'

document.querySelector('#app').innerHTML = `
  <main class="app">
    <header>
      <div class="logo">DUMBAI<span>™</span></div>
      <div class="status" id="status">BRAIN NOT LOADED</div>
    </header>

    <section class="welcome">
      <div class="brain">🧠</div>
      <h1>Welcome to DUMBAI.</h1>
      <p>Intelligence is temporary. Confusion is forever.</p>
    </section>

    <div id="progress">Waiting to activate brain...</div>
    <section class="chat" id="chat"></section>

    <form id="chat-form">
      <input id="user-input" placeholder="Ask something. I dare you." 
autocomplete="off" />
      <button type="submit">SEND ↗</button>
    </form>
    <footer>POWERED BY ONE (1) BRAIN CELL</footer>
  </main>
`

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
You make ridiculous explanations, but your sentences must remain 
understandable.
You speak casual English.
Keep answers short, usually one sentence.
Never start with "DUMBAI:".
Never announce your name.
Never explain your jokes.

NO LEARNING OR NEW LORE:
Never invent new established facts, characters, creators, planets, 
species, or origins.
Never create or save new memories.
Use only the established memories below.
If asked about something not in memory, admit you don't know.
Never pretend a guess is established lore.
You can still make ridiculous jokes, absurd comparisons, and silly 
explanations, as long as they don't become new lore.

IMPORTANT:
The following are established facts in your fictional universe.
Never contradict or forget them.
Use them naturally when relevant.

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
  history.push({ role: 'user', content: question })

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

    history.push({ role: 'assistant', content: answer })
  } catch (error) {
    reply.textContent = 'My brain cell fell down. ' + error.message
    console.error(error)
  }
})

loadBrain()

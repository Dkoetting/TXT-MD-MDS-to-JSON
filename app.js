const STORAGE_KEY = 'txt_json_app_settings_v1'

const state = { prompts: [] }

const splash = document.getElementById('splash')
const converter = document.getElementById('converter')
const startApp = document.getElementById('startApp')
const backSplash = document.getElementById('backSplash')

const providerSelect = document.getElementById('provider')
const apiKeyInput = document.getElementById('apiKey')
const saveApiBtn = document.getElementById('saveApi')
const clearApiBtn = document.getElementById('clearApi')
const apiStatus = document.getElementById('apiStatus')
const activeProvider = document.getElementById('activeProvider')

const filesInput = document.getElementById('files')
const msg = document.getElementById('msg')
const list = document.getElementById('list')
const preview = document.getElementById('preview')
const btnCombined = document.getElementById('downloadCombined')
const btnSingle = document.getElementById('downloadSingle')
const btnClear = document.getElementById('clear')

function safeGetSettings() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return { provider: '', apiKey: '' }
    const parsed = JSON.parse(raw)
    return {
      provider: typeof parsed.provider === 'string' ? parsed.provider : '',
      apiKey: typeof parsed.apiKey === 'string' ? parsed.apiKey : '',
    }
  } catch {
    return { provider: '', apiKey: '' }
  }
}

function saveSettings(provider, apiKey) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify({ provider, apiKey }))
}

function maskKey(key) {
  if (!key) return '(kein API-Key gespeichert)'
  if (key.length <= 8) return '*** gespeichert ***'
  return `${key.slice(0, 4)}...${key.slice(-4)} gespeichert`
}

function providerLabel(provider) {
  if (provider === 'openai') return 'OpenAI'
  if (provider === 'anthropic') return 'Anthropic'
  return 'keiner'
}

function updateProviderUi() {
  const provider = providerSelect.value
  const settings = safeGetSettings()
  const hasKey = provider && settings.provider === provider && !!settings.apiKey
  activeProvider.textContent = `Provider: ${providerLabel(provider)}${hasKey ? ' (API-Key vorhanden)' : ''}`
}

function supported(name) {
  const n = name.toLowerCase()
  return n.endsWith('.txt') || n.endsWith('.md') || n.endsWith('.mds')
}

function format(name) {
  const n = name.toLowerCase()
  return n.endsWith('.txt') ? 'txt' : 'md'
}

function wordCount(text) {
  const t = text.trim()
  return t ? t.split(/\s+/).length : 0
}

function slug(v) {
  const s = v.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
  return s || 'prompt'
}

function download(fileName, content) {
  const blob = new Blob([content], { type: 'application/json;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = fileName
  document.body.appendChild(a)
  a.click()
  a.remove()
  URL.revokeObjectURL(url)
}

function payload() {
  const settings = safeGetSettings()
  return {
    app: 'txt-md-json-converter',
    version: '1.1.0',
    createdAt: new Date().toISOString(),
    integration: {
      provider: settings.provider || null,
      hasApiKey: Boolean(settings.apiKey),
    },
    prompts: state.prompts,
  }
}

function render() {
  const hasData = state.prompts.length > 0
  btnCombined.disabled = !hasData
  btnSingle.disabled = !hasData
  btnClear.disabled = !hasData

  preview.textContent = JSON.stringify(payload(), null, 2)

  if (!hasData) {
    list.innerHTML = '<p class="empty">Noch keine Dateien geladen.</p>'
    return
  }

  list.innerHTML = state.prompts.map((p) => {
    const safe = p.content.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]))
    return `
      <article class="item">
        <p class="meta"><strong>${p.title}</strong> · ${p.format.toUpperCase()} · ${p.stats.words} Wörter</p>
        <pre>${safe}</pre>
      </article>
    `
  }).join('')
}

function goToConverter() {
  splash.classList.add('hidden')
  converter.classList.remove('hidden')
}

function goToSplash() {
  converter.classList.add('hidden')
  splash.classList.remove('hidden')
}

startApp.addEventListener('click', () => {
  updateProviderUi()
  goToConverter()
})

backSplash.addEventListener('click', () => {
  goToSplash()
})

providerSelect.addEventListener('change', () => {
  updateProviderUi()
})

saveApiBtn.addEventListener('click', () => {
  const provider = providerSelect.value
  const key = apiKeyInput.value.trim()

  if (!provider) {
    apiStatus.textContent = 'Bitte zuerst einen Provider wählen.'
    return
  }

  if (!key) {
    apiStatus.textContent = 'Bitte einen API-Key eingeben.'
    return
  }

  saveSettings(provider, key)
  apiStatus.textContent = `${providerLabel(provider)} API-Key gespeichert (${maskKey(key)}).`
  apiKeyInput.value = ''
  updateProviderUi()
  render()
})

clearApiBtn.addEventListener('click', () => {
  saveSettings('', '')
  providerSelect.value = ''
  apiKeyInput.value = ''
  apiStatus.textContent = 'API-Einstellungen gelöscht.'
  updateProviderUi()
  render()
})

filesInput.addEventListener('change', async (event) => {
  const files = Array.from(event.target.files || [])
  const accepted = files.filter((f) => supported(f.name))

  if (!accepted.length) {
    msg.textContent = 'Nur .txt, .md oder .mds sind erlaubt.'
    return
  }

  const newEntries = await Promise.all(accepted.map(async (file, idx) => {
    const content = (await file.text()).replace(/\r\n/g, '\n').trim()
    return {
      id: `${Date.now()}-${idx}`,
      title: file.name.replace(/\.(txt|md|mds)$/i, ''),
      originalFilename: file.name,
      format: format(file.name),
      content,
      createdAt: new Date().toISOString(),
      stats: {
        characters: content.length,
        words: wordCount(content),
        lines: content ? content.split('\n').length : 0,
      },
    }
  }))

  state.prompts = [...newEntries, ...state.prompts]
  msg.textContent = `${accepted.length} Datei(en) importiert.`
  event.target.value = ''
  render()
})

btnCombined.addEventListener('click', () => {
  download(`prompts-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify(payload(), null, 2))
  msg.textContent = 'Kombinierte JSON-Datei heruntergeladen.'
})

btnSingle.addEventListener('click', () => {
  state.prompts.forEach((p, idx) => {
    setTimeout(() => download(`${slug(p.title)}.json`, JSON.stringify(p, null, 2)), idx * 120)
  })
  msg.textContent = `${state.prompts.length} einzelne JSON-Dateien gestartet.`
})

btnClear.addEventListener('click', () => {
  state.prompts = []
  msg.textContent = 'Liste geleert.'
  render()
})

(function init() {
  const settings = safeGetSettings()
  providerSelect.value = settings.provider || ''
  apiStatus.textContent = settings.apiKey
    ? `${providerLabel(settings.provider)} API-Key vorhanden (${maskKey(settings.apiKey)}).`
    : 'Noch kein API-Key gespeichert.'
  updateProviderUi()
  render()
})()

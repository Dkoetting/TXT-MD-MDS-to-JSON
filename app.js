const STORAGE_KEY = 'txt_json_app_settings_v1'
const AUTO_SWITCH_SECONDS = 7

const state = {
  prompts: [],
  lang: 'de',
  lastMessageKey: '',
  lastMessageVars: {},
  autoSwitchRunning: false,
  autoSwitchPaused: false,
  autoSwitchRemaining: AUTO_SWITCH_SECONDS,
}

let autoSwitchTimer = null
let autoSwitchInterval = null

const T = {
  de: {
    kicker: 'KI GOVERNANCE · AGENTEN-KONTROLLE · ENTSCHEIDUNGSSICHERHEIT',
    heroTitle: 'Prompts sicher wandeln.<br />Von TXT | MD oder MDS<br />zu sauberem JSON.',
    lead: 'Lade deine Prompt-Dateien hoch, prüfe die Struktur in der Vorschau und speichere alles als einzelne oder kombinierte JSON-Dateien.',
    startApp: 'Zum JSON-Wandler',
    microTrust: 'Keine Registrierung · Sofortiger Start · Lokale Speicherung',
    autoSwitchNote: 'Automatischer Wechsel zum Wandler in {seconds}s',
    autoSwitchPaused: 'Automatischer Wechsel pausiert.',
    apiPanelTitle: 'API Option',
    apiHint: 'Optional: OpenAI oder Anthropic hinterlegen. Der Key bleibt lokal im Browser gespeichert und wird nicht exportiert.',
    providerLabel: 'Provider',
    providerNone: 'Kein Provider',
    apiKeyLabel: 'API Key',
    apiKeyPlaceholder: 'z.B. sk-... oder sk-ant-...',
    saveApi: 'API speichern',
    clearApi: 'API löschen',
    personName: 'Dr. Dirk Kötting',
    personRole: 'Dr. DirKInstitute · KI-Beratung & Governance',
    personText: 'Ich begleite Führungskräfte dabei, KI-Entscheidungen rechtssicher und operativ belastbar zu machen.',
    bottomTitle: 'Verantwortung ist nicht delegierbar. Steuerung schon.',
    bottomSub: 'Policy, Freigabeprozess, Tool-Zugriffe, Logging, Incident-Pfad.',
    converterTitle: 'JSON-Wandler',
    backSplash: 'Zur Splash-Seite',
    dropTitle: 'Dateien auswählen',
    dropHint: 'Nur .txt, .md, .mds',
    textInputTitle: 'Text einfügen',
    textInputLabel: 'Prompt als Text',
    textInputPlaceholder: 'Füge hier deinen Prompt ein...',
    addPrompt: 'Text hinzufügen',
    saveJson: 'Speichern (JSON)',
    singleJson: 'Einzelne JSON-Dateien',
    clearList: 'Leeren',
    loadedTitle: 'Geladene Prompts',
    previewTitle: 'JSON Vorschau',
    providerLine: 'Provider',
    providerNoneShort: 'keiner',
    apiAvailable: 'API-Key vorhanden',
    wordsUnit: 'Wörter',
    emptyList: 'Noch keine Dateien geladen.',
    msgChooseProvider: 'Bitte zuerst einen Provider wählen.',
    msgEnterApi: 'Bitte einen API-Key eingeben.',
    msgApiSaved: 'API-Key gespeichert ({mask}).',
    msgApiDeleted: 'API-Einstellungen gelöscht.',
    msgNoApi: 'Noch kein API-Key gespeichert.',
    msgApiPresent: 'API-Key vorhanden ({mask}).',
    msgUnsupported: 'Nur .txt, .md oder .mds sind erlaubt.',
    msgImported: '{count} Datei(en) importiert.',
    msgTextMissing: 'Bitte zuerst Text einfügen.',
    msgTextAdded: 'Text-Prompt hinzugefügt.',
    msgCombinedSaved: 'Kombinierte JSON-Datei heruntergeladen.',
    msgSingleStarted: '{count} einzelne JSON-Dateien gestartet.',
    msgCleared: 'Liste geleert.',
    promptPrefix: 'Text-Prompt',
  },
  en: {
    kicker: 'AI GOVERNANCE · AGENT CONTROL · DECISION RELIABILITY',
    heroTitle: 'Convert prompts securely.<br />From TXT | MD or MDS<br />to clean JSON.',
    lead: 'Upload your prompt files, review the structure in preview, and save everything as single or combined JSON files.',
    startApp: 'Open JSON Converter',
    microTrust: 'No registration · Instant start · Local storage',
    autoSwitchNote: 'Automatic switch to converter in {seconds}s',
    autoSwitchPaused: 'Automatic switch paused.',
    apiPanelTitle: 'API Option',
    apiHint: 'Optional: set OpenAI or Anthropic. The key is stored locally in your browser and is not exported.',
    providerLabel: 'Provider',
    providerNone: 'No provider',
    apiKeyLabel: 'API Key',
    apiKeyPlaceholder: 'e.g. sk-... or sk-ant-...',
    saveApi: 'Save API',
    clearApi: 'Clear API',
    personName: 'Dr. Dirk Koetting',
    personRole: 'Dr. DirKInstitute · AI Consulting & Governance',
    personText: 'I help leaders make AI decisions legally safer and operationally robust.',
    bottomTitle: 'Responsibility is not delegable. Steering is.',
    bottomSub: 'Policy, approval process, tool access, logging, incident path.',
    converterTitle: 'JSON Converter',
    backSplash: 'Back to Splash',
    dropTitle: 'Select files',
    dropHint: 'Only .txt, .md, .mds',
    textInputTitle: 'Paste text',
    textInputLabel: 'Prompt text',
    textInputPlaceholder: 'Paste your prompt here...',
    addPrompt: 'Add text',
    saveJson: 'Save (JSON)',
    singleJson: 'Single JSON files',
    clearList: 'Clear',
    loadedTitle: 'Loaded prompts',
    previewTitle: 'JSON Preview',
    providerLine: 'Provider',
    providerNoneShort: 'none',
    apiAvailable: 'API key available',
    wordsUnit: 'words',
    emptyList: 'No files loaded yet.',
    msgChooseProvider: 'Please choose a provider first.',
    msgEnterApi: 'Please enter an API key.',
    msgApiSaved: 'API key saved ({mask}).',
    msgApiDeleted: 'API settings cleared.',
    msgNoApi: 'No API key saved yet.',
    msgApiPresent: 'API key available ({mask}).',
    msgUnsupported: 'Only .txt, .md or .mds are allowed.',
    msgImported: '{count} file(s) imported.',
    msgTextMissing: 'Please paste text first.',
    msgTextAdded: 'Text prompt added.',
    msgCombinedSaved: 'Combined JSON file downloaded.',
    msgSingleStarted: '{count} single JSON files started.',
    msgCleared: 'List cleared.',
    promptPrefix: 'Text Prompt',
  },
}

const ids = {
  splash: 'splash',
  converter: 'converter',
  startApp: 'startApp',
  backSplash: 'backSplash',
  langDe: 'langDe',
  langEn: 'langEn',
  langDeConv: 'langDeConv',
  langEnConv: 'langEnConv',
  provider: 'provider',
  providerNoneOption: 'providerNoneOption',
  apiKey: 'apiKey',
  saveApi: 'saveApi',
  clearApi: 'clearApi',
  apiStatus: 'apiStatus',
  activeProvider: 'activeProvider',
  autoSwitchNote: 'autoSwitchNote',
  files: 'files',
  promptText: 'promptText',
  addPrompt: 'addPrompt',
  msg: 'msg',
  list: 'list',
  preview: 'preview',
  downloadCombined: 'downloadCombined',
  downloadSingle: 'downloadSingle',
  clear: 'clear',
  kicker: 'kicker',
  heroTitle: 'heroTitle',
  lead: 'lead',
  microTrust: 'microTrust',
  apiPanelTitle: 'apiPanelTitle',
  apiHint: 'apiHint',
  providerLabel: 'providerLabel',
  apiKeyLabel: 'apiKeyLabel',
  textInputTitle: 'textInputTitle',
  textInputLabel: 'textInputLabel',
  personName: 'personName',
  personRole: 'personRole',
  personText: 'personText',
  bottomTitle: 'bottomTitle',
  bottomSub: 'bottomSub',
  converterTitle: 'converterTitle',
  dropTitle: 'dropTitle',
  dropHint: 'dropHint',
  loadedTitle: 'loadedTitle',
  previewTitle: 'previewTitle',
}

function el(id) {
  return document.getElementById(id)
}

const ui = Object.fromEntries(Object.entries(ids).map(([k, v]) => [k, el(v)]))

function tr() {
  return T[state.lang] || T.de
}

function fmt(template, vars = {}) {
  return template.replace(/\{(\w+)\}/g, (_, key) => (vars[key] ?? `{${key}}`))
}

function readSettings() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return { provider: '', apiKey: '', lang: 'de' }
    const parsed = JSON.parse(raw)
    return {
      provider: typeof parsed.provider === 'string' ? parsed.provider : '',
      apiKey: typeof parsed.apiKey === 'string' ? parsed.apiKey : '',
      lang: parsed.lang === 'en' ? 'en' : 'de',
    }
  } catch {
    return { provider: '', apiKey: '', lang: 'de' }
  }
}

function writeSettings(patch) {
  const prev = readSettings()
  const next = {
    provider: typeof patch.provider === 'string' ? patch.provider : prev.provider,
    apiKey: typeof patch.apiKey === 'string' ? patch.apiKey : prev.apiKey,
    lang: patch.lang === 'en' ? 'en' : patch.lang === 'de' ? 'de' : prev.lang,
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
}

function maskKey(key) {
  if (!key) return '***'
  if (key.length <= 8) return '***'
  return `${key.slice(0, 4)}...${key.slice(-4)}`
}

function providerName(provider) {
  if (provider === 'openai') return 'OpenAI'
  if (provider === 'anthropic') return 'Anthropic'
  return tr().providerNoneShort
}

function setLangButtons() {
  const isDe = state.lang === 'de'
  ui.langDe?.classList.toggle('active', isDe)
  ui.langEn?.classList.toggle('active', !isDe)
  ui.langDeConv?.classList.toggle('active', isDe)
  ui.langEnConv?.classList.toggle('active', !isDe)
}

function setText(node, value) {
  if (node) node.textContent = value
}

function setHtml(node, value) {
  if (node) node.innerHTML = value
}

function updateAutoSwitchNote() {
  if (!ui.autoSwitchNote) return
  if (state.autoSwitchRunning) {
    ui.autoSwitchNote.textContent = fmt(tr().autoSwitchNote, { seconds: state.autoSwitchRemaining })
    return
  }
  if (state.autoSwitchPaused) {
    ui.autoSwitchNote.textContent = tr().autoSwitchPaused
    return
  }
  ui.autoSwitchNote.textContent = ''
}

function clearAutoSwitchTimers() {
  if (autoSwitchTimer) {
    clearTimeout(autoSwitchTimer)
    autoSwitchTimer = null
  }
  if (autoSwitchInterval) {
    clearInterval(autoSwitchInterval)
    autoSwitchInterval = null
  }
}

function startAutoSwitch() {
  clearAutoSwitchTimers()
  state.autoSwitchPaused = false
  state.autoSwitchRunning = true
  state.autoSwitchRemaining = AUTO_SWITCH_SECONDS
  updateAutoSwitchNote()

  autoSwitchInterval = setInterval(() => {
    state.autoSwitchRemaining = Math.max(0, state.autoSwitchRemaining - 1)
    updateAutoSwitchNote()
  }, 1000)

  autoSwitchTimer = setTimeout(() => {
    goToConverter()
  }, AUTO_SWITCH_SECONDS * 1000)
}

function pauseAutoSwitch() {
  if (!state.autoSwitchRunning) return
  clearAutoSwitchTimers()
  state.autoSwitchRunning = false
  state.autoSwitchPaused = true
  updateAutoSwitchNote()
}

function stopAutoSwitch(clearNote = true) {
  clearAutoSwitchTimers()
  state.autoSwitchRunning = false
  if (clearNote) state.autoSwitchPaused = false
  updateAutoSwitchNote()
}

function payload() {
  const s = readSettings()
  return {
    app: 'txt-md-json-converter',
    version: '1.3.0',
    createdAt: new Date().toISOString(),
    integration: {
      provider: s.provider || null,
      hasApiKey: Boolean(s.apiKey),
      language: state.lang,
    },
    prompts: state.prompts,
  }
}

function setMessageKey(key, vars = {}) {
  state.lastMessageKey = key
  state.lastMessageVars = vars
  if (!ui.msg) return
  const text = tr()[key] ? fmt(tr()[key], vars) : ''
  ui.msg.textContent = text
}

function refreshMessage() {
  if (!state.lastMessageKey) return
  setMessageKey(state.lastMessageKey, state.lastMessageVars)
}

function updateProviderLine() {
  if (!ui.activeProvider) return
  const settings = readSettings()
  const currentProvider = ui.provider ? ui.provider.value : settings.provider
  const hasMatchingKey = currentProvider && settings.provider === currentProvider && !!settings.apiKey
  ui.activeProvider.textContent = `${tr().providerLine}: ${providerName(currentProvider)}${hasMatchingKey ? ` (${tr().apiAvailable})` : ''}`
}

function applyLanguage() {
  const t = tr()
  setText(ui.kicker, t.kicker)
  setHtml(ui.heroTitle, t.heroTitle)
  setText(ui.lead, t.lead)
  setText(ui.startApp, t.startApp)
  setText(ui.microTrust, t.microTrust)
  setText(ui.apiPanelTitle, t.apiPanelTitle)
  setText(ui.apiHint, t.apiHint)
  setText(ui.providerLabel, t.providerLabel)
  setText(ui.providerNoneOption, t.providerNone)
  setText(ui.apiKeyLabel, t.apiKeyLabel)
  if (ui.apiKey) ui.apiKey.placeholder = t.apiKeyPlaceholder
  setText(ui.saveApi, t.saveApi)
  setText(ui.clearApi, t.clearApi)
  setText(ui.textInputTitle, t.textInputTitle)
  setText(ui.textInputLabel, t.textInputLabel)
  if (ui.promptText) ui.promptText.placeholder = t.textInputPlaceholder
  setText(ui.addPrompt, t.addPrompt)
  setText(ui.personName, t.personName)
  setText(ui.personRole, t.personRole)
  setText(ui.personText, t.personText)
  setText(ui.bottomTitle, t.bottomTitle)
  setText(ui.bottomSub, t.bottomSub)
  setText(ui.converterTitle, t.converterTitle)
  setText(ui.backSplash, t.backSplash)
  setText(ui.dropTitle, t.dropTitle)
  setText(ui.dropHint, t.dropHint)
  setText(ui.downloadCombined, t.saveJson)
  setText(ui.downloadSingle, t.singleJson)
  setText(ui.clear, t.clearList)
  setText(ui.loadedTitle, t.loadedTitle)
  setText(ui.previewTitle, t.previewTitle)

  document.documentElement.lang = state.lang
  setLangButtons()
  updateProviderLine()
  updateAutoSwitchNote()
  refreshMessage()
}

function setLanguage(lang, persist = true) {
  state.lang = lang === 'en' ? 'en' : 'de'
  applyLanguage()
  render()
  if (persist) writeSettings({ lang: state.lang })
}

function supported(name) {
  const n = name.toLowerCase()
  return n.endsWith('.txt') || n.endsWith('.md') || n.endsWith('.mds')
}

function format(name) {
  return name.toLowerCase().endsWith('.txt') ? 'txt' : 'md'
}

function wordCount(text) {
  const trimmed = text.trim()
  return trimmed ? trimmed.split(/\s+/).length : 0
}

function slug(v) {
  const s = v.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
  return s || 'prompt'
}

function buildPromptEntry(content, title, formatValue, originalFilename = null) {
  const clean = content.replace(/\r\n/g, '\n').trim()
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    title,
    originalFilename,
    format: formatValue,
    content: clean,
    createdAt: new Date().toISOString(),
    stats: {
      characters: clean.length,
      words: wordCount(clean),
      lines: clean ? clean.split('\n').length : 0,
    },
  }
}

function triggerDownload(fileName, content) {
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

function renderList() {
  if (!ui.list) return
  if (!state.prompts.length) {
    ui.list.innerHTML = `<p class="empty">${tr().emptyList}</p>`
    return
  }

  ui.list.innerHTML = state.prompts.map((p) => {
    const safe = p.content.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]))
    return `
      <article class="item">
        <p class="meta"><strong>${p.title}</strong> · ${p.format.toUpperCase()} · ${p.stats.words} ${tr().wordsUnit}</p>
        <pre>${safe}</pre>
      </article>
    `
  }).join('')
}

function render() {
  const hasData = state.prompts.length > 0
  if (ui.downloadCombined) ui.downloadCombined.disabled = !hasData
  if (ui.downloadSingle) ui.downloadSingle.disabled = !hasData
  if (ui.clear) ui.clear.disabled = !hasData
  if (ui.preview) ui.preview.textContent = JSON.stringify(payload(), null, 2)
  renderList()
}

function goToConverter() {
  stopAutoSwitch(true)
  if (ui.splash && ui.converter) {
    ui.splash.classList.add('hidden')
    ui.converter.classList.remove('hidden')
    return
  }
  window.location.href = 'converter.html'
}

function goToSplash() {
  if (ui.splash && ui.converter) {
    ui.converter.classList.add('hidden')
    ui.splash.classList.remove('hidden')
    startAutoSwitch()
    return
  }
  window.location.href = 'index.html'
}

ui.startApp?.addEventListener('click', () => {
  goToConverter()
})

ui.backSplash?.addEventListener('click', goToSplash)

ui.langDe?.addEventListener('click', () => setLanguage('de'))
ui.langEn?.addEventListener('click', () => setLanguage('en'))
ui.langDeConv?.addEventListener('click', () => setLanguage('de'))
ui.langEnConv?.addEventListener('click', () => setLanguage('en'))

ui.provider?.addEventListener('change', () => {
  updateProviderLine()
  pauseAutoSwitch()
})
ui.apiKey?.addEventListener('focus', pauseAutoSwitch)
ui.apiKey?.addEventListener('input', pauseAutoSwitch)

ui.saveApi?.addEventListener('click', () => {
  const provider = ui.provider?.value || ''
  const key = ui.apiKey?.value.trim() || ''

  if (!provider) {
    if (ui.apiStatus) ui.apiStatus.textContent = tr().msgChooseProvider
    return
  }

  if (!key) {
    if (ui.apiStatus) ui.apiStatus.textContent = tr().msgEnterApi
    return
  }

  writeSettings({ provider, apiKey: key, lang: state.lang })
  if (ui.apiKey) ui.apiKey.value = ''
  if (ui.apiStatus) ui.apiStatus.textContent = fmt(tr().msgApiSaved, { mask: maskKey(key) })
  updateProviderLine()
  render()
})

ui.clearApi?.addEventListener('click', () => {
  writeSettings({ provider: '', apiKey: '', lang: state.lang })
  if (ui.provider) ui.provider.value = ''
  if (ui.apiKey) ui.apiKey.value = ''
  if (ui.apiStatus) ui.apiStatus.textContent = tr().msgApiDeleted
  updateProviderLine()
  render()
})

ui.files?.addEventListener('change', async (event) => {
  const files = Array.from(event.target.files || [])
  const accepted = files.filter((file) => supported(file.name))

  if (!accepted.length) {
    setMessageKey('msgUnsupported')
    return
  }

  const loaded = await Promise.all(accepted.map(async (file) => {
    const content = await file.text()
    return buildPromptEntry(
      content,
      file.name.replace(/\.(txt|md|mds)$/i, ''),
      format(file.name),
      file.name,
    )
  }))

  state.prompts = [...loaded, ...state.prompts]
  setMessageKey('msgImported', { count: accepted.length })
  event.target.value = ''
  render()
})

ui.addPrompt?.addEventListener('click', () => {
  const text = ui.promptText?.value.trim() || ''
  if (!text) {
    setMessageKey('msgTextMissing')
    return
  }

  const title = `${tr().promptPrefix} ${state.prompts.length + 1}`
  const entry = buildPromptEntry(text, title, 'txt', null)
  state.prompts = [entry, ...state.prompts]

  if (ui.promptText) ui.promptText.value = ''
  setMessageKey('msgTextAdded')
  render()
})

ui.promptText?.addEventListener('keydown', (event) => {
  if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
    event.preventDefault()
    ui.addPrompt?.click()
  }
})

ui.downloadCombined?.addEventListener('click', () => {
  triggerDownload(`prompts-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify(payload(), null, 2))
  setMessageKey('msgCombinedSaved')
})

ui.downloadSingle?.addEventListener('click', () => {
  state.prompts.forEach((entry, idx) => {
    setTimeout(() => {
      triggerDownload(`${slug(entry.title)}.json`, JSON.stringify(entry, null, 2))
    }, idx * 100)
  })
  setMessageKey('msgSingleStarted', { count: state.prompts.length })
})

ui.clear?.addEventListener('click', () => {
  state.prompts = []
  setMessageKey('msgCleared')
  render()
})

(function init() {
  const s = readSettings()
  state.lang = s.lang || 'de'

  if (ui.provider) ui.provider.value = s.provider || ''
  if (ui.apiStatus) {
    ui.apiStatus.textContent = s.apiKey
      ? fmt(tr().msgApiPresent, { mask: maskKey(s.apiKey) })
      : tr().msgNoApi
  }

  setLanguage(state.lang, false)
  render()
  if (ui.splash && !ui.converter) {
    startAutoSwitch()
  }
})()



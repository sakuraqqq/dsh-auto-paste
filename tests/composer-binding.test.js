import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import vm from 'node:vm'

const SRC = readFileSync(new URL('../src/client.js', import.meta.url), 'utf8')
const CONFIG = {
  minChars: 500,
  maxBytes: 1048576,
  minCharsSource: 'deployment',
  deploymentMinChars: 500,
  canConfigure: true,
}

/** Minimal DOM node used only to carry the parent chain a real Lexical composer has. */
function node(tag) {
  const attrs = new Map()
  return {
    tagName: tag.toUpperCase(),
    nodeType: 1,
    parentElement: null,
    children: [],
    style: {},
    isContentEditable: false,
    getAttribute(name) {
      return attrs.has(name) ? attrs.get(name) : null
    },
    hasAttribute(name) {
      return attrs.has(name)
    },
    setAttribute(name, value) {
      attrs.set(name, String(value))
    },
    appendChild(child) {
      if (child && typeof child === 'object') child.parentElement = this
      this.children.push(child)
      return child
    },
  }
}

/**
 * A tiny hook runtime: enough to mount SidebarHint instances in order, attach
 * their returned host nodes under a composer card, then run their effects.
 * No production code is replaced: the real client bundle executes in the VM.
 */
function createReactHarness() {
  let current = null
  const Fragment = Symbol('Fragment')
  const createElement = (type, props, ...children) => {
    const flat = children
      .flat(Infinity)
      .filter((child) => child !== null && child !== undefined && child !== false)
    if (type === Fragment) return { fragment: true, children: flat }
    if (typeof type === 'function') return type({ ...(props ?? {}), children: flat })
    const host = node(type)
    for (const [key, value] of Object.entries(props ?? {})) {
      if (key === 'ref') {
        if (typeof value === 'function') value(host)
        else if (value && typeof value === 'object') value.current = host
      } else if (key === 'children' || key === 'key') {
        continue
      } else if (key === 'hidden') {
        host.hidden = Boolean(value)
      } else if (key.startsWith('data-') || key === 'role') {
        host.setAttribute(key, value)
      }
    }
    for (const child of flat) host.appendChild(child)
    return host
  }
  const changed = (previous, next) =>
    previous === undefined ||
    next === undefined ||
    next.some((value, i) => !Object.is(value, previous[i]))
  const React = {
    Fragment,
    createElement,
    useRef(initial) {
      const i = current.index++
      if (!(i in current.hooks)) current.hooks[i] = { current: initial }
      return current.hooks[i]
    },
    useState(initial) {
      const i = current.index++
      if (!(i in current.hooks)) {
        current.hooks[i] = typeof initial === 'function' ? initial() : initial
      }
      return [current.hooks[i], () => {}]
    },
    useEffect(fn, deps) {
      const i = current.index++
      const previous = current.hooks[i]
      if (previous === undefined || changed(previous.deps, deps)) {
        current.pending.push({ i, fn, deps, cleanup: previous?.cleanup })
      }
    },
    useCallback(fn) {
      return fn
    },
    useSyncExternalStore(_subscribe, get) {
      return get()
    },
  }
  function render(instance, props) {
    const previous = current
    current = instance
    instance.index = 0
    try {
      return instance.component(props)
    } finally {
      current = previous
    }
  }
  function mount(component, props) {
    const instance = { component, hooks: [], pending: [], index: 0 }
    return { instance, output: render(instance, props) }
  }
  function rerender(instance, props) {
    return render(instance, props)
  }
  function flush(instance) {
    for (const effect of instance.pending.splice(0)) {
      if (typeof effect.cleanup === 'function') effect.cleanup()
      const cleanup = effect.fn()
      instance.hooks[effect.i] = { deps: effect.deps, cleanup }
    }
  }
  function unmount(instance) {
    for (const hook of instance.hooks) {
      if (hook && typeof hook.cleanup === 'function') hook.cleanup()
    }
    instance.pending.length = 0
  }
  return { React, mount, rerender, flush, unmount }
}

function mountClient({ rpc, listSnapshot }) {
  const harness = createReactHarness()
  const snapshot = listSnapshot ?? { ids: [], byId: {}, phase: 'ready', projectionsBySession: {} }
  let definition = null
  const listeners = new Map()
  const registrations = []
  const documentStub = {
    addEventListener(type, fn) {
      listeners.set(type, fn)
    },
    removeEventListener(type, fn) {
      if (listeners.get(type) === fn) listeners.delete(type)
    },
    createElement(tag) {
      return node(tag)
    },
    createTextNode(text) {
      return { nodeType: 3, text, parentElement: null }
    },
    execCommand: () => false,
    querySelector: () => null,
    head: { appendChild() {} },
  }
  const sandbox = {
    console: { log() {}, warn() {}, error() {}, info() {} },
    setTimeout: (fn, ms) => (ms <= 50 ? setTimeout(fn, ms) : 0),
    clearTimeout,
    setInterval: () => 0,
    clearInterval,
    AbortController,
    DOMException,
    Promise,
    Error,
    TypeError,
    String,
    Number,
    Boolean,
    JSON,
    Math,
    Date,
    document: documentStub,
    window: {
      __ModuleLoader__: {
        load(entry) {
          definition = entry
        },
      },
      getSelection: () => null,
      addEventListener() {},
      removeEventListener() {},
      localStorage: { getItem: () => null, setItem() {} },
    },
    InputEvent: class {},
    Event: class {},
    requestAnimationFrame: (fn) => setTimeout(fn, 0),
  }
  sandbox.globalThis = sandbox
  vm.createContext(sandbox)
  vm.runInContext(SRC, sandbox, { filename: 'client.js' })
  assert.ok(definition, 'bundle must register with __ModuleLoader__')

  const components = new Map()
  const inputs = new Map()
  const controllers = new Map()
  const slots = {
    inject(_name, callback) {
      return callback()
    },
    register(meta, component) {
      registrations.push(meta)
      components.set(meta.id, component)
      return () => {}
    },
  }
  const ctx = {
    sessions: {
      // DSH 0.3.0-rc.2 SessionListState by default: no legacy current field.
      list: { getSnapshot: () => snapshot },
      scope: (sessionId) => ({ sessionId }),
    },
    connection: { rpc: { call: rpc } },
    get(name) {
      if (name === 'slots') return slots
      if (name === 'conversation') return { input: { for: (scope) => inputs.get(scope.sessionId) } }
      if (name === 'inputTriggers')
        return { sessionOf: (scope) => controllers.get(scope.sessionId) }
      return undefined
    },
    inject() {},
    effect(fn) {
      fn()
    },
    provide(name, api) {
      this.provided[name] = api
    },
    provided: {},
  }
  definition
    .factory((id) => {
      if (id === 'react') return harness.React
      throw new Error('unexpected require: ' + id)
    })
    .apply(ctx)
  return {
    harness,
    ctx,
    api: ctx.provided.autoPaste,
    listeners,
    components,
    registrations,
    inputs,
    controllers,
  }
}

function makeComposer(sessionId, label) {
  const card = node('div')
  card.setAttribute('data-composer-card', '')
  const overlay = node('div')
  overlay.setAttribute('data-composer-overlay', '')
  card.appendChild(overlay)
  const target = node('div')
  target.isContentEditable = true
  target.setAttribute('data-phase', 'active')
  card.appendChild(target)
  target.focus = () => {}
  target.value = ''
  target.selectionStart = 0
  target.selectionEnd = 0
  target.setRangeText = (text, start, end, mode) => {
    target.value = target.value.slice(0, start) + text + target.value.slice(end)
    if (mode === 'end') target.selectionStart = target.selectionEnd = start + text.length
  }
  const insertions = []
  const composer = {
    insertText() {},
    insertReference(chip, span) {
      insertions.push({ chip, span })
      return true
    },
  }
  return { sessionId, label, card, overlay, target, insertions, composer }
}

function bindComposer(client, composer, sessionId) {
  const SidebarHint = [...client.components.entries()].find(([id]) => id.endsWith(':hint'))?.[1]
  assert.ok(SidebarHint, 'plugin must register its composer overlay component')
  let draftRev = 0
  const actions = {
    captureInsertion: () => ({ draftRev, token: composer.label }),
    markInserted: () => {
      draftRev += 1
    },
  }
  // chip insertion calls captureInsertion after insertText; keep the revision moving there.
  composer.actions = actions
  composer.composer.insertText = () => {
    draftRev += 1
  }
  client.inputs.set(sessionId, composer.composer)
  client.controllers.set(sessionId, { serializeReference: async () => ' @"pastes/test.txt"' })
  const mounted = client.harness.mount(SidebarHint, { sessionId, inputActions: actions })
  if (mounted.output && mounted.output.fragment) {
    for (const child of mounted.output.children) composer.overlay.appendChild(child)
  } else if (mounted.output) {
    composer.overlay.appendChild(mounted.output)
  }
  client.harness.flush(mounted.instance)
  return mounted
}

function pasteEvent(target, text) {
  return {
    target,
    clipboardData: { getData: () => text },
    preventDefault() {
      this.defaultPrevented = true
    },
    stopImmediatePropagation() {},
  }
}

async function waitFor(predicate, timeoutMs = 500) {
  const deadline = Date.now() + timeoutMs
  while (!predicate() && Date.now() < deadline)
    await new Promise((resolve) => setTimeout(resolve, 5))
}

function recordingRpc(calls, text) {
  return async (_route, endpoint, payload) => {
    calls.push({ endpoint, args: payload.args })
    if (endpoint === 'pasteStore/getConfig') return { ok: true, value: CONFIG }
    if (endpoint === 'pasteStore/savePaste') {
      return {
        ok: true,
        value: { path: 'pastes/test.txt', chars: text.length, bytes: Buffer.byteLength(text) },
      }
    }
    return { ok: true, value: {} }
  }
}

test('paste in the main composer is saved against its own session even after a subagent composer mounted later', async () => {
  const text = 'x'.repeat(600)
  const calls = []
  const client = mountClient({ rpc: recordingRpc(calls, text) })
  const main = makeComposer('session-main', 'main')
  const subagent = makeComposer('subagent-agent-a', 'agent-a')
  // Main composer exists first; a later subagent chat (right sidebar) mounts after it.
  bindComposer(client, main, 'session-main')
  bindComposer(client, subagent, 'subagent-agent-a')

  const event = pasteEvent(main.target, text)
  client.listeners.get('paste')(event)
  assert.equal(event.defaultPrevented, true, 'large paste in a bound composer is still intercepted')
  await waitFor(() => calls.some((call) => call.endpoint === 'pasteStore/savePaste'))
  const save = calls.find((call) => call.endpoint === 'pasteStore/savePaste')
  assert.equal(
    save?.args.sessionId,
    'session-main',
    'the RPC must carry the session of the composer that received the paste',
  )
  assert.equal(save?.args.text, text)
})

test('the saved reference chip lands in the very composer instance that received the paste', async () => {
  const text = 'y'.repeat(600)
  const calls = []
  const client = mountClient({ rpc: recordingRpc(calls, text) })
  const main = makeComposer('session-main', 'main')
  const subagent = makeComposer('subagent-agent-a', 'agent-a')
  bindComposer(client, main, 'session-main')
  bindComposer(client, subagent, 'subagent-agent-a')

  client.listeners.get('paste')(pasteEvent(main.target, text))
  await waitFor(() => main.insertions.length === 1)
  assert.equal(main.insertions.length, 1, 'the main composer receives the atomic chip')
  assert.equal(main.insertions[0].chip.ref, '@"pastes/test.txt"')
  assert.equal(
    main.insertions[0].span.token,
    'main',
    'the inserted chip used the main composer own insertion actions',
  )
  assert.equal(subagent.insertions.length, 0, 'the subagent composer is never touched')
})

test('a paste in an unbound editable is left to the browser, not attributed to a previously mounted composer', async () => {
  const text = 'z'.repeat(600)
  const calls = []
  const client = mountClient({ rpc: recordingRpc(calls, text) })
  const main = makeComposer('session-main', 'main')
  const orphan = makeComposer('session-other', 'other')
  bindComposer(client, main, 'session-main')

  const event = pasteEvent(orphan.target, text)
  client.listeners.get('paste')(event)
  await new Promise((resolve) => setTimeout(resolve, 30))
  assert.notEqual(
    event.defaultPrevented,
    true,
    'no bound composer instance owns this editable, so the plugin must not intercept',
  )
  assert.equal(
    calls.some((call) => call.endpoint === 'pasteStore/savePaste'),
    false,
    'nothing is saved against a guessed session',
  )
})

function mainViewSnapshot(mainId, otherId) {
  return {
    ids: [mainId, otherId],
    byId: {
      [mainId]: { id: mainId, retainedBy: { mainView: 1 } },
      [otherId]: { id: otherId, retainedBy: { mainView: 0 } },
    },
    phase: 'ready',
    projectionsBySession: {},
  }
}

test('autoPaste API reads the main-view session from 0.3 retention, not the most recently mounted composer', () => {
  const calls = []
  const client = mountClient({
    rpc: recordingRpc(calls, 'unused'),
    listSnapshot: mainViewSnapshot('session-main', 'subagent-agent-a'),
  })
  bindComposer(client, makeComposer('session-main', 'main'), 'session-main')
  const subagent = makeComposer('subagent-agent-a', 'agent-a')
  bindComposer(client, subagent, 'subagent-agent-a')
  assert.equal(
    client.api.sessionId,
    'session-main',
    'the last-mounted subagent must not steal the API identity',
  )
})

test('saveText saves and chips the main-view composer instance, not the most recently mounted one', async () => {
  const calls = []
  const client = mountClient({
    rpc: recordingRpc(calls, 'hello'),
    listSnapshot: mainViewSnapshot('session-main', 'subagent-agent-a'),
  })
  const main = makeComposer('session-main', 'main')
  const subagent = makeComposer('subagent-agent-a', 'agent-a')
  bindComposer(client, main, 'session-main')
  bindComposer(client, subagent, 'subagent-agent-a')

  const result = await client.api.saveText('hello')
  assert.equal(result.inserted, true)
  assert.equal(result.via, 'chip')
  const save = calls.find((call) => call.endpoint === 'pasteStore/savePaste')
  assert.equal(save?.args.sessionId, 'session-main')
  assert.equal(main.insertions.length, 1)
  assert.equal(main.insertions[0].span.token, 'main')
  assert.equal(subagent.insertions.length, 0)
})

test('an in-flight paste cannot insert its chip after the same component instance switches session', async () => {
  const text = 'w'.repeat(600)
  const calls = []
  let releaseSave
  const rpc = async (_route, endpoint, payload) => {
    calls.push({ endpoint, args: payload.args })
    if (endpoint === 'pasteStore/getConfig') return { ok: true, value: CONFIG }
    if (endpoint === 'pasteStore/savePaste') {
      await new Promise((resolve) => {
        releaseSave = resolve
      })
      return {
        ok: true,
        value: { path: 'pastes/test.txt', chars: text.length, bytes: text.length },
      }
    }
    return { ok: true, value: {} }
  }
  const client = mountClient({ rpc })
  const main = makeComposer('session-main', 'main')
  const other = makeComposer('session-other', 'other')
  client.inputs.set('session-other', other.composer)
  client.controllers.set('session-other', { serializeReference: async () => ' @"pastes/test.txt"' })
  const mounted = bindComposer(client, main, 'session-main')
  const otherActions = { captureInsertion: () => ({ draftRev: 0, token: 'other' }) }

  client.listeners.get('paste')(pasteEvent(main.target, text))
  await waitFor(() => typeof releaseSave === 'function')
  // The session-bound SidebarHint instance is reused with new props while the RPC is pending.
  client.harness.rerender(mounted.instance, {
    sessionId: 'session-other',
    inputActions: otherActions,
  })
  client.harness.flush(mounted.instance)
  releaseSave()
  await waitFor(() => main.target.value.includes('pastes/test.txt'))

  assert.equal(
    main.insertions.length,
    0,
    'the old paste lease must not insert a chip after the instance changed session',
  )
  assert.equal(
    main.target.value,
    ' @"pastes/test.txt" (' + text.length + ' 字符)',
    'the still-valid text fallback uses the original target and saved character count',
  )
})

test('unmounting a composer removes its binding so no later paste is attributed to it', async () => {
  const text = 'q'.repeat(600)
  const calls = []
  const client = mountClient({ rpc: recordingRpc(calls, text) })
  const main = makeComposer('session-main', 'main')
  const mounted = bindComposer(client, main, 'session-main')
  client.harness.unmount(mounted.instance)

  const event = pasteEvent(main.target, text)
  client.listeners.get('paste')(event)
  await new Promise((resolve) => setTimeout(resolve, 30))
  assert.notEqual(event.defaultPrevented, true)
  assert.equal(
    calls.some((call) => call.endpoint === 'pasteStore/savePaste'),
    false,
  )
})

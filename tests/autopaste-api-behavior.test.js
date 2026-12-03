import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import vm from 'node:vm'

const SRC = readFileSync(new URL('../src/client.js', import.meta.url), 'utf8')

const REACT_STUB = {
  createElement: () => null,
  useState: (value) => [value, () => {}],
  useEffect: () => {},
  useCallback: (fn) => fn,
  useRef: (value) => ({ current: value }),
  useSyncExternalStore: () => null,
  Fragment: Symbol('fragment'),
}

/**
 * Load the client bundle the way dsh does — through __ModuleLoader__ — and hand
 * back its factory result. No React rendering happens here; the tests exercise
 * the service surface, not the UI.
 */
function loadClient() {
  let definition = null
  const listeners = new Map()
  const documentStub = {
    addEventListener(type, fn) {
      listeners.set(type, fn)
    },
    removeEventListener(type, fn) {
      if (listeners.get(type) === fn) listeners.delete(type)
    },
    createElement: () => ({ style: {}, textContent: '', remove() {}, appendChild() {} }),
    head: { appendChild() {} },
    createTextNode: () => ({}),
    execCommand: () => false,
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
    },
    localStorage: { getItem: () => null, setItem() {} },
    InputEvent: class {},
    requestAnimationFrame: (fn) => setTimeout(fn, 0),
  }
  sandbox.globalThis = sandbox
  vm.createContext(sandbox)
  vm.runInContext(SRC, sandbox, { filename: 'client.js' })
  assert.ok(definition, 'the bundle must register through __ModuleLoader__')
  const require = (id) => {
    if (id === 'react') return REACT_STUB
    throw new Error('unexpected require: ' + id)
  }
  return { module: definition.factory(require), listeners }
}

function mount({ sessionId = 's1', rpc }) {
  const { module, listeners } = loadClient()
  const provided = {}
  const ctx = {
    sessions: {
      list: { getSnapshot: () => ({ current: sessionId }) },
      scope: () => undefined,
    },
    connection: { rpc: { call: rpc } },
    get: () => undefined,
    inject(_names, callback) {
      callback({ get: () => undefined })
    },
    effect(fn) {
      fn()
    },
    provide(name, api) {
      provided[name] = api
    },
  }
  module.apply(ctx)
  return { api: provided.autoPaste, listeners }
}

const CONFIG = {
  minChars: 500,
  maxBytes: 1048576,
  minCharsSource: 'deployment',
  deploymentMinChars: 500,
  canConfigure: true,
}

function makeTarget() {
  return {
    nodeType: 1,
    tagName: 'TEXTAREA',
    isContentEditable: false,
    hasAttribute: (name) => name === 'data-phase',
    closest: () => null,
    value: '',
    selectionStart: 0,
    selectionEnd: 0,
    setSelectionRange() {},
    focus() {},
    dispatchEvent() {},
  }
}

test('saveText rejects when the pinned session is no longer current', async () => {
  const calls = []
  const { api } = mount({
    sessionId: 'B',
    rpc: async (_route, endpoint) => {
      calls.push(endpoint)
      return endpoint === 'pasteStore/getConfig'
        ? { ok: true, value: CONFIG }
        : { ok: true, value: {} }
    },
  })
  await assert.rejects(() => api.saveText('x', { sessionId: 'A' }), /session changed/)
  assert.equal(
    calls.filter((endpoint) => endpoint === 'pasteStore/savePaste').length,
    0,
    'a pinned mismatch must not reach the host',
  )
})

test('an explicitly empty pinned session is rejected, not replaced by the current one', async () => {
  const calls = []
  const { api } = mount({
    sessionId: 's1',
    rpc: async (_route, endpoint) => {
      calls.push(endpoint)
      return endpoint === 'pasteStore/getConfig'
        ? { ok: true, value: CONFIG }
        : { ok: true, value: {} }
    },
  })
  await assert.rejects(() => api.saveText('x', { sessionId: null }), /non-empty string/)
  await assert.rejects(() => api.saveText('x', { sessionId: undefined }), /non-empty string/)
  assert.equal(calls.filter((endpoint) => endpoint === 'pasteStore/savePaste').length, 0)
})

test('an application rejection does not take the paste path down', async () => {
  const calls = []
  const rpc = async (_route, endpoint) => {
    calls.push(endpoint)
    if (endpoint === 'pasteStore/getConfig') return { ok: true, value: CONFIG }
    if (endpoint === 'pasteStore/savePaste') {
      return {
        ok: false,
        error: {
          code: 'gateway/internal',
          message: 'this session is not registered to any workspace',
        },
      }
    }
    return { ok: true, value: {} }
  }
  const { api, listeners } = mount({ sessionId: 's1', rpc })
  await assert.rejects(() => api.saveText('hello', { sessionId: 's1' }), /not registered/)

  const before = calls.filter((endpoint) => endpoint === 'pasteStore/savePaste').length
  const event = {
    target: makeTarget(),
    clipboardData: { getData: () => 'x'.repeat(600) },
    preventDefault() {
      this.defaultPrevented = true
    },
    stopImmediatePropagation() {},
  }
  listeners.get('paste')(event)
  await new Promise((resolve) => setTimeout(resolve, 30))

  const after = calls.filter((endpoint) => endpoint === 'pasteStore/savePaste').length
  assert.equal(after, before + 1, 'the next large paste must still be intercepted')
  assert.equal(event.defaultPrevented, true, 'the paste must still be taken over by the plugin')
})

test('structure — saveText pins sessionId and the chip honours the draft baseline', () => {
  assert.match(SRC, /'sessionId' in/, "the pin check must use 'sessionId' in options")
  assert.match(SRC, /get sessionId\(\)/, 'the service must expose the current session id')
  assert.match(SRC, /draftRev !== baselineRev/, 'the chip must compare the draft revision')

  const body = SRC.match(/function isHostUnavailable\(error\) \{([\s\S]*?)\n    \}/)
  assert.ok(body, 'isHostUnavailable must exist')
  assert.doesNotMatch(
    body[1],
    /not registered|unknown|not found|no such|no handler/i,
    'classification must not match application text',
  )
  assert.match(body[1], /AbortError/, 'only a timeout proves the host is gone')
})

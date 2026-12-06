import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { probeToolListing } from '../dist/index.js'

test('a tool registry that refuses get() is reported, not thrown', () => {
  const tools = {
    get() {
      const error = new Error('The selected tool registry is unavailable.')
      error.code = 'TOOL_REGISTRY_UNAVAILABLE'
      throw error
    },
  }
  assert.equal(probeToolListing(tools), 'unavailable(TOOL_REGISTRY_UNAVAILABLE)')
})

test('an answer from the registry is reported as listed / not listed', () => {
  assert.equal(probeToolListing({ get: () => ({ name: 'save_paste' }) }), 'true')
  assert.equal(probeToolListing({ get: () => undefined }), 'false')
})

test('structure — apply never calls ctx.tools.get() outside the guarded probe', () => {
  const src = readFileSync(new URL('../src/index.ts', import.meta.url), 'utf8')
  assert.doesNotMatch(
    src,
    /ctx\.tools\.get\(/,
    'the unguarded root-scope probe is what aborted apply()',
  )
  assert.match(src, /probeToolListing\(ctx\.tools\)/, 'the ready line must use the guarded probe')
})

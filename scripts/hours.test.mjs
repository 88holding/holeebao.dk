// Run: node scripts/hours.test.mjs  (Node 22.18+ strips the TS types itself)
import assert from 'node:assert/strict'
import { getStatus } from '../src/data/hours.ts'

const at = (iso) => getStatus(new Date(iso))
assert.equal(at('2026-12-20T22:00:00+01:00').detail, 'Opens tomorrow at 17:00') // Sunday night, extra Monday next
assert.equal(at('2026-12-21T18:00:00+01:00').state, 'open') // extra Monday
assert.equal(at('2026-12-21T21:30:00+01:00').detail, 'Closed for Christmas. Reopening date to follow')
assert.equal(at('2027-01-10T18:00:00+01:00').state, 'closed')
assert.equal(at('2026-12-17T18:00:00+01:00').state, 'open') // normal Thursday before the break
console.log('holeebao hours ok')

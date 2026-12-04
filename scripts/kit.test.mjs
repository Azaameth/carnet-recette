import assert from 'node:assert/strict'
import { test } from 'node:test'
import { kit, verificationsExigees } from './kit.mjs'

const V = {
  verify: { commandes: ['x'] },
  emulateurs: { commandes: ['y'], si: '^(firebase/|src/core/)' },
}

test('vérifications exigées : sans condition toujours, conditionnelles selon les fichiers', () => {
  assert.deepEqual(verificationsExigees(V, ['src/ui/a.ts']), ['verify'])
  assert.deepEqual(verificationsExigees(V, ['src/core/b.ts']), ['verify', 'emulateurs'])
})

test('kit.json lisible et complet', () => {
  const k = kit()
  assert.ok(k.repo.startsWith('Azaameth/'))
  assert.ok(k.signature.startsWith('> 🤖'))
  assert.ok(k.verifications.verify?.commandes?.length)
})

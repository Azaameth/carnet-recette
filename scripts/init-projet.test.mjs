import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import {
  FICHIERS_A_MARQUEURS,
  corpsIssue,
  fusionnerKit,
  lireCadrage,
  marqueursRestants,
  problemes,
  remplir,
  valeursMarqueurs,
} from './init-projet.mjs'
import { appliquer } from './plan.mjs'

const exemple = () => JSON.parse(readFileSync('docs/exemple-cadrage.json', 'utf8'))

test('cadrage lu en JSON brut ou dans un bloc ```json d’une issue', () => {
  const brut = readFileSync('docs/exemple-cadrage.json', 'utf8')
  assert.equal(lireCadrage(brut).nom, 'carnet-recettes')
  assert.equal(lireCadrage(`Intro\n\n\`\`\`json\n${brut}\n\`\`\`\n\nFin`).nom, 'carnet-recettes')
})

test('validation : exemple valide, erreurs explicites sinon', () => {
  assert.deepEqual(problemes(exemple()), [])
  const c = { ...exemple(), nom: 'Mon Projet', visibilite: 'interne' }
  c.sprint = { ...c.sprint, fin: '10/11/2026' }
  const p = problemes(c)
  assert.ok(p.some((x) => x.startsWith('nom')))
  assert.ok(p.some((x) => x.startsWith('visibilite')))
  assert.ok(p.some((x) => x.startsWith('sprint.fin')))
})

test('modèle rempli avec l’exemple : plus aucun marqueur, plan exploitable par plan.mjs', () => {
  const valeurs = valeursMarqueurs(exemple(), '2026-10-27')
  for (const f of FICHIERS_A_MARQUEURS) {
    const rempli = remplir(readFileSync(f, 'utf8'), valeurs)
    assert.deepEqual(marqueursRestants(rempli), [], f)
  }
  let plan = remplir(readFileSync('docs/plan-projet.md', 'utf8'), valeurs)
  assert.match(plan, /^\| S1 \| 2026-10-27 \| 2026-11-10 \| .* \| 1\.1, 1\.2 \| \|$/m)
  plan = appliquer(plan, ['cocher', '1.1'])
  plan = appliquer(plan, ['bilan', 'S1', 'Livré : 1.1'])
  plan = appliquer(plan, ['decision', 'D', 'R', 'A'])
  assert.match(plan, /^\| D4 \|/m)
})

test('les ${{ … }} des workflows GitHub ne sont pas des marqueurs', () => {
  assert.deepEqual(marqueursRestants('group: ci-${{ github.ref }} {{NOM_PROJET}}'), ['NOM_PROJET'])
  assert.equal(remplir('ci-${{ github.ref }}', {}), 'ci-${{ github.ref }}')
})

test('kit.json fusionné et issue de bloc signée', () => {
  const k = fusionnerKit({ repo: 'Azaameth/x', signature: 'S', verifications: {} }, exemple())
  assert.equal(k.repo, 'Azaameth/x')
  assert.ok(k.verifications.verify.commandes.includes('npm test'))
  const corps = corpsIssue(exemple().sprint.blocs[0], '> 🤖 sig')
  assert.ok(corps.startsWith('> 🤖 sig'))
  assert.match(corps, /- \[ \] `npm run build`/)
})

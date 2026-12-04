import assert from 'node:assert/strict'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { genererIndex, lireDossier, validerRecette } from './recettes.mjs'

const valide = () => ({
  id: 'test-recette',
  titre: 'Recette de test',
  section: 'rapide',
  portions: 2,
  ingredients: [
    { nom: 'Riz', quantite: 150, unite: 'g' },
    { nom: 'Bouillon', quantite: 300, unite: 'ml' },
  ],
  etapes: ['Cuire le riz dans le bouillon.'],
  nutrition: { kcal: 300, proteines: 8 },
  conservation: '2 jours au frigo',
  tags: { proteine: [], legume: [], feculent: ['riz'], conservation: ['frigo'] },
})

const erreurs = (modif) => {
  const r = valide()
  modif(r)
  return validerRecette(r, 'test-recette')
}

test('une recette complète est valide', () => {
  assert.deepEqual(validerRecette(valide(), 'test-recette'), [])
})

test('champ manquant ou inconnu', () => {
  assert.deepEqual(erreurs((r) => delete r.etapes), ['champ manquant : « etapes »'])
  assert.deepEqual(erreurs((r) => (r.duree = 10)), ['champ inconnu : « duree »'])
})

test('id différent du nom de fichier, ou pas en kebab-case', () => {
  assert.match(erreurs((r) => (r.id = 'autre'))[0], /« autre ».*« test-recette\.json »/)
  assert.match(validerRecette({ ...valide(), id: 'Test_Recette' }, 'Test_Recette')[0], /kebab-case/)
})

test('section inconnue', () => {
  assert.deepEqual(erreurs((r) => (r.section = 'dessert')), [
    'section inconnue : « dessert » (attendu : « rapide », « batch »)',
  ])
})

test('unité autre que g ou ml', () => {
  const e = erreurs((r) => r.ingredients.push({ nom: 'Sel', quantite: 1, unite: 'pincée' }))
  assert.deepEqual(e, ['ingrédient 3 (« Sel ») : unité « pincée » refusée (attendu : « g », « ml », voir D7)'])
})

test('quantité non positive, ingrédients vides', () => {
  assert.match(erreurs((r) => (r.ingredients[0].quantite = 0))[0], /ingrédient 1 \(« Riz »\) : « quantite »/)
  assert.match(erreurs((r) => (r.ingredients = []))[0], /« ingredients » doit être une liste non vide/)
})

test('tag inconnu, famille inconnue ou manquante, conservation vide', () => {
  assert.match(erreurs((r) => r.tags.legume.push('licorne'))[0], /tag legume inconnu : « licorne »/)
  assert.match(erreurs((r) => (r.tags.dessert = []))[0], /famille de tags inconnue : « dessert »/)
  assert.match(erreurs((r) => delete r.tags.feculent)[0], /« feculent » doit être une liste/)
  assert.match(erreurs((r) => (r.tags.conservation = []))[0], /au moins une valeur/)
})

test('nutrition et portions', () => {
  assert.match(erreurs((r) => (r.nutrition = { kcal: 300 }))[0], /« proteines »/)
  assert.match(erreurs((r) => (r.portions = 2.5))[0], /« portions » doit être un entier/)
})

test("l'index est trié par titre, accents ignorés", () => {
  const titres = genererIndex([{ titre: 'Wok' }, { titre: 'Écrasé' }, { titre: 'curry' }]).map((r) => r.titre)
  assert.deepEqual(titres, ['curry', 'Écrasé', 'Wok'])
})

test('lireDossier : erreurs préfixées par le fichier, index.json ignoré, JSON illisible signalé', () => {
  const d = mkdtempSync(join(tmpdir(), 'recettes-'))
  try {
    writeFileSync(join(d, 'test-recette.json'), JSON.stringify(valide()))
    writeFileSync(join(d, 'mauvais-id.json'), JSON.stringify(valide()))
    writeFileSync(join(d, 'casse.json'), '{ pas du json')
    writeFileSync(join(d, 'index.json'), '[]')
    const { recettes, erreurs } = lireDossier(d)
    assert.deepEqual(recettes.map((r) => r.id), ['test-recette'])
    assert.equal(erreurs.length, 2)
    assert.match(erreurs[0], /^casse\.json : JSON illisible/)
    assert.match(erreurs[1], /^mauvais-id\.json : « id »/)
  } finally {
    rmSync(d, { recursive: true, force: true })
  }
})

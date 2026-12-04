#!/usr/bin/env node
// Valide les recettes (recettes/*.json) et génère recettes/index.json (format : docs/format-recette.md).
//   node scripts/recettes.mjs              → valide puis écrit l'index ; code 1 si une recette est invalide
//   node scripts/recettes.mjs <dossier>    → idem sur un autre dossier
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { basename, join } from 'node:path'

export const FICHIER_INDEX = 'index.json'

/** Sections du carnet. */
export const SECTIONS = ['rapide', 'batch']

/** Unités autorisées (D7) : grammes, millilitres pour les liquides. */
export const UNITES = ['g', 'ml']

/** Vocabulaire fermé des tags. Pour ajouter une valeur : l'ajouter ici et dans docs/format-recette.md. */
export const TAGS = {
  proteine: [
    'poulet', 'dinde', 'boeuf', 'porc', 'canard', 'agneau', 'poisson', 'fruits-de-mer',
    'oeufs', 'laitier', 'legumineuses', 'tofu',
  ],
  legume: [
    'butternut', 'potiron', 'courgette', 'aubergine', 'epinards', 'brocoli', 'chou', 'chou-fleur',
    'carotte', 'poivron', 'tomate', 'champignons', 'haricots-verts', 'poireau', 'petits-pois',
    'salade', 'oignon',
  ],
  feculent: ['riz', 'pates', 'nouilles', 'pommes-de-terre', 'patate-douce', 'quinoa', 'semoule', 'boulgour', 'pain'],
  conservation: ['congelateur', 'frigo', 'frais'],
}

const CHAMPS = ['id', 'titre', 'section', 'portions', 'ingredients', 'etapes', 'nutrition', 'conservation', 'tags']
const KEBAB = /^[a-z0-9]+(-[a-z0-9]+)*$/

const estTexte = (v) => typeof v === 'string' && v.trim() !== ''
const estNombrePositif = (v) => typeof v === 'number' && Number.isFinite(v) && v > 0
const liste = (valeurs) => valeurs.map((v) => `« ${v} »`).join(', ')

/**
 * Erreurs d'une recette (tableau vide si elle est valide).
 * @param {unknown} r recette lue
 * @param {string} id nom du fichier sans `.json`
 */
export function validerRecette(r, id) {
  if (r === null || typeof r !== 'object' || Array.isArray(r)) return ['la recette doit être un objet JSON']
  const e = []

  for (const champ of CHAMPS) if (!(champ in r)) e.push(`champ manquant : « ${champ} »`)
  for (const champ of Object.keys(r)) if (!CHAMPS.includes(champ)) e.push(`champ inconnu : « ${champ} »`)

  if ('id' in r) {
    if (r.id !== id) e.push(`« id » vaut « ${r.id} » mais le fichier s'appelle « ${id}.json » : ils doivent être identiques`)
    else if (!KEBAB.test(id)) e.push(`« id » doit être en kebab-case (minuscules, chiffres, tirets) : « ${id} »`)
  }
  if ('titre' in r && !estTexte(r.titre)) e.push('« titre » doit être un texte non vide')
  if ('section' in r && !SECTIONS.includes(r.section))
    e.push(`section inconnue : « ${r.section} » (attendu : ${liste(SECTIONS)})`)
  if ('portions' in r && !(Number.isInteger(r.portions) && r.portions >= 1 && r.portions <= 20))
    e.push(`« portions » doit être un entier entre 1 et 20 : « ${r.portions} »`)

  if ('ingredients' in r) {
    if (!Array.isArray(r.ingredients) || r.ingredients.length === 0)
      e.push('« ingredients » doit être une liste non vide')
    else
      r.ingredients.forEach((ing, i) => {
        const ou = `ingrédient ${i + 1}${ing && estTexte(ing.nom) ? ` (« ${ing.nom} »)` : ''}`
        if (ing === null || typeof ing !== 'object' || Array.isArray(ing)) return e.push(`${ou} : doit être un objet`)
        for (const k of Object.keys(ing))
          if (!['nom', 'quantite', 'unite'].includes(k)) e.push(`${ou} : champ inconnu « ${k} »`)
        if (!estTexte(ing.nom)) e.push(`${ou} : « nom » manquant ou vide`)
        if (!estNombrePositif(ing.quantite)) e.push(`${ou} : « quantite » doit être un nombre positif`)
        if (!UNITES.includes(ing.unite))
          e.push(`${ou} : unité « ${ing.unite} » refusée (attendu : ${liste(UNITES)}, voir D7)`)
      })
  }

  if ('etapes' in r && !(Array.isArray(r.etapes) && r.etapes.length > 0 && r.etapes.every(estTexte)))
    e.push('« etapes » doit être une liste non vide de textes non vides')

  if ('nutrition' in r) {
    const n = r.nutrition
    if (n === null || typeof n !== 'object' || Array.isArray(n)) e.push('« nutrition » doit être un objet { kcal, proteines }')
    else {
      for (const k of Object.keys(n)) if (!['kcal', 'proteines'].includes(k)) e.push(`nutrition : champ inconnu « ${k} »`)
      if (!estNombrePositif(n.kcal)) e.push('nutrition : « kcal » (par portion) doit être un nombre positif')
      if (!estNombrePositif(n.proteines)) e.push('nutrition : « proteines » (g par portion) doit être un nombre positif')
    }
  }

  if ('conservation' in r && !estTexte(r.conservation)) e.push('« conservation » doit être un texte non vide')

  if ('tags' in r) {
    const t = r.tags
    if (t === null || typeof t !== 'object' || Array.isArray(t)) e.push('« tags » doit être un objet')
    else {
      for (const k of Object.keys(t))
        if (!(k in TAGS)) e.push(`famille de tags inconnue : « ${k} » (attendu : ${liste(Object.keys(TAGS))})`)
      for (const [famille, permis] of Object.entries(TAGS)) {
        const v = t[famille]
        if (!Array.isArray(v)) {
          e.push(`tags : « ${famille} » doit être une liste (éventuellement vide)`)
          continue
        }
        for (const tag of v) if (!permis.includes(tag)) e.push(`tag ${famille} inconnu : « ${tag} » (attendu : ${liste(permis)})`)
      }
      if (Array.isArray(t.conservation) && t.conservation.length === 0)
        e.push('tags : « conservation » doit contenir au moins une valeur')
    }
  }
  return e
}

/** Index : les recettes complètes, triées par titre (ordre alphabétique français, sans tenir compte des accents). */
export function genererIndex(recettes) {
  return [...recettes].sort((a, b) => a.titre.localeCompare(b.titre, 'fr', { sensitivity: 'base' }))
}

/**
 * Lit et valide toutes les recettes d'un dossier.
 * @returns {{ recettes: object[], erreurs: string[] }} erreurs préfixées par le nom du fichier
 */
export function lireDossier(dossier) {
  const fichiers = readdirSync(dossier)
    .filter((f) => f.endsWith('.json') && f !== FICHIER_INDEX)
    .sort()
  const recettes = []
  const erreurs = []
  for (const fichier of fichiers) {
    let r
    try {
      r = JSON.parse(readFileSync(join(dossier, fichier), 'utf8'))
    } catch (err) {
      erreurs.push(`${fichier} : JSON illisible (${err.message})`)
      continue
    }
    const e = validerRecette(r, basename(fichier, '.json'))
    if (e.length) erreurs.push(...e.map((m) => `${fichier} : ${m}`))
    else recettes.push(r)
  }
  return { recettes, erreurs }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const dossier = process.argv[2] ?? 'recettes'
  const { recettes, erreurs } = lireDossier(dossier)
  if (erreurs.length) {
    console.error(`✗ ${erreurs.length} erreur(s) dans les recettes :\n${erreurs.map((m) => `  - ${m}`).join('\n')}`)
    process.exit(1)
  }
  writeFileSync(join(dossier, FICHIER_INDEX), `${JSON.stringify(genererIndex(recettes), null, 2)}\n`)
  console.log(`✓ ${recettes.length} recette(s) valide(s), ${join(dossier, FICHIER_INDEX)} généré`)
}

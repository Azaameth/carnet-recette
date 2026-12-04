#!/usr/bin/env node
// Crée un projet depuis le modèle kit-dev, de bout en bout, avec le `gh` de Maxime (ses droits) :
// repo depuis le modèle, marqueurs remplis, kit.json adapté, commit initial, labels, milestone du
// sprint 1, une issue par bloc du sprint, protection de `main`.
//
//   node scripts/init-projet.mjs --fichier cadrage.json [--dossier <parent>] [--simuler]
//   node scripts/init-projet.mjs --issue <n> [--dossier <parent>] [--simuler]
//
// --issue : lit le cadrage dans l'issue <n> de Azaameth/kit-dev (bloc ```json, posté par Claude
// classique), puis commente et ferme l'issue une fois le projet créé.
// À lancer depuis un clone de kit-dev. Format du cadrage : docs/kit.md, exemple : docs/exemple-cadrage.json.
import { execFileSync } from 'node:child_process'
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'

export const MODELE = 'Azaameth/kit-dev'
export const PROPRIETAIRE = 'Azaameth'

/** Fichiers du modèle qui contiennent des marqueurs {{…}}. */
export const FICHIERS_A_MARQUEURS = [
  'CLAUDE.md',
  'README.md',
  'docs/plan-projet.md',
  'docs/stack.md',
  'kit.json',
  '.claude/settings.json',
]

/** Fichiers propres au modèle, retirés du projet créé. */
export const FICHIERS_DU_MODELE = [
  'scripts/init-projet.mjs',
  'scripts/init-projet.test.mjs',
  'docs/exemple-cadrage.json',
]

const MARQUEUR = /(?<!\$)\{\{([A-Z_]+)\}\}/g // `${{ … }}` des workflows GitHub exclu

// ───────────────────────────── Fonctions pures (testées) ─────────────────────────────

/** Cadrage depuis un JSON brut ou depuis un texte Markdown contenant un bloc ```json. */
export function lireCadrage(texte) {
  const bloc = texte.match(/```json\s*\n([\s\S]*?)\n```/)
  return JSON.parse(bloc ? bloc[1] : texte)
}

/** Liste des problèmes du cadrage (vide si valide). */
export function problemes(c) {
  const p = []
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(c?.nom ?? '')) p.push('nom : kebab-case attendu')
  if (!['private', 'public'].includes(c?.visibilite)) p.push('visibilite : "private" ou "public"')
  if (!c?.marqueurs?.VISION) p.push('marqueurs.VISION : obligatoire')
  if (!c?.kit?.verifications?.verify?.commandes?.length)
    p.push('kit.verifications.verify.commandes : au moins une commande')
  const s = c?.sprint
  if (!s?.objectif) p.push('sprint.objectif : obligatoire')
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s?.fin ?? '')) p.push('sprint.fin : AAAA-MM-JJ')
  if (!s?.blocs?.length) p.push('sprint.blocs : au moins un bloc')
  for (const b of s?.blocs ?? []) {
    if (!b.id || !b.titre || !b.criteres?.length) p.push(`bloc ${b.id ?? '?'} : id, titre, criteres`)
  }
  return p
}

const echapper = (t) => String(t).replaceAll('|', '\\|').replaceAll('\n', ' ')

/** Ligne du sprint 1 pour le tableau 🏃 Sprints. */
export function ligneSprint(sprint, debut) {
  const ids = sprint.blocs.map((b) => b.id).join(', ')
  return `| S1 | ${debut} | ${sprint.fin} | ${echapper(sprint.objectif)} | ${ids} | |`
}

/** Valeurs de tous les marqueurs : celles du cadrage, plus NOM_PROJET, DATE et SPRINTS déduits. */
export function valeursMarqueurs(c, date) {
  return {
    SPRINTS: ligneSprint(c.sprint, date),
    ...c.marqueurs,
    NOM_PROJET: c.nom,
    DATE: date,
  }
}

/** Remplace les marqueurs connus ; un marqueur sans valeur devient une chaîne vide. */
export function remplir(texte, valeurs) {
  return texte.replace(MARQUEUR, (_, nom) => valeurs[nom] ?? '')
}

/** Marqueurs encore présents dans un texte. */
export const marqueursRestants = (texte) => [...texte.matchAll(MARQUEUR)].map((m) => m[1])

/** kit.json du projet : celui du modèle, avec les vérifications et le formateur du cadrage. */
export function fusionnerKit(kitModele, c) {
  return {
    ...kitModele,
    verifications: c.kit.verifications,
    formater: c.kit.formater ?? null,
  }
}

/** Corps signé de l'issue d'un bloc. */
export function corpsIssue(bloc, signature) {
  return [
    signature,
    '',
    bloc.objectif ?? '',
    '',
    '## Critères d’acceptation',
    '',
    ...bloc.criteres.map((cr) => `- [ ] ${cr}`),
    '',
    `Détail : bloc ${bloc.id} de \`docs/plan-projet.md\`.`,
  ].join('\n')
}

// ───────────────────────────── Exécution ─────────────────────────────

function options(argv) {
  const o = { simuler: argv.includes('--simuler'), dossier: '..' }
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--fichier') o.fichier = argv[++i]
    if (argv[i] === '--issue') o.issue = Number(argv[++i])
    if (argv[i] === '--dossier') o.dossier = argv[++i]
  }
  return o
}

function principal() {
  const o = options(process.argv.slice(2))
  if (!o.fichier && !o.issue) {
    console.error('usage : init-projet.mjs --fichier cadrage.json | --issue <n> [--dossier ..] [--simuler]')
    process.exit(1)
  }
  // Sortie nulle quand stdio est ignoré : chaîne vide.
  const gh = (args, opts = {}) =>
    (execFileSync('gh', args, { encoding: 'utf8', ...opts }) ?? '').trim()
  const git = (cwd, args) => execFileSync('git', args, { cwd, encoding: 'utf8' }).trim()
  const etape = (texte) => console.log(`${o.simuler ? '[simulation] ' : '▶ '}${texte}`)
  const attendre = (ms) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms)
  const avertissements = []

  // 1. Cadrage
  const source = o.fichier
    ? readFileSync(o.fichier, 'utf8')
    : JSON.parse(gh(['issue', 'view', String(o.issue), '-R', MODELE, '--json', 'body'])).body
  const c = lireCadrage(source)
  const p = problemes(c)
  if (p.length) {
    console.error(`Cadrage invalide :\n${p.map((x) => `  ✗ ${x}`).join('\n')}`)
    process.exit(1)
  }
  const repo = `${PROPRIETAIRE}/${c.nom}`
  const dossier = resolve(o.dossier, c.nom)
  const date = new Date().toISOString().slice(0, 10)

  // 2. Préconditions
  gh(['auth', 'status'], { stdio: 'ignore' })
  let existe = true
  try {
    gh(['repo', 'view', repo, '--json', 'name'], { stdio: 'ignore' })
  } catch {
    existe = false
  }
  if (existe) {
    console.error(`Le repo ${repo} existe déjà : rien n'est fait.`)
    process.exit(1)
  }
  if (existsSync(dossier)) {
    console.error(`Le dossier ${dossier} existe déjà : rien n'est fait.`)
    process.exit(1)
  }
  if (o.simuler) {
    etape(`créer ${repo} (${c.visibilite}) depuis ${MODELE}, cloné dans ${dossier}`)
    etape(`remplir ${FICHIERS_A_MARQUEURS.join(', ')} ; retirer ${FICHIERS_DU_MODELE.join(', ')}`)
    etape(`commit initial + push ; labels ; milestone « Sprint 1 » (fin ${c.sprint.fin})`)
    for (const b of c.sprint.blocs) etape(`issue « Bloc ${b.id} — ${b.titre} »`)
    etape('protection de main (PR + check verify)')
    return
  }

  // 3. Repo depuis le modèle (la copie des fichiers par GitHub est asynchrone : on attend)
  etape(`création de ${repo} depuis ${MODELE}`)
  gh(['repo', 'create', repo, '--template', MODELE, `--${c.visibilite}`, '--description', c.description ?? ''])
  for (let i = 0; ; i++) {
    try {
      gh(['api', `repos/${repo}/contents/kit.json`], { stdio: 'ignore' })
      break
    } catch {
      if (i >= 20) throw new Error('le contenu du modèle n’est pas arrivé après 60 s')
      attendre(3000)
    }
  }
  gh(['repo', 'clone', repo, dossier], { stdio: 'ignore' })

  // 4. Fichiers
  etape('remplissage des marqueurs et de kit.json')
  const valeurs = valeursMarqueurs(c, date)
  for (const f of FICHIERS_A_MARQUEURS) {
    const chemin = join(dossier, f)
    let texte = remplir(readFileSync(chemin, 'utf8'), valeurs)
    if (f === 'kit.json') texte = `${JSON.stringify(fusionnerKit(JSON.parse(texte), c), null, 2)}\n`
    writeFileSync(chemin, texte)
  }
  for (const [f, contenu] of Object.entries(c.fichiers ?? {})) writeFileSync(join(dossier, f), contenu)
  for (const f of FICHIERS_DU_MODELE) rmSync(join(dossier, f), { force: true })
  const restes = FICHIERS_A_MARQUEURS.flatMap((f) =>
    marqueursRestants(readFileSync(join(dossier, f), 'utf8')).map((m) => `${f} : {{${m}}}`),
  )
  if (restes.length) throw new Error(`marqueurs non remplis :\n${restes.join('\n')}`)

  // 5. Commit initial (pre-commit : contrôle des secrets)
  etape('commit initial et push')
  git(dossier, ['config', 'core.hooksPath', '.githooks'])
  git(dossier, ['add', '-A'])
  git(dossier, ['commit', '-q', '-m', 'chore: initialisation du projet depuis kit-dev'])
  git(dossier, ['push', '-q', 'origin', 'HEAD'])

  // 6. Labels, sprint 1, issues
  etape('labels, milestone « Sprint 1 », issues des blocs')
  const { signature } = JSON.parse(readFileSync(join(dossier, 'kit.json'), 'utf8'))
  const labels = [
    ['bloc', '1d76db', 'Bloc du plan projet'],
    ['pour-maxime', 'd93f0b', 'Question ou action pour Maxime'],
    ['decision', '5319e7', 'Décision à prendre ou à valider'],
    ['backlog', 'c5def5', 'Idée hors sprint'],
  ]
  for (const [nom, couleur, description] of labels) {
    gh(['label', 'create', nom, '-R', repo, '--color', couleur, '--description', description, '--force'])
  }
  gh([
    'api', `repos/${repo}/milestones`, '-f', 'title=Sprint 1',
    '-f', `due_on=${c.sprint.fin}T23:59:59Z`, '-f', `description=${c.sprint.objectif}`,
  ])
  const temp = mkdtempSync(join(tmpdir(), 'init-projet-'))
  const issues = []
  for (const b of c.sprint.blocs) {
    const corps = join(temp, `${b.id}.md`)
    writeFileSync(corps, corpsIssue(b, signature))
    const url = gh([
      'issue', 'create', '-R', repo, '--title', `Bloc ${b.id} — ${b.titre}`,
      '--body-file', corps, '--label', 'bloc', '--milestone', 'Sprint 1',
    ])
    issues.push(url)
  }
  rmSync(temp, { recursive: true, force: true })

  // 7. Protection de main (indisponible sur un repo privé avec un compte GitHub Free)
  etape('protection de main')
  const protection = join(tmpdir(), `protection-${c.nom}.json`)
  writeFileSync(
    protection,
    JSON.stringify({
      required_status_checks: { strict: true, contexts: ['verify'] },
      enforce_admins: false,
      required_pull_request_reviews: { required_approving_review_count: 0 },
      restrictions: null,
    }),
  )
  try {
    gh(['api', '-X', 'PUT', `repos/${repo}/branches/main/protection`, '--input', protection], {
      stdio: ['ignore', 'pipe', 'pipe'],
    })
  } catch (e) {
    avertissements.push(
      `protection de main non appliquée (${String(e.stderr ?? e.message).split('\n')[0].trim()}) : ` +
        'sur un repo privé, GitHub Free ne la propose pas',
    )
  }
  rmSync(protection, { force: true })

  // 8. Issue de cadrage dans kit-dev
  if (o.issue) {
    const corps = join(tmpdir(), `cadrage-${o.issue}.md`)
    writeFileSync(corps, `${signature}\n\nProjet créé : https://github.com/${repo}`)
    gh(['issue', 'comment', String(o.issue), '-R', MODELE, '--body-file', corps])
    gh(['issue', 'close', String(o.issue), '-R', MODELE, '--reason', 'completed'])
    rmSync(corps, { force: true })
  }

  console.log(`\n✓ Projet créé : https://github.com/${repo}\n  Dossier : ${dossier}`)
  console.log(`  Sprint 1 : ${issues.length} issue(s)\n${issues.map((u) => `    ${u}`).join('\n')}`)
  for (const a of avertissements) console.log(`  ⚠ ${a}`)
}

if (import.meta.url === `file://${process.argv[1]}`) principal()

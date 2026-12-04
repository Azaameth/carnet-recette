#!/usr/bin/env node
// Lance une vérification déclarée dans kit.json et, si elle réussit, enregistre l'empreinte du
// code (exigée par le garde-fou de commit).
//   node scripts/verifier.mjs            → vérification « verify »
//   node scripts/verifier.mjs <nom>      → autre vérification de kit.json
//   node scripts/verifier.mjs --toutes   → toutes, dans l'ordre de kit.json (CI)
import { execSync } from 'node:child_process'
import { mkdirSync, writeFileSync } from 'node:fs'
import { empreinte } from './empreinte.mjs'
import { kit } from './kit.mjs'

const { verifications } = kit()
const arg = process.argv[2]
const noms = arg === '--toutes' ? Object.keys(verifications) : [arg ?? 'verify']

for (const nom of noms) {
  const v = verifications[nom]
  if (!v) {
    console.error(`verifier.mjs : vérification « ${nom} » absente de kit.json`)
    process.exit(1)
  }
  for (const commande of v.commandes) {
    console.log(`\n▶ [${nom}] ${commande}`)
    try {
      execSync(commande, { stdio: 'inherit' })
    } catch {
      console.error(`\n✗ [${nom}] échec : ${commande}`)
      process.exit(1)
    }
  }
  mkdirSync('.claude/etat', { recursive: true })
  writeFileSync(`.claude/etat/${nom}`, empreinte())
  console.log(`\n✓ [${nom}] réussie, empreinte enregistrée`)
}

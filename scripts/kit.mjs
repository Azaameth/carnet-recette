// Lecture de kit.json, partagée par les scripts et les hooks de l'outillage Claude.
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

const RACINE = process.env.CLAUDE_PROJECT_DIR ?? process.cwd()

/** Configuration du projet : repo, signature GitHub, vérifications, formateur. */
export function kit() {
  const config = JSON.parse(readFileSync(join(RACINE, 'kit.json'), 'utf8'))
  return {
    repo: config.repo,
    signature: config.signature,
    verifications: config.verifications ?? {},
    formater: config.formater ?? null,
  }
}

/**
 * Vérifications exigées pour une liste de fichiers modifiés : celles sans condition `si`,
 * plus celles dont l'expression `si` correspond à au moins un fichier.
 */
export function verificationsExigees(verifications, fichiers) {
  return Object.entries(verifications)
    .filter(([, v]) => !v.si || fichiers.some((f) => new RegExp(v.si).test(f)))
    .map(([nom]) => nom)
}

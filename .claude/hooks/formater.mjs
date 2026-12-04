#!/usr/bin/env node
// Hook PostToolUse (Edit|Write) de Claude Code : formate le fichier modifié avec la commande
// `formater` de kit.json (tableau d'arguments, `{fichier}` remplacé par le chemin relatif).
// Exemple : ["node_modules/.bin/prettier", "--ignore-unknown", "--write", "{fichier}"]
// `formater` à null : rien. Jamais bloquant.
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { relative } from 'node:path'
import { kit } from '../../scripts/kit.mjs'

const { formater } = kit()
const entree = JSON.parse(readFileSync(0, 'utf8') || '{}')
const fichier = entree.tool_input?.file_path ?? entree.tool_response?.filePath
const racine = process.env.CLAUDE_PROJECT_DIR ?? process.cwd()

if (Array.isArray(formater) && formater.length && fichier) {
  const chemin = relative(racine, fichier)
  if (!chemin.startsWith('..')) {
    const [commande, ...args] = formater.map((a) => a.replaceAll('{fichier}', chemin))
    try {
      execFileSync(commande, args, { cwd: racine, stdio: 'ignore' })
    } catch {
      // erreur de syntaxe en cours d'édition, ou formateur absent : la vérification le signalera
    }
  }
}

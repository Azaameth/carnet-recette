# Outillage Claude — kit-dev

Ce repo a été créé depuis le modèle [`Azaameth/kit-dev`](https://github.com/Azaameth/kit-dev).
Le kit apporte une façon de travailler (Scrum allégé) et l'outillage qui la fait respecter par Claude.

## La méthode en bref

| Notion | Ici | Outil |
|---|---|---|
| Backlog | Blocs du plan + section 📦 Backlog + issues | `docs/plan-projet.md` |
| Sprint (1 à 2 semaines) | Un objectif, quelques blocs, une date de fin | 🏃 Sprints + milestone GitHub |
| Definition of Done | Critères du bloc + vérifications + PR fusionnée | ✅ du plan, `scripts/verifier.mjs` |
| Point de reprise | Ce qui a bougé sur GitHub et l'avancement du sprint | skill `reprendre` |
| Revue + rétro | Ce qui est livré, ce qu'on change dans la façon de faire | `plan.mjs bilan` |

Deux endroits pour travailler :
- **Claude classique** : cadrer, planifier un sprint, faire la revue et la rétro. Il écrit dans GitHub (issues, PR sur le plan) via le connecteur.
- **Claude Code** : coder bloc par bloc avec `reprendre`, `fin-de-bloc` et `ouvrir-pr`.

Le connecteur GitHub de Claude classique ne sait pas créer de milestone : la création d'un sprint sur
GitHub se fait à la main ou avec `gh api repos/<owner>/<repo>/milestones -f title="Sprint n" -f due_on=…`.

## Créer un projet

Le cadrage (vision, stack, plan, sprint 1) se fait avec la skill `nouveau-projet-info`. Il aboutit à
un **fichier de cadrage** JSON (exemple complet : [`exemple-cadrage.json`](exemple-cadrage.json)) :

| Clé | Contenu |
|---|---|
| `nom`, `visibilite`, `description` | Repo à créer (`private` ou `public`) |
| `marqueurs` | Valeur de chaque marqueur (tableau ci-dessous) ; `NOM_PROJET`, `DATE` et `SPRINTS` sont déduits |
| `kit` | `verifications` et `formater` du futur `kit.json` |
| `sprint` | `objectif`, `fin` (AAAA-MM-JJ), `blocs` : `id`, `titre`, `objectif`, `criteres` |
| `fichiers` | Facultatif : fichiers à écrire tels quels (ex. `.github/workflows/ci.yml` adapté) |

Puis, **dans Claude Code sur le poste de Maxime** (son `gh` a les droits que l'app Claude n'a pas),
depuis un clone de kit-dev :

```sh
node scripts/init-projet.mjs --fichier cadrage.json --simuler   # ce qui sera fait
node scripts/init-projet.mjs --fichier cadrage.json             # création
node scripts/init-projet.mjs --issue <n>                        # cadrage posté en issue de kit-dev
```

Le script crée le repo depuis le modèle, remplit les marqueurs et `kit.json`, retire les fichiers propres
au modèle, fait le commit initial, crée les labels (`bloc`, `pour-maxime`, `decision`, `backlog`), le
milestone « Sprint 1 », une issue par bloc du sprint, et protège `main` (PR + check `verify`). Sur un
repo **privé avec un compte GitHub Free**, la protection de `main` n'est pas disponible : le script le
signale et continue.

Depuis **Claude classique**, l'app GitHub de Claude ne peut ni créer de repo ni de milestone : la skill
poste le cadrage dans une issue de kit-dev, à lancer ensuite avec `--issue <n>`.

## Adapter le kit à la stack : `kit.json`

| Clé | Rôle |
|---|---|
| `repo` | `owner/nom`, utilisé par `reprendre` |
| `signature` | Première ligne obligatoire de tout texte posté sur GitHub par Claude |
| `verifications` | Vérifications nommées : `commandes` (exécutées dans l'ordre) et `si` facultatif (expression régulière sur les fichiers modifiés). `verify` est obligatoire. Le garde-fou refuse un commit tant que les vérifications exigées n'ont pas réussi sur l'état exact du code |
| `formater` | Commande de formatage après chaque modification (`{fichier}` remplacé), ou `null` |

Exemple pour un projet Node avec des tests qui ne concernent qu'une partie du code :

```json
"verifications": {
  "verify": { "commandes": ["node scripts/check-secrets.mjs", "npm run lint", "npm test", "npm run build"] },
  "integration": { "commandes": ["npm run test:integration"], "si": "^(src/core/|tests/integration/)" }
},
"formater": ["node_modules/.bin/prettier", "--ignore-unknown", "--write", "{fichier}"]
```

Penser à garder `node --test .claude/hooks/*.test.mjs scripts/*.test.mjs` dans `verify` : ce sont les
tests de l'outillage. La CI (`.github/workflows/ci.yml`) lance `node scripts/verifier.mjs --toutes` ;
y ajouter l'installation propre à la stack.

## Marqueurs du modèle

Remplis à la création du projet (skill `nouveau-projet-info`). Un marqueur sans contenu est remplacé
par une ligne vide ; une valeur non tranchée s'écrit `<À DÉFINIR>`.

| Marqueur | Fichiers | Contenu |
|---|---|---|
| `{{NOM_PROJET}}` | partout | Nom du repo (kebab-case) |
| `{{DATE}}` | `CLAUDE.md`, plan, stack | Date de création (AAAA-MM-JJ) |
| `{{VISION}}` | `CLAUDE.md`, plan, `README.md` | Vision en 5 lignes |
| `{{STACK_RESUME}}` | `CLAUDE.md` | Tableau Domaine / Choix |
| `{{STACK}}` | `docs/stack.md` | Détail des choix, raisons, liens vers les Dn |
| `{{ENVIRONNEMENT}}` | `docs/stack.md` | Outils à installer sur le poste |
| `{{ARCHITECTURE}}` | `CLAUDE.md` | Règles d'architecture (ou `<À DÉFINIR>`) |
| `{{SECURITE}}` | `CLAUDE.md` | Lignes de tableau propres au projet (peut être vide) |
| `{{COMMANDES}}` | `CLAUDE.md` | Lignes de tableau des commandes du projet |
| `{{DEMARRAGE}}` | `README.md` | Commandes pour lancer le projet en local |
| `{{SPRINTS}}` | plan | Ligne du sprint 1 : `\| S1 \| début \| fin \| objectif \| blocs \| \|` |
| `{{SUIVI}}` | plan | Une ligne par bloc : `\| 1.1 \| Jalon \| Contenu \| [ ] \|` |
| `{{BLOCS}}` | plan | Une section `## Bloc x.y — titre` par bloc : objectif, livrables, vérification, critères en `- [ ]` |
| `{{BACKLOG}}` | plan | Liste à puces des idées hors MVP |
| `{{DECISIONS}}` | plan | Lignes `\| D1 \| date \| décision \| raison \| alternatives \|` |
| `{{RISQUES}}` | plan | Lignes `\| risque \| impact \| parade \|` |
| `{{QUESTIONS}}` | plan | Lignes `\| Q1 \| question \| \|` |

Fichiers à marqueurs : `CLAUDE.md`, `README.md`, `docs/plan-projet.md`, `docs/stack.md`, `kit.json`,
`.claude/settings.json`. Vérifier après remplissage : `grep -rn "{{" --exclude-dir=.git .` ne doit rien
renvoyer, sauf dans ce fichier.

## Mettre à jour le kit

Les améliorations de l'outillage se font dans `Azaameth/kit-dev`, puis se reportent à la main dans les
projets qui en ont besoin (fichiers `.claude/`, `scripts/`). Les projets ne sont pas synchronisés
automatiquement.

# CLAUDE.md — {{NOM_PROJET}}

> Fichier de passation pour Claude Code. Documents de pilotage dans `docs/` :
> - `docs/plan-projet.md` → **source de vérité** (🏃 Sprints, 📍 Suivi, blocs et critères, 🗂️ Registre des décisions, 📝 Journal)
> - `docs/stack.md` → stack technique et ses raisons
> - `docs/kit.md` → fonctionnement de l'outillage Claude (kit-dev)
>
> En cas de contradiction entre ce fichier et `docs/plan-projet.md`, **le plan projet gagne**.

---

## 1. Qui, quoi

- **Utilisateur :** Maxime (GitHub : Azaameth), développeur data/BI (SQL, Snowflake, Power BI, PHP, PowerShell). À l'aise en code, moins familier du dev front/mobile : expliquer brièvement les notions nouvelles, sans noyer.
- **Langue :** français. Réponses concises et directes.
- **Façon de travailler :** Scrum allégé. Sprints courts (1 à 2 semaines) avec un objectif ; un bloc = une PR ; vérifications à chaque fois ; attendre le résultat avant d'enchaîner. Questions et tâches pour Maxime → issues GitHub (label `pour-maxime`).
- **Biais à surveiller :** ne pas aller dans son sens par défaut, vérifier avant d'affirmer, envisager une autre hypothèse que la première.

**Projet :** {{VISION}}

---

## 2. Stack (décidée — ne pas remettre en cause sans le proposer explicitement)

{{STACK_RESUME}}

Détail et raisons : `docs/stack.md`.

---

## 3. Règles non négociables

### Architecture
{{ARCHITECTURE}}

### Sécurité
| Élément | Commit ? |
|---|---|
| Secrets, mots de passe, clés privées (`*.pem`, `*.jks`, `*.keystore`) | ❌ jamais (GitHub Secrets) |
| `.env*` (sauf `.env.example`), `service-account*.json` | ❌ jamais |
| Données réelles | ❌ non, données fictives uniquement |
{{SECURITE}}

`scripts/check-secrets.mjs` tourne en pre-commit et en CI ; vérifier aussi `git status` avant chaque commit.

### Conventions
- Branches `feat/<bloc>-<sujet>`, `fix/…`, `chore/…`, `docs/…` → PR vers `main`. Ne supprimer une branche qu'une fois sa PR **fusionnée**.
- Conventional Commits ; tags `vX.Y.Z`.
- Tout texte posté sur GitHub commence par la signature de `kit.json`.
- Ne **jamais** remplir un `<À DÉFINIR>` ni changer une décision du registre sans le proposer.
- Plan mis à jour **uniquement** via `scripts/plan.mjs`.
- **Déploiement : par Maxime uniquement.**

---

## 4. Où on en est ({{DATE}})

- Projet créé depuis `kit-dev`. Sprint 1 : voir 🏃 Sprints dans `docs/plan-projet.md`.

---

## 5. Commandes

| Commande | Rôle |
|---|---|
| `node scripts/verifier.mjs` | Vérification complète (déclarée dans `kit.json`), exigée avant tout commit |
{{COMMANDES}}

---

## 6. Outillage de Claude (`.claude/`, `scripts/`, `kit.json`)

**Hooks** (`.claude/settings.json`) :
| Hook | Effet |
|---|---|
| `garde-fous.mjs` (avant Bash) | Refuse : un `git commit` sans les vérifications de `kit.json` réussies sur l'état exact du code (docs seules dispensées) ; la suppression d'une branche dont la PR est ouverte ; un texte `gh` non signé ou passé par variable (utiliser `--body-file`) |
| `formater.mjs` (après Edit/Write) | Formateur de `kit.json` sur le fichier modifié (aucun si `null`) |

**Skills** (`.claude/skills/`) :
| Skill | Quand |
|---|---|
| `reprendre` | Début de session, « regarde les issues », « j'ai répondu » : retours GitHub + avancement du sprint |
| `ouvrir-pr` | Ouvrir une PR de bout en bout ; ménage après fusion |
| `fin-de-bloc` | Clôturer un bloc : vérifications + `scripts/plan.mjs` |

**Scripts** : `scripts/plan.mjs` (cocher / critere / journal / decision / sprint / bilan), `scripts/verifier.mjs`, `scripts/empreinte.mjs`, `scripts/check-secrets.mjs`.

La planification (cadrage, sprints, revue, rétro) se fait aussi dans Claude classique, via les issues, les milestones et des PR sur `docs/plan-projet.md`.

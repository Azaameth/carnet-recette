# CLAUDE.md — carnet-recette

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

**Projet :** Un carnet de recettes web public, consulté surtout sur téléphone. Deux sections : **Rapide / classique** (le soir ou le week-end, avec du frais) et **Batch cooking** (lots de 4 à 10 portions à conserver). Chaque recette est une carte : portions ajustables, kcal et protéines par portion (estimations), conservation. Des tags (protéine, légume, féculent, conservation : congélateur, frigo, à consommer frais) et une recherche par nom ou ingrédient permettent de trouver la bonne recette selon la situation. Claude peut ajouter une recette depuis n'importe quel chat, par une PR que Maxime fusionne.

---

## 2. Stack (décidée — ne pas remettre en cause sans le proposer explicitement)

| Domaine | Choix |
|---|---|
| Front | HTML + CSS + JavaScript (modules ES), sans framework ni build (D1) |
| Données | Une recette = un fichier JSON dans `recettes/`, index généré par script (D2) |
| Nutrition | kcal et protéines par portion saisies, affichées comme estimations (D3) |
| Outillage | Node LTS, scripts et tests avec `node:test`, sans dépendance npm (D4) |
| Hébergement | GitHub Pages via GitHub Actions, repo public (D5) |
| Ajout de recettes | Par PR depuis un chat, fusionnée par Maxime (D6) |

Détail et raisons : `docs/stack.md`.

---

## 3. Règles non négociables

### Architecture
- `recettes/*.json` : une recette par fichier, `id` = nom du fichier, en kebab-case. `recettes/index.json` est généré, jamais édité à la main.
- `src/core/` : logique pure (mise à l'échelle des portions, filtres, recherche), testée sans navigateur dans `tests/`.
- `src/ui/` : affichage, n'importe que `src/core/`.
- `scripts/recettes.mjs` : validation des recettes et génération de l'index, lancé par `verify` et par la CI.
- Quantités en grammes uniquement (`ml` pour les liquides) : jamais de cuillère, pincée ni pièce (D7).
- Valeurs nutritionnelles toujours présentées comme des estimations.

### Sécurité
| Élément | Commit ? |
|---|---|
| Secrets, mots de passe, clés privées (`*.pem`, `*.jks`, `*.keystore`) | ❌ jamais (GitHub Secrets) |
| `.env*` (sauf `.env.example`), `service-account*.json` | ❌ jamais |
| Données réelles | ❌ non, données fictives uniquement |
| Données personnelles (poids, santé, noms de proches) | ❌ jamais : le repo et le site sont publics |

`scripts/check-secrets.mjs` tourne en pre-commit et en CI ; vérifier aussi `git status` avant chaque commit.

### Conventions
- Branches `feat/<bloc>-<sujet>`, `fix/…`, `chore/…`, `docs/…` → PR vers `main`. Ne supprimer une branche qu'une fois sa PR **fusionnée**.
- Conventional Commits ; tags `vX.Y.Z`.
- Tout texte posté sur GitHub commence par la signature de `kit.json`.
- Ne **jamais** remplir un `<À DÉFINIR>` ni changer une décision du registre sans le proposer.
- Plan mis à jour **uniquement** via `scripts/plan.mjs`.
- **Déploiement : par Maxime uniquement.**

---

## 4. Où on en est (2026-12-04)

- Projet créé depuis `kit-dev`. Sprint 1 : voir 🏃 Sprints dans `docs/plan-projet.md`.

---

## 5. Commandes

| Commande | Rôle |
|---|---|
| `node scripts/verifier.mjs` | Vérification complète (déclarée dans `kit.json`), exigée avant tout commit |
| `node scripts/recettes.mjs` | Valide les recettes et régénère `recettes/index.json` (bloc 1.1) |
| `npx serve .` | Page en local (bloc 1.2) |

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

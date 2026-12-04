# Plan projet — carnet-recette

> **Document de pilotage.** Il se met à jour au fil du projet, **uniquement** via `scripts/plan.mjs`
> pour les tableaux (Suivi, critères, Sprints, Registre, Journal).

---

## 🤖 Instructions pour Claude (à lire en premier)

1. Lis **🏃 Sprints** et **📍 Suivi** pour savoir où on en est. Ne refais pas ce qui est coché.
2. Avance **un bloc à la fois**, dans le sprint en cours : rappelle l'objectif du bloc, produis les livrables, fais exécuter la vérification. On ne passe au bloc suivant qu'une fois **tous ses critères d'acceptation** cochés.
3. Respecte les décisions du **🗂️ Registre**. Pour en changer une, propose-le explicitement et ajoute une nouvelle décision qui la révise.
4. Ne remplis jamais un `<À DÉFINIR>` toi-même : pose la question à Maxime.
5. Un bloc qui n'est dans aucun sprint ne se commence pas sans accord.

---

## 🎯 Vision

Un carnet de recettes web public, consulté surtout sur téléphone. Deux sections : **Rapide / classique** (le soir ou le week-end, avec du frais) et **Batch cooking** (lots de 4 à 10 portions à conserver). Chaque recette est une carte : portions ajustables, kcal et protéines par portion (estimations), conservation. Des tags (protéine, légume, féculent, conservation : congélateur, frigo, à consommer frais) et une recherche par nom ou ingrédient permettent de trouver la bonne recette selon la situation. Claude peut ajouter une recette depuis n'importe quel chat, par une PR que Maxime fusionne.

## ✅ Definition of Done (commune à tous les blocs)

- Critères d'acceptation du bloc cochés (ceux qui dépendent d'un test manuel de Maxime le sont par lui).
- `node scripts/verifier.mjs` au vert, CI au vert.
- Aucun secret ni donnée réelle dans le repo.
- Docs à jour (`CLAUDE.md`, plan, décisions).
- PR fusionnée.

---

## 🏃 Sprints

| Sprint | Début | Fin | Objectif | Blocs | Bilan |
|---|---|---|---|---|---|
| S1 | 2026-12-04 | 2026-12-18 | Socle : une recette réelle s'affiche en ligne, avec portions ajustables | 1.1, 1.2, 1.3 | |

## 📍 Suivi

| Bloc | Jalon | Contenu | Fait |
|---|---|---|---|
| 1.1 | Socle | Format des recettes, validation et index, 3 recettes réelles | [ ] |
| 1.2 | Socle | Page et carte recette : portions ajustables, kcal, protéines, conservation | [ ] |
| 1.3 | Socle | Publication sur GitHub Pages par GitHub Actions | [ ] |
| 2.1 | Fonctionnel | Sections Rapide / Batch et filtres par tags | [ ] |
| 2.2 | Fonctionnel | Recherche par nom et par ingrédient | [ ] |
| 2.3 | Fonctionnel | Procédure d'ajout d'une recette depuis un chat | [ ] |
| 3.1 | Reprise | Import des recettes déjà testées et appréciées | [ ] |

---

# Jalon 1 — Socle : une recette réelle s'affiche en ligne

## Bloc 1.1 — Format des recettes, validation et index

**Objectif :** décrire une recette en JSON et refuser toute recette invalide.

**Livrables :** `docs/format-recette.md` ; `scripts/recettes.mjs` (validation + génération de `recettes/index.json`) et ses tests ; 3 recettes réelles (curry poulet-butternut, cabillaud épinards sauce skyr, wok canard-ramen) ; `kit.json` : validation des recettes ajoutée à `verify`.

**Vérification :** `node scripts/verifier.mjs`.

- [x] Le format couvre : titre, section (`rapide` ou `batch`), portions de base, ingrédients (quantité en `g`, ou en `ml` pour les liquides), étapes, kcal et protéines par portion, conservation, tags (protéine, légume, féculent, conservation)
- [x] Une recette invalide (champ manquant, section ou tag inconnu, unité autre que `g` ou `ml`, id différent du nom de fichier) fait échouer la validation avec un message clair
- [x] `recettes/index.json` est généré à partir des fichiers, trié par titre
- [ ] Les 3 recettes réelles passent la validation

## Bloc 1.2 — Page et carte recette

**Objectif :** consulter une recette sur téléphone et ajuster les portions.

**Livrables :** `index.html`, `src/core/portions.js` (mise à l'échelle) et ses tests, `src/ui/`, CSS adapté au mobile.

**Vérification :** tests de `src/core/` + test manuel de Maxime sur téléphone.

- [ ] La page liste les recettes de l'index et ouvre une carte au clic
- [ ] Changer le nombre de portions recalcule toutes les quantités (arrondi lisible)
- [ ] La carte affiche kcal et protéines par portion avec la mention « estimation », et la conservation
- [ ] Lisible sur téléphone sans zoom (vérifié par Maxime)

## Bloc 1.3 — Publication sur GitHub Pages

**Objectif :** le site est en ligne et se met à jour à chaque fusion sur `main`.

**Livrables :** `.github/workflows/pages.yml` (validation, génération de l'index, publication).

**Vérification :** fusion sur `main`, puis ouverture de l'adresse GitHub Pages.

- [ ] Une fusion sur `main` publie le site automatiquement
- [ ] Une recette invalide bloque la publication
- [ ] L'adresse du site figure dans le README

# Jalon 2 — Fonctionnel : trouver la bonne recette selon la situation

## Bloc 2.1 — Sections et filtres par tags

**Objectif :** choisir entre Rapide / classique et Batch cooking, puis filtrer par tags.

- [ ] Deux sections accessibles d'un geste
- [ ] Filtres combinables par protéine, légume, féculent et conservation
- [ ] Logique de filtre dans `src/core/`, testée

## Bloc 2.2 — Recherche

**Objectif :** retrouver une recette par son nom ou un ingrédient.

- [ ] Recherche insensible aux accents et à la casse
- [ ] Combinable avec les filtres du bloc 2.1
- [ ] Logique testée dans `src/core/`

## Bloc 2.3 — Ajout d'une recette depuis un chat

**Objectif :** une procédure que Claude suit pour publier une recette validée en chat.

- [ ] `docs/ajouter-recette.md` : branche `recette/<id>`, fichier JSON, PR signée
- [ ] Une recette ajoutée en suivant la procédure passe la CI et apparaît en ligne après fusion

# Jalon 3 — Reprise

## Bloc 3.1 — Import des recettes déjà testées

**Objectif :** retrouver dans le carnet les recettes faites plusieurs fois et appréciées.

- [ ] Liste des recettes à reprendre validée par Maxime
- [ ] Chaque recette reprise passe la validation

---

## 📦 Backlog (hors périmètre minimal, non priorisé)

- Liste de courses générée à partir de recettes choisies
- Mode cuisine (étapes une par une, minuteurs)
- Calcul automatique des kcal et protéines par ingrédient (table Ciqual de l'Anses)
- Photos des plats
- Fonctionnement hors ligne sur téléphone (PWA)
- Fiches plus complètes (coût, pourcentages, à la manière des fiches techniques de labo)
- Suivi des fois où une recette a été faite et note personnelle

## 🗂️ Registre des décisions

| # | Date | Décision | Raison | Alternatives écartées |
|---|---|---|---|---|
| D1 | 2026-12-04 | Front en HTML + CSS + JS natif, sans framework ni build | Besoin simple, aucun outillage front à maîtriser | Vite + Vue, Vite + React |
| D2 | 2026-12-04 | Une recette par fichier JSON, index généré par script | Données séparées de l'affichage, PR lisibles | Un seul fichier JSON, base de données |
| D3 | 2026-12-04 | kcal et protéines par portion saisies et affichées comme estimations | Simple ; calcul par ingrédient au backlog | Calcul automatique Ciqual dès le MVP |
| D4 | 2026-12-04 | Outillage Node LTS sans dépendance npm (`node:test`) | Rien à installer ni à mettre à jour | Jest, Vitest, ajv |
| D5 | 2026-12-04 | GitHub Pages via GitHub Actions, repo public | Gratuit avec GitHub Free pour un repo public | Netlify, Cloudflare Pages, repo privé |
| D6 | 2026-12-04 | Ajout de recette par PR fusionnée par Maxime | Relecture avant publication, `main` protégée | Commit direct sur `main` |
| D7 | 2026-12-04 | Quantités uniquement en grammes, millilitres pour les liquides ; aucune mesure approximative (cuillère, pincée, pièce) | Précision des recettes et du calcul nutritionnel ; demande de Maxime | Cuillères et pièces avec équivalent en grammes |

## ⚠️ Risques

| Risque | Impact | Parade |
|---|---|---|
| kcal et protéines estimées de façon approximative | Suivi du déficit faussé | Mention « estimation » ; calcul Ciqual au backlog |
| Données personnelles publiées par erreur (repo public) | Vie privée | Règle de sécurité dans `CLAUDE.md` ; relecture des PR |
| Ajouts de recettes oubliés car trop pénibles | Carnet vide | Procédure d'ajout depuis un chat (bloc 2.3) |

## ❓ Questions ouvertes

| # | Question | Réponse |
|---|---|---|
| Q1 | Quelles anciennes recettes reprendre en priorité (bloc 3.1) ? | <À DÉFINIR> |
| Q2 | Les garde-fous de kit-dev (hooks `.claude/`) s'appliquent-ils quand Claude travaille depuis un chat ? | <À DÉFINIR> |

## 📝 Journal

| Date | Bloc | Note (ce qui a été fait, problème rencontré, solution) |
|---|---|---|
| 2026-12-04 | 0 | Projet créé depuis kit-dev : vision, stack et plan validés avec Maxime. |
| 2026-12-04 | 1.1 | Format (docs/format-recette.md), scripts/recettes.mjs + tests, validation ajoutée à verify. 3 recettes rédigées par Claude, quantités et nutrition à confirmer par Maxime avant de cocher le dernier critère. GitHub : labels, milestone Sprint 1, issues #2-#4 ; protection de main refusée depuis la session cloud (issue #5). |

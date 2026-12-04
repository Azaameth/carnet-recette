# Plan projet — {{NOM_PROJET}}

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

{{VISION}}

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
{{SPRINTS}}

## 📍 Suivi

| Bloc | Jalon | Contenu | Fait |
|---|---|---|---|
{{SUIVI}}

---

{{BLOCS}}

---

## 📦 Backlog (hors périmètre minimal, non priorisé)

{{BACKLOG}}

## 🗂️ Registre des décisions

| # | Date | Décision | Raison | Alternatives écartées |
|---|---|---|---|---|
{{DECISIONS}}

## ⚠️ Risques

| Risque | Impact | Parade |
|---|---|---|
{{RISQUES}}

## ❓ Questions ouvertes

| # | Question | Réponse |
|---|---|---|
{{QUESTIONS}}

## 📝 Journal

| Date | Bloc | Note (ce qui a été fait, problème rencontré, solution) |
|---|---|---|
| {{DATE}} | 0 | Projet créé depuis kit-dev : vision, stack et plan validés avec Maxime. |

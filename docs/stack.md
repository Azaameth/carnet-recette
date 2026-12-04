# Stack technique — carnet-recette

> Choix validés avec Maxime le 2026-12-04. Chaque choix renvoie à sa décision (Dn) dans
> `docs/plan-projet.md`. Pour en changer : proposer une nouvelle décision qui révise l'ancienne.

## Front (D1)

Une page `index.html`, du CSS et des modules JavaScript natifs, sans framework ni étape de build. Le besoin est simple (afficher, filtrer, recalculer des quantités) ; un framework ajouterait une chaîne d'outils front que Maxime pratique peu.

Écarté : Vite + Vue/React (trop lourd pour ce besoin).

## Données (D2)

Chaque recette est un fichier `recettes/<id>.json`. Le script `scripts/recettes.mjs` valide toutes les recettes et génère `recettes/index.json`, que la page charge (un site statique ne peut pas lister un dossier). Les données sont séparées de l'affichage : on pourra enrichir le format plus tard (fiches plus poussées) sans tout refaire.

Écarté : un seul gros fichier JSON (conflits et relecture plus pénibles), une base de données (inutile).

## Nutrition (D3)

kcal et protéines **par portion** sont saisies dans la recette (calculées par Claude à partir de valeurs moyennes) et affichées comme des estimations. Le calcul ingrédient par ingrédient (table Ciqual de l'Anses) va au backlog.

## Outillage (D4)

Node LTS pour la validation des recettes et les tests (`node --test`), sans dépendance npm : rien à installer, rien à mettre à jour.

## Hébergement (D5)

GitHub Pages, gratuit pour un repo public avec GitHub Free, publié par un workflow GitHub Actions qui génère l'index avant de publier.

## Ajout de recettes (D6)

Depuis un chat, Claude crée une branche `recette/<id>`, ajoute le fichier JSON et ouvre une PR ; la CI valide la recette, Maxime fusionne (y compris depuis son téléphone).

## Environnement de développement

- Node LTS
- Un navigateur (tester la page en local avec `npx serve` ou `python -m http.server`)
- VS Code ou équivalent

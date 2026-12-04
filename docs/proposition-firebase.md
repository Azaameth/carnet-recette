# Proposition — Firebase et ajout de recettes depuis un chat

> **Statut : proposition, à valider par Maxime.** Rien ici n'est encore dans `docs/plan-projet.md`.
> Une fois le document validé, Claude reporte les blocs dans le plan et ajoute les décisions au
> Registre via `scripts/plan.mjs`.
> Choix de Maxime (2026-12-04) : passer par le **MCP Firestore de Google** (`firestore.googleapis.com/mcp`),
> sans serveur MCP maison pour l'instant.

---

## 1. La fonctionnalité cœur

1. Maxime et Claude parlent d'une recette dans un chat (claude.ai web, Desktop ou téléphone).
2. Une fois la recette au point, Claude demande : **« Je la publie ? »**
3. Si Maxime répond oui, Claude l'écrit dans Firestore comme **proposée**, via le connecteur MCP Firestore.
4. Sur le site, une fois connecté, Maxime voit l'onglet **Propositions**, qui liste les recettes proposées et celles refusées depuis moins de 5 jours.
5. **Valider** : la recette rejoint le carnet public. **Refuser** : elle reste visible 5 jours, puis elle est supprimée automatiquement.

## 2. Architecture

```
 Chat Claude ──(connecteur MCP Firestore, compte Google dédié)──▶  base « propositions »
                                                                      │  statut : proposee / refusee / validee
                                                                      │  expire_le → suppression auto (TTL)
 Site (GitHub Pages) ── Maxime connecté (Firebase Auth) ── Valider ──▶ base « (default) »
        ▲                                                             │  recettes validées
        └──────────────── lecture publique ──────────────────────────┘
```

| Élément | Choix | Pourquoi |
|---|---|---|
| Données | Firestore, **deux bases** dans un même projet : `propositions` et `(default)` | Isoler ce que Claude peut écrire de ce qui est publié |
| Écriture par Claude | MCP Firestore de Google, connecté avec un **compte Google dédié** dont les droits IAM se limitent à la base `propositions` | Les règles de sécurité Firestore ne s'appliquent pas aux accès par l'API Google : seuls les droits IAM protègent. Dans le pire des cas, Claude crée des propositions fausses, et Maxime les refuse |
| Validation | Sur le site, Maxime connecté avec Google (Firebase Auth) ; les règles Firestore n'autorisent l'écriture qu'à son compte | Validation dans l'interface, sans jeton à gérer |
| Purge | Champ `expire_le` + politique TTL de Firestore sur la base `propositions` | Suppression automatique, sans serveur |
| Site | Toujours statique sur GitHub Pages ; SDK Firebase chargé en modules ES depuis le CDN de Google | Reste compatible avec D1 (pas de build) et D5 |
| Format et validation | Le schéma du bloc 1.1, déplacé dans `src/core/recette.js` (partagé par le navigateur et Node) | Le site vérifie une proposition avant de permettre sa validation |

### Modèle de données

**Base `propositions`, collection `recettes`**, identifiant du document = `id` de la recette :
- les champs du format (`docs/format-recette.md`) ;
- `statut` : `proposee` (écrit par Claude), puis `refusee` ou `validee` (écrit par le site) ;
- `propose_le` (horodatage, écrit par Claude) ;
- `expire_le` (horodatage) : refus + 5 jours, ou validation + 5 jours (la base se nettoie seule) ;
- `motif_refus` (facultatif).

**Base `(default)`, collection `recettes`** : les champs du format + `valide_le`.

### Règles de sécurité (accès depuis le site)

- `(default)/recettes` : lecture publique ; écriture réservée à l'uid de Maxime.
- `propositions/recettes` : lecture et écriture réservées à l'uid de Maxime (les propositions ne sont pas publiques ; voir question Q4).

---

## 3. Décisions proposées pour le Registre

| # | Décision | Raison | Alternatives écartées | Révise |
|---|---|---|---|---|
| D8 | Recettes stockées dans Firestore (deux bases : `propositions` et `(default)`) ; les fichiers `recettes/*.json` ne servent plus qu'aux exemples, aux tests et à la sauvegarde | Valider sur le site et purger automatiquement demandent une base modifiable depuis l'interface | Fichiers JSON + PR (une PR par recette, trop lourd) ; SQLite sur le Raspberry Pi | D2 |
| D9 | Claude propose une recette via le MCP Firestore de Google, avec un compte Google dédié limité à la base `propositions` | Zéro code, zéro hébergement ; l'isolation IAM limite les dégâts possibles | Serveur MCP maison sur le Pi (gardé en repli, voir §7) ; MCP Firebase local (PC seulement) | D6 |
| D10 | Validation et refus sur le site, réservés à Maxime (Firebase Auth Google + règles Firestore) ; une recette refusée est supprimée 5 jours après le refus (TTL) | Décision dans l'interface, sans PR | Fusionner ou fermer une PR depuis l'app GitHub | D6 |

---

## 4. Plan révisé

Les blocs en **gras** sont nouveaux ou modifiés.

| Bloc | Jalon | Contenu | Sprint proposé |
|---|---|---|---|
| 1.1 | Socle | Format des recettes et validation (**validation déplacée dans `src/core/`**) | S1 |
| **1.2** | Socle | **Mise en place de Firebase et test du MCP Firestore depuis un chat** | S1 |
| 1.3 | Socle | Page et carte recette (**lit Firestore**) | S1 |
| 1.4 | Socle | Publication sur GitHub Pages | S1 |
| **2.1** | Cœur | **Proposer une recette depuis un chat** | S2 |
| **2.2** | Cœur | **Valider ou refuser sur le site** | S2 |
| **2.3** | Cœur | **Purge des refusées et sauvegarde** | S2 |
| 3.1 | Trouver | Sections Rapide / Batch et filtres par tags | S3 |
| 3.2 | Trouver | Recherche par nom et ingrédient | S3 |
| 4.1 | Reprise | Import des recettes déjà testées (passe par le circuit de proposition) | S3 |

Pourquoi cet ordre : le circuit de proposition est l'usage principal et le plus gros risque technique. Les filtres et la recherche ne servent à rien tant que le carnet ne se remplit pas.

---

# Jalon 1 — Socle

## Bloc 1.1 — Format des recettes et validation (ajusté)

**Déjà fait :** `docs/format-recette.md`, `scripts/recettes.mjs` et ses tests, 3 recettes d'exemple, validation dans `verify`.

**Reste à faire :**
- Déplacer `validerRecette` et le vocabulaire des tags dans `src/core/recette.js`, un module ES pur, importable par le navigateur et par Node. `scripts/recettes.mjs` l'importe.
- Les 3 recettes JSON deviennent des exemples et des données de test. Maxime corrige leurs quantités et leur nutrition, puis elles servent au test du bloc 1.2.

- [x] Le format couvre : titre, section, portions, ingrédients en `g`/`ml`, étapes, kcal et protéines par portion, conservation, tags
- [x] Une recette invalide fait échouer la validation avec un message clair
- [ ] La validation vit dans `src/core/recette.js`, testée avec `node:test`, et le navigateur peut l'importer
- [ ] Les 3 recettes, relues par Maxime, passent la validation

## Bloc 1.2 — Mise en place de Firebase et test du MCP Firestore (surtout Maxime)

**Objectif :** prouver que, depuis un chat sur téléphone, Claude peut écrire dans la base `propositions` et **ne peut pas** écrire dans `(default)`.

**Étapes pour Maxime.** Les noms de menus peuvent varier un peu : Claude aide en direct si besoin.

1. **Projet.** Sur console.firebase.google.com, créer le projet `carnet-recette`, sans Google Analytics. Le plan gratuit Spark suffit au départ.
2. **Base `(default)`.** Firestore Database → Créer, en mode production, région `eur3` (Europe). La région ne se change plus ensuite.
3. **Base `propositions`.** Dans la console Google Cloud → Firestore → « Créer une base de données », avec l'ID `propositions`, dans la même région.
4. **TTL.** Dans la console Google Cloud → Firestore → base `propositions` → TTL : politique sur le champ `expire_le` du groupe de collections `recettes`.
5. **Authentification.** Firebase → Authentication → activer le fournisseur Google. Dans les domaines autorisés, ajouter `azaameth.github.io` (`localhost` y est déjà).
6. **Appli web.** Paramètres du projet → ajouter une appli Web → copier l'objet `firebaseConfig`. Il n'est pas secret : il est destiné à être public. Le coller dans l'issue du bloc.
7. **Compte dédié à Claude.** Créer un compte Google à part, par exemple `carnet-claude@…`. Dans la console Google Cloud → IAM → Accorder l'accès à ce compte :
   - rôle **Utilisateur Cloud Datastore** (`roles/datastore.user`), avec une **condition IAM** limitée à la base : `resource.name == "projects/<id-projet>/databases/propositions"` ;
   - le rôle exigé pour appeler le MCP, selon la doc « Use the Firestore remote MCP server ».
8. **Activer le MCP Firestore** sur le projet, en suivant la même doc.
9. **Client OAuth.** Console Google Cloud → API et services :
   - écran de consentement OAuth : type externe, en mode test, avec le compte dédié comme utilisateur test ;
   - Identifiants → ID client OAuth, de type « Application Web », avec l'URL de redirection `https://claude.ai/api/mcp/auth_callback`.
10. **Connecteur.** claude.ai (web) → Paramètres → Connecteurs → ajouter un connecteur personnalisé : URL `https://firestore.googleapis.com/mcp`, ID et secret du client OAuth. Se connecter avec le **compte dédié**, pas ton compte principal.
11. **Test depuis le téléphone**, dans un nouveau chat :
    - a. « Ajoute le document `test` dans la collection `recettes` de la base `propositions` » → doit réussir ;
    - b. « Ajoute le document `test` dans la base `(default)` » → **doit échouer** (accès refusé) ;
    - c. Ajouter un document avec `expire_le` dans 10 minutes et vérifier le lendemain qu'il a disparu. Le TTL supprime avec un délai pouvant aller jusqu'à 24 h.

**Points à vérifier pendant le test** (non confirmés par Claude) :
- V1 : la condition IAM par base fonctionne avec l'accès par MCP (test 11b) ;
- V2 : le connecteur claude.ai accepte l'OAuth Google du MCP Firestore ;
- V3 : le MCP Firestore et le TTL fonctionnent sur le plan Spark, ou exigent Blaze (carte bancaire) ;
- V4 : le MCP est utilisable depuis l'app mobile une fois configuré sur le web.

**Si V1 échoue** (pas d'isolation possible) : arrêter et revenir au serveur MCP maison (§7). Ne pas donner à Claude un accès en écriture à `(default)`.

- [ ] Projet, deux bases, TTL, Auth Google et appli web configurés
- [ ] Depuis un chat sur téléphone, Claude écrit dans `propositions`
- [ ] La même tentative sur `(default)` est refusée
- [ ] Un document dont `expire_le` est dépassée disparaît seul
- [ ] Résultats de V1 à V4 notés dans le Journal

## Bloc 1.3 — Page et carte recette (ajusté)

**Objectif :** consulter une recette sur téléphone et ajuster les portions.

**Livrables :** `index.html`, `src/firebase.js` (configuration et initialisation), `src/core/portions.js` et ses tests, `src/ui/`, CSS mobile.

- [ ] La page liste les recettes validées de `(default)` et ouvre une carte au clic
- [ ] Changer le nombre de portions recalcule toutes les quantités (arrondi lisible)
- [ ] La carte affiche kcal et protéines par portion avec la mention « estimation », et la conservation
- [ ] Une recette mal formée en base est ignorée et signalée dans la console, sans casser la page
- [ ] Lisible sur téléphone sans zoom (vérifié par Maxime)

## Bloc 1.4 — Publication sur GitHub Pages

**Livrables :** `.github/workflows/pages.yml`.

- [ ] Une fusion sur `main` publie le site automatiquement, si `verify` passe
- [ ] L'adresse du site figure dans le README
- [ ] `check-secrets` accepte la configuration Firebase publique, sans exception trop large

---

# Jalon 2 — Cœur : proposer depuis un chat, valider sur le site

## Bloc 2.1 — Proposer une recette depuis un chat

**Objectif :** Claude, dans n'importe quel chat, sait quand et comment proposer une recette.

**Livrables :**
- `docs/ajouter-recette.md` : la procédure complète ;
- `claude/projet-carnet.md` : les instructions à coller dans un **projet claude.ai** « Carnet de recettes » (ou dans un skill personnel), qui reprennent la procédure :
  - proposer « Je la publie ? » quand une recette est au point, jamais publier sans un oui explicite ;
  - construire la recette selon `docs/format-recette.md` : grammes et millilitres uniquement, tags du vocabulaire, nutrition par portion estimée ;
  - vérifier que l'`id` n'existe pas déjà (lecture dans les deux bases), sinon proposer un autre id ;
  - écrire **uniquement** avec l'outil d'ajout de document, dans `propositions/recettes`, avec `statut: "proposee"` et `propose_le` ;
  - ne jamais modifier ni supprimer un document ;
  - répondre avec le lien vers l'onglet Propositions du site.

- [ ] Depuis un chat sur téléphone, une recette discutée est proposée après un « oui », et seulement après
- [ ] La proposition respecte le format (vérifié par la validation du site, bloc 2.2)
- [ ] Un id déjà pris est détecté avant l'écriture

## Bloc 2.2 — Valider ou refuser sur le site

**Livrables :** connexion Google sur le site ; onglet Propositions ; `firestore.rules` versionné dans le repo et publié à la main par Maxime ; `src/core/propositions.js` (statut, calcul d'`expire_le`, tri) et ses tests.

- [ ] Seul le compte de Maxime voit l'onglet Propositions ; un visiteur ne voit que les recettes validées
- [ ] Chaque proposition s'affiche comme une carte, avec les erreurs de format éventuelles ; le bouton Valider est désactivé si la recette est invalide
- [ ] Valider copie la recette dans `(default)` (`valide_le`), puis passe la proposition à `validee` avec `expire_le` = maintenant + 5 jours
- [ ] Refuser passe la proposition à `refusee` avec `expire_le` = maintenant + 5 jours (motif facultatif) ; elle reste visible, grisée, jusqu'à sa suppression
- [ ] Les règles refusent toute écriture d'un autre compte (test manuel documenté : déconnecté, puis avec un autre compte Google)

## Bloc 2.3 — Purge et sauvegarde

**Livrables :** TTL actif (bloc 1.2) ; `.github/workflows/sauvegarde.yml`.

- [ ] Les propositions refusées ou validées disparaissent seules après 5 jours (délai TTL jusqu'à 24 h toléré). Si le TTL n'est pas disponible : le site supprime les propositions expirées quand Maxime ouvre l'onglet
- [ ] Une fois par semaine, un workflow lit les recettes validées (lecture publique, sans secret) et propose une PR qui les écrit dans `recettes/*.json`. On garde ainsi un historique Git et une sauvegarde hors de Firebase
- [ ] Les fichiers sauvegardés passent `node scripts/recettes.mjs`

---

# Jalon 3 — Trouver la bonne recette

Les blocs 2.1 et 2.2 du plan actuel deviennent 3.1 (sections et filtres) et 3.2 (recherche), avec les mêmes critères, appliqués aux données lues dans Firestore.

# Jalon 4 — Reprise

L'ancien bloc 3.1 devient 4.1 : chaque ancienne recette passe par le circuit de proposition (chat → proposition → validation).

---

## 5. Sprints proposés

| Sprint | Début | Fin | Objectif | Blocs |
|---|---|---|---|---|
| S1 | 2026-12-04 | 2026-12-18 | Socle : Firebase prêt, MCP testé, une recette validée s'affiche en ligne | 1.1, 1.2, 1.3, 1.4 |
| S2 | 2026-12-19 | 2027-01-08 | Cœur : proposer depuis un chat, valider ou refuser sur le site | 2.1, 2.2, 2.3 |
| S3 | à fixer | à fixer | Trouver : filtres, recherche, reprise | 3.1, 3.2, 4.1 |

S2 couvre les fêtes : à ajuster selon tes disponibilités.

## 6. Risques

| Risque | Impact | Parade |
|---|---|---|
| L'isolation IAM par base ne fonctionne pas (V1) | Claude pourrait écrire dans les recettes publiées | Test bloquant au bloc 1.2 ; repli sur le MCP maison (§7) |
| Le connecteur OAuth Google ne marche pas dans claude.ai (V2) | Pas de proposition depuis un chat | Même repli |
| Le MCP Firestore exige le plan Blaze (V3) | Carte bancaire nécessaire | Blaze est gratuit à ce volume ; poser une alerte de budget à 1 € |
| Configuration Firebase mal protégée | Écriture par n'importe qui | Règles strictes, versionnées ; test manuel au bloc 2.2 |
| Perte de données Firebase | Carnet vide | Sauvegarde hebdomadaire dans le repo (bloc 2.3) |
| Nutrition estimée par Claude sans source | Suivi faussé | Mention « estimation » ; relecture au moment de valider ; Ciqual au backlog |

## 7. Repli : serveur MCP maison sur le Raspberry Pi

À utiliser si V1 ou V2 échoue, ou plus tard pour verrouiller davantage. Un service Node sur le Pi avec un seul outil, `proposer_recette`. Il valide la recette avec `src/core/recette.js` puis l'écrit dans `propositions` avec un compte de service. Il est exposé en HTTPS par Tailscale Funnel, écoute en local uniquement, tourne sous un utilisateur dédié et en service systemd, à côté de WireGuard et Pi-hole. Rien d'autre ne change : le site et les règles restent identiques.

## 8. Questions pour Maxime

| # | Question |
|---|---|
| Q3 | D8, D9 et D10 te conviennent-elles ? Claude les ajoute alors au Registre. |
| Q4 | Les propositions restent-elles privées (proposé ici) ou visibles de tous ? |
| Q5 | OK pour le plan Blaze avec alerte de budget, si V3 l'exige ? |
| Q6 | Les dates des sprints S2 et S3 te conviennent-elles, vu les fêtes ? |

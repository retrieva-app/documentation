---
sidebar_position: 0
---

# Modes de déploiement — géré & auto-hébergé

Retrieva se décline en **deux modes de déploiement, produits à partir d'un seul artefact et distingués
uniquement par la configuration — jamais par un embranchement de code.** C'est le principe de souveraineté
([Clause 4](../product-principles#clause-4--sovereignty--self-hostable-by-design)) rendu opérationnel, et
la décision durable est consignée dans
[l'ADR-0008](https://github.com/retrieva-app/retrieva-backend/blob/main/docs/adr/0008-deployment-modes-managed-and-self-hosted.md).

:::info Une seule image, deux modes
Les déploiements géré et auto-hébergé exécutent la **même image indépendante de l'environnement** (celle
que la CI construit et que Kargo promeut dev→prod — aucun `NEXT_PUBLIC_*` figé, configuration lue à
l'exécution). Il n'existe **ni drapeau de build, ni édition, ni embranchement de fonctionnalité** — seuls
changent la passerelle et les banques de données vers lesquelles le conteneur pointe.
:::

## Les deux modes en un coup d'œil

| | **Mode A — SaaS géré** | **Mode B — Auto-hébergé (souverain)** |
|---|---|---|
| **Qui l'exploite** | Retrieva | Le client |
| **Où il s'exécute** | Hébergement UE de Retrieva | L'infrastructure du client (portable → son Kubernetes → un compte cloud UE qu'il possède) |
| **Données de référence** | Dans les banques UE de Retrieva | Dans les **propres** Postgres / Qdrant / stockage d'objets du client |
| **Inférence** | Modèle UE géré via la passerelle | Interchangeable : UE géré, fournisseur UE, ou **entièrement local / air-gapped** |
| **Charge d'exploitation côté client** | Nulle | Il exploite + sauvegarde la pile |
| **Idéal pour** | Équipes réduites visant le zéro-ops et un démarrage rapide | Entités dont la politique exige que les données restent sur une infrastructure qu'elles contrôlent |

L'isolation multi-locataire (cloisonnement au niveau de la couche de données par entité / espace de
travail) est **identique dans les deux modes** — voir [Multi-location](../architecture/multi-tenancy). La
location du Mode A n'est pas un chemin de code particulier.

## Mode A — SaaS géré (exploité par Retrieva)

Retrieva exécute l'artefact comme un service hébergé dans l'UE ; le client bénéficie d'un embarquement
zéro-ops. La cible gérée de référence est **Vercel** (frontend) + le **VPS prod shared-infra** (une
machine Contabo à Nuremberg/UE) pour le **backend, le crew et le worker**, avec **Postgres 17 / Qdrant /
Redis mutualisés sur le VPS**. Le trafic public atteint le backend via `internet → Cloudflare Tunnel →
Traefik → conteneur` (API `api.retrieva.devandre.sbs`, auth JWT applicative, CORS vers l'origine Vercel) ;
la couche de données privée est accessible uniquement par Tailscale. (Infra planifiée — voir
shared-infra `docs/production.md`.)

:::warning Portée honnête — l'enveloppe commerciale est reportée
La *capacité technique* d'exploiter Retrieva en service géré existe dès aujourd'hui. L'**enveloppe SaaS
commerciale** — inscription en libre-service, mesure/facturation, provisionnement automatique des
locataires et SLA publié — est une couche **distincte et non encore construite** (cf. ADR-0008 *Statut*).
Ne vendez pas encore un SaaS self-service clé en main ; vendez en revanche « nous pouvons l'héberger pour
vous dans l'UE ».
:::

## Mode B — Auto-hébergé (exploité par le client, souverain)

Le client exécute les *mêmes* conteneurs — API Express, BFF Next.js, PostgreSQL, Qdrant, Redis et un
stockage d'objets compatible S3 optionnel — sur une infrastructure qu'il possède. La **pile compose en une
commande est le chemin d'auto-hébergement de référence** (voir [Déploiement Docker](./docker)) ; la même
image tourne aussi sur le Kubernetes du client ou un compte cloud UE qu'il contrôle.

### Ce qui reste souverain

Les **données de référence vivent dans des banques que le client provisionne** — la résidence UE /
l'auto-hébergement est un *choix de déploiement*, pas une capacité verrouillée dans le code :

| Donnée | Banque | Câblage |
|---|---|---|
| Système de référence relationnel (arrangements, registre, décisions) | **PostgreSQL** | `DATABASE_URL`, lue **à l'appel, jamais figée** — le pool échoue si elle est absente |
| Vecteurs de preuves par arrangement (RAG) | **Qdrant** | le point d'accès Qdrant du client |
| Documents sources (rétention DORA) | **stockage d'objets compatible S3** | sélectionné par env (R2 → DO Spaces) ; **sans effet et sans erreur si aucun n'est défini** |
| Jobs asynchrones (audits, rappels) | **Redis / BullMQ** | le Redis du client |

### L'inférence est une frontière interchangeable

L'application ne porte **aucun SDK propre à un fournisseur** — elle parle à un unique point d'accès de
passerelle compatible OpenAI. Un client auto-hébergé peut diriger l'inférence là où sa politique l'autorise,
**sans aucun changement de code** :

| Levier | Par défaut | Option souveraine / locale |
|---|---|---|
| Point d'accès du modèle de chat | passerelle (`LITELLM_BASE_URL`) → modèle UE géré | re-pointer vers un fournisseur UE souverain ou une passerelle **locale** |
| Embeddings | **Ollama auto-hébergé** (`EMBEDDING_PROVIDER=ollama`, `OLLAMA_BASE_URL`) | déjà local par défaut ; les chemins Azure/OpenAI sont optionnels |

Voir [Sélection du modèle LLM](../architecture/llm-model-selection) et [Embeddings](./embeddings) pour le détail.

### Profil air-gapped / sans sortie réseau

Parce que le chat *et* les embeddings peuvent tous deux être épinglés en local, Retrieva prend en charge un
**profil sans sortie réseau** : règles de conformité déterministes + modèles locaux + stockage local, zéro
appel externe. C'est le différenciateur qu'un acteur historique basé aux États-Unis et exclusivement SaaS
ne peut structurellement pas offrir.

:::note Portée honnête — « auto-hébergeable » ≠ « tout en local par défaut »
Par défaut, la passerelle dirige le chat vers un **modèle UE géré** pour la qualité des réponses (les
modèles locaux sont en retrait des modèles de pointe sur le raisonnement fin des art. 28 à 30). L'essentiel
est que l'exploitant **puisse** épingler l'inférence en UE souverain ou entièrement local, et que les
**données de référence sensibles soient auto-hébergées dans tous les cas**. Cette optionnalité — application
+ données souveraines, inférence commutable vers du souverain — est le fossé concurrentiel.
:::

## Choisir un mode

- **Choisissez le Mode A** si vous voulez être en ligne rapidement sans infrastructure à exploiter, et que
  l'hébergement en région UE par Retrieva satisfait votre exigence de résidence.
- **Choisissez le Mode B** si votre politique exige que le registre DORA (une carte sensible de vos
  dépendances TIC) reste sur une infrastructure que vous contrôlez, ou s'il vous faut un déploiement
  air-gapped / sans sortie réseau.

Dans les deux cas, c'est le **même produit** — vous pouvez démarrer en Mode A et passer au Mode B plus tard
sans migration vers une édition différente, car il s'agit d'un seul artefact.

## Pour aller plus loin

- [Principes produit → Clause 4](../product-principles#clause-4--sovereignty--self-hostable-by-design) — le principe de souveraineté
- [ADR-0008 — Modes de déploiement](https://github.com/retrieva-app/retrieva-backend/blob/main/docs/adr/0008-deployment-modes-managed-and-self-hosted.md) — la décision + les alternatives écartées
- [Déploiement Docker](./docker) — l'exécution auto-hébergée en une commande
- [Variables d'environnement](./environment-variables) — la référence de configuration complète
- [Multi-location](../architecture/multi-tenancy) — isolation des locataires (indépendante du mode)

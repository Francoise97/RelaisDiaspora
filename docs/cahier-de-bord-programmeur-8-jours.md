# Cahier de bord du programmeur — Relais Diaspora

## Informations générales

| Élément | Description |
| --- | --- |
| Projet | Relais Diaspora |
| Document | Cahier de bord du programmeur |
| Durée présentée | 8 jours de travail |
| Nature | Récapitulatif des travaux réalisés |
| Dates | À compléter selon les dates réelles du projet |

> **Note de lecture :** la répartition des travaux par jour ci-dessous est une
> proposition de présentation sur huit jours, construite à partir des activités
> communiquées. Elle ne constitue pas un relevé horaire ni une chronologie
> vérifiée. Ajuster les jours et les dates pour correspondre au déroulement réel.

## 1. Contexte du projet

Relais Diaspora est une application destinée à mettre en relation des clients
vivant à l’étranger avec des intervenants présents dans leur pays d’origine. Le
projet permet de publier des demandes, de recevoir et comparer des offres, puis
de suivre une mission et son paiement.

Ce cahier de bord récapitule les travaux déclarés : analyse du besoin,
modélisation UML et Merise, développement du backend, configuration de Nginx,
mise en place du worker et du WAF, puis conteneurisation avec Docker.

## 2. Journal de réalisation sur huit jours

### Jour 1 — Analyse du besoin

**Travaux réalisés**

- Étude du contexte et de la problématique du service.
- Identification des profils utilisateurs : client, intervenant, responsable et
  administrateur.
- Définition des objectifs et du parcours principal.
- Recensement des besoins fonctionnels, règles métier et exigences non
  fonctionnelles.

**Résultat / livrable**

- Analyse du besoin et périmètre fonctionnel du projet.
- Identification des principaux points de vigilance et décisions restant à
  confirmer.

**État :** réalisé.

### Jour 2 — Cas d’utilisation et parcours métier

**Travaux réalisés**

- Identification des acteurs et de leurs interactions avec la plateforme.
- Modélisation des cas d’utilisation : inscription, publication d’une demande,
  soumission d’une offre, suivi de mission, paiement et modération.

**Résultat / livrable**

- Diagramme UML des cas d’utilisation.
- Parcours métier principal clarifié.

**État :** réalisé.

### Jour 3 — Modélisation UML et Merise

**Travaux réalisés**

- Identification des classes métier et de leurs associations.
- Description d’un scénario de séquence autour de la publication d’une demande,
  des offres et de l’attribution d’une mission.
- Modélisation conceptuelle puis relationnelle des données avec Merise.

**Résultat / livrable**

- Diagrammes UML de classes et de séquence.
- MCD et MLD de la base de données.

**État :** réalisé.

### Jour 4 — Développement du backend : comptes et demandes

**Travaux réalisés**

- Mise en place de l’API backend Laravel et de ses routes versionnées.
- Développement des fonctions d’authentification et de gestion des rôles.
- Développement des fonctions de consultation et de publication des demandes.
- Mise en place des validations de données et des contrôles d’accès associés.

**Résultat / livrable**

- Première partie de l’API métier : comptes, authentification et demandes.

**État :** réalisé.

### Jour 5 — Développement du backend : offres, missions et paiements

**Travaux réalisés**

- Développement du mécanisme de soumission et d’acceptation des offres.
- Création et suivi des missions attribuées.
- Mise en place des étapes, messages, alertes et fonctions de modération.
- Développement du flux de paiement, de ses transitions d’état et de la gestion
  des litiges.

**Résultat / livrable**

- API backend couvrant les principaux parcours métier.
- Modèles et migrations correspondant aux principales entités du domaine.

**État :** réalisé.

### Jour 6 — Nginx et worker

**Travaux réalisés**

- Configuration de Nginx comme serveur web et point de passage vers
  l’application.
- Mise en place du worker Laravel pour le traitement des tâches en file
  d’attente.
- Préparation des services de communication temps réel utilisés par
  l’application.

**Résultat / livrable**

- Configuration Nginx.
- Service worker séparé pour le traitement des files d’attente.

**État :** réalisé.

### Jour 7 — Mise en place du WAF

**Travaux réalisés**

- Ajout du pare-feu applicatif Web ModSecurity avec les règles OWASP Core Rule
  Set.
- Configuration du WAF comme frontal vers Nginx.
- Préparation de la journalisation des événements et des règles d’exclusion
  nécessaires à l’application.

**Résultat / livrable**

- Service WAF et configuration ModSecurity/OWASP CRS.
- Chaîne d’accès configurée : client → WAF → Nginx → application.

**État :** réalisé.

### Jour 8 — Conteneurisation et assemblage Docker

**Travaux réalisés**

- Création et assemblage des images de l’application.
- Définition des services dans Docker Compose.
- Mise en réseau des conteneurs applicatifs, Nginx, du worker, du WAF et des
  services temps réel.
- Configuration des variables d’environnement et des dépendances entre
  services.

**Résultat / livrable**

- Environnement de déploiement conteneurisé avec Docker Compose.
- Architecture regroupant l’application backend, le worker, Nginx, le WAF et
  les services associés.

**État :** réalisé.

## 3. Synthèse des réalisations

| Domaine | Réalisation |
| --- | --- |
| Analyse | Analyse du besoin, acteurs, objectifs, règles et périmètre |
| Conception | Modèles UML et Merise de l’application et de ses données |
| Backend | API Laravel et fonctions métier principales |
| Serveur web | Configuration Nginx |
| Traitements asynchrones | Worker de file d’attente |
| Protection applicative | WAF ModSecurity avec OWASP CRS |
| Déploiement | Conteneurisation et orchestration par Docker Compose |

## 4. Architecture technique récapitulative

Le déploiement Docker Compose du projet organise notamment les composants
suivants :

- **Application Laravel/PHP-FPM** : exécution de l’API backend.
- **Worker Laravel** : traitement des tâches asynchrones de la file d’attente.
- **Reverb** : diffusion des événements temps réel.
- **Nginx** : serveur web et distribution du frontend; relais vers l’application.
- **WAF ModSecurity/OWASP CRS** : filtrage en frontal du serveur web.
- **LiveKit** : service de communication temps réel prévu par la configuration.
- **PostgreSQL** : base de données configurée comme service externe à la
  composition Docker actuelle.

## 5. Bilan

Les travaux déclarés couvrent le cycle de réalisation depuis l’étude du besoin
jusqu’à la préparation d’un environnement d’exécution conteneurisé. Le projet
dispose d’une analyse fonctionnelle, de modèles de conception, d’un backend et
d’une architecture d’exécution intégrant serveur web, traitements asynchrones
et filtrage WAF.

Les dates précises, le temps consacré à chaque tâche et les résultats détaillés
des campagnes de tests ne sont pas inclus dans les informations fournies. Ils
peuvent être ajoutés pour produire un compte rendu de suivi daté et mesurable.

## 6. Documents associés

- [Analyse du besoin](./analyse-du-besoin.md)
- [Diagramme de cas d’utilisation](./uml/01-cas-utilisation.puml)
- [Diagramme de classes](./uml/02-classes.puml)
- [Diagramme de séquence](./uml/03-sequence-offre-mission.puml)
- [MCD Merise](./uml/04-merise-mcd.puml)
- [MLD Merise](./uml/05-merise-mld.puml)

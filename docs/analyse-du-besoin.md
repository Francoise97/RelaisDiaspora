# Analyse du besoin — Relais Diaspora

## 1. Présentation du projet

Relais Diaspora est une application web installable (PWA) qui met en relation des
personnes vivant à l’étranger avec des intervenants présents dans leur pays
d’origine. Le client décrit un besoin local — course, service, surveillance d’une
maison ou suivi de chantier — puis compare les offres proposées par les
intervenants et peut suivre l’exécution de la mission.

Le service vise à rendre ces échanges plus fiables en protégeant les coordonnées
personnelles, en conservant les échanges dans l’application et en conditionnant le
versement final à des confirmations des deux parties.

## 2. Problématique

Une personne éloignée de son lieu d’origine peut difficilement vérifier qui
réalisera une tâche, comparer des propositions, suivre l’avancement et confirmer
que le service a été exécuté. Les arrangements informels exposent aussi les
participants au partage prématuré de coordonnées, aux malentendus sur le prix ou
les délais, et aux désaccords concernant la livraison ou le paiement.

Le projet répond à la question suivante :

> Comment permettre à un client de confier et de suivre à distance une mission
> locale, tout en comparant des offres, en protégeant les participants et en
> encadrant le règlement ?

## 3. Objectifs

- Permettre au client de publier une demande décrivant clairement le service
  attendu, le lieu, le budget et le délai souhaité.
- Permettre aux intervenants de consulter les demandes publiées et de proposer
  une offre avec prix, délai et message.
- Donner au client les moyens de comparer les offres reçues et d’en choisir une.
- Créer une mission à partir de l’offre acceptée et permettre d’en suivre les
  étapes et les preuves.
- Garder les échanges dans l’application et limiter la divulgation des
  coordonnées personnelles.
- Encadrer le paiement par des états contrôlés, des confirmations et une
  procédure de traitement des litiges.
- Donner aux responsables autorisés un espace pour consulter les alertes et
  traiter les litiges.

## 4. Parties prenantes et profils

| Profil | Besoins principaux | Droits et responsabilités |
| --- | --- | --- |
| Client (diaspora) | Publier une demande, comparer les offres, suivre la mission et confirmer la livraison. | Accède aux offres de ses demandes et aux informations de ses missions. |
| Intervenant (au pays) | Trouver des demandes pertinentes, envoyer une proposition et rendre compte de l’avancement. | Propose une offre avec un compte validé; intervient sur les missions qui lui sont attribuées. |
| Responsable de modération | Examiner les alertes et les litiges, puis appliquer une décision. | Accès aux fonctions de modération selon les autorisations du backend. |
| Administrateur | Administrer le service et exercer les fonctions d’administration autorisées. | Le rôle est présent dans le modèle; les fonctions d’administration générales doivent être précisées. |
| Prestataire de paiement (PSP) | Transmettre le résultat du traitement d’un paiement. | Communique avec le backend par webhook signé. L’intégration observée est simulée. |

## 5. Périmètre fonctionnel

### Inclus dans le parcours actuel

1. **Compte et authentification**
   - Inscription et connexion.
   - Authentification par jeton pour les routes privées.
   - Rôles client, intervenant, responsable et administrateur.
   - État du compte intervenant pris en compte avant l’envoi d’une offre.

2. **Demandes et propositions**
   - Consultation des demandes publiées.
   - Publication d’une demande par un client.
   - Consultation du détail d’une demande.
   - Envoi par un intervenant d’une offre comportant un prix, un délai proposé
     et un message facultatif.
   - Consultation par le client des offres reçues et choix d’une offre.

3. **Mission et communication**
   - Création d’une mission après acceptation d’une offre.
   - Consultation et mise à jour des étapes d’une mission.
   - Ajout de photos de preuve et contrôle de leur accès.
   - Messagerie liée à la mission et détection de coordonnées interdites.

4. **Paiement et modération**
   - Initiation d’un paiement pour une mission attribuée.
   - Traitement des transitions de paiement via webhook et journalisation des
     écritures.
   - Confirmation de la livraison et confirmation du versement.
   - Ouverture et résolution d’un litige dans les états prévus.
   - Consultation et mise à jour des alertes par les profils autorisés.

### Hors périmètre confirmé ou à préciser

- Connexion directe à un prestataire de paiement de production : le backend
  observé utilise un simulateur et un webhook.
- Appels audio ou vidéo entre les participants.
- Délais automatiques de résolution d’un litige (par exemple une règle de 72 h).
- Fonctions d’administration générales non décrites par les routes actuelles.
- Validation complète des intervenants par l’interface de modération : l’écran
  frontend l’évoque, mais la route correspondante n’apparaît pas dans les routes
  API actuelles.
- Exigences de volume, disponibilité, conservation des données et niveaux de
  service : à fixer avant le déploiement.

## 6. Besoins fonctionnels détaillés

| ID | Besoin | Acteur | Critère d’acceptation |
| --- | --- | --- | --- |
| BF-01 | Créer un compte et se connecter avec ses identifiants. | Client, intervenant, responsable, administrateur | Les identifiants invalides sont refusés; les routes privées exigent une authentification. |
| BF-02 | Publier une demande catégorisée avec un titre, une description, un lieu, un budget facultatif et un délai souhaité. | Client | La demande est enregistrée et apparaît dans la liste des demandes accessibles. |
| BF-03 | Exiger un délai souhaité valide et futur lors de la publication. | Client | Une date absente, invalide ou passée est rejetée par l’API. |
| BF-04 | Parcourir et consulter les demandes publiées. | Intervenant | L’intervenant peut voir les informations nécessaires pour décider s’il soumet une offre. |
| BF-05 | Soumettre une offre avec un prix, un délai proposé et un message facultatif. | Intervenant | L’offre est refusée si le compte intervenant n’est pas validé ou si son prix dépasse le budget plafond. |
| BF-06 | Empêcher plusieurs offres du même intervenant pour une même demande. | Intervenant, système | Une seule offre par couple demande/intervenant est enregistrée. |
| BF-07 | Afficher au client les offres de sa demande, avec le pseudonyme, le prix, le délai et le message. | Client | Un autre client ne peut pas consulter ces offres. |
| BF-08 | Accepter une offre et attribuer la mission. | Client | Une seule offre est acceptée; les autres offres proposées sont refusées et une mission est créée de façon atomique. |
| BF-09 | Suivre une mission par ses étapes et consulter ses preuves selon les droits d’accès. | Client, intervenant | Seuls les participants autorisés peuvent consulter la mission et ses éléments privés. |
| BF-10 | Communiquer dans le contexte d’une mission. | Client, intervenant | Les messages sont liés à la mission; les tentatives de partage de contacts interdits peuvent être bloquées et signalées. |
| BF-11 | Initier et suivre un paiement associé à une mission. | Client, système, PSP | Les transitions non autorisées sont refusées; les webhooks dupliqués sont traités de manière idempotente. |
| BF-12 | Confirmer la livraison puis le versement selon le rôle et les codes attendus. | Client, intervenant | La clôture nécessite les confirmations prévues; chaque participant ne peut réaliser que l’action qui lui est autorisée. |
| BF-13 | Ouvrir un litige pendant les états de paiement autorisés et le faire résoudre. | Client ou intervenant, responsable | Le motif est enregistré; seul un responsable autorisé peut résoudre le litige. |
| BF-14 | Consulter et traiter les alertes de modération. | Responsable, administrateur autorisé | L’accès aux alertes est restreint aux rôles autorisés. |

## 7. Règles de gestion

1. Une demande appartient à un client et possède un type parmi course, service,
   maison et construction.
2. Le délai souhaité d’une nouvelle demande doit être postérieur à l’instant de
   soumission; le frontend et le backend doivent appliquer la même règle.
3. Un intervenant ne peut proposer qu’une offre par demande. Le prix proposé ne
   peut pas dépasser le budget plafond lorsqu’il est défini.
4. Seul le client propriétaire de la demande peut consulter les offres et en
   accepter une.
5. L’acceptation d’une offre attribue la demande à une mission unique et refuse
   les autres offres encore proposées.
6. Les données privées, les photos et les échanges sont accessibles uniquement
   aux participants autorisés et aux rôles habilités.
7. Le paiement suit une machine à états; un webhook doit être signé et son
   traitement doit être idempotent.
8. La livraison et le versement sont confirmés selon des actions distinctes du
   client et de l’intervenant.
9. Un litige ne peut être ouvert que dans les états prévus par le système; sa
   résolution clôture le paiement et met à jour la mission.
10. Les tentatives de partage direct de coordonnées dans les champs surveillés
    peuvent être bloquées et générer une alerte.

## 8. Exigences non fonctionnelles

Les éléments ci-dessous décrivent les attentes à maintenir ou à confirmer avant
la mise en production :

- **Sécurité** : authentification sur les opérations privées, contrôle des rôles
  et de la propriété des ressources, validation serveur, limitation de débit
  pour les opérations sensibles et protection des secrets de configuration.
- **Confidentialité** : ne pas exposer les courriels et numéros de téléphone
  dans les réponses publiques; limiter la visibilité des adresses exactes et
  des preuves aux personnes concernées.
- **Intégrité financière** : transactions atomiques lors de l’acceptation et des
  changements de paiement; journal d’écritures non modifiable; déduplication des
  événements PSP.
- **Ergonomie** : interface en français, parcours compréhensible sur mobile et
  ordinateur, erreurs explicites et états de chargement/confirmation visibles.
- **Disponibilité et continuité** : sauvegardes, surveillance, stratégie de
  reprise et objectifs de disponibilité à définir avec l’exploitant.
- **Maintenabilité** : contrat API cohérent avec le frontend, documentation et
  tests couvrant les règles métier principales.

## 9. Parcours métier nominal

1. Le client crée un compte et se connecte.
2. Il publie une demande avec le lieu, le contenu, le budget éventuel et un délai
   souhaité futur.
3. Les intervenants consultent les demandes publiées et soumettent leurs offres.
4. Le client ouvre sa demande, compare les propositions et en accepte une.
5. Le système attribue la mission à l’intervenant retenu et refuse les autres
   offres en attente.
6. L’intervenant exécute la mission, publie des étapes et des preuves; les
   participants échangent dans la messagerie de la mission.
7. Le client initie le paiement. Le backend enregistre le résultat du paiement
   et applique la transition autorisée.
8. Le client confirme la livraison; l’intervenant confirme la réception du
   versement. Le système clôture le paiement.
9. En cas de désaccord, un participant ouvre un litige et un responsable
   habilité le résout.

## 10. Priorisation

### Priorité 1 — Parcours cœur

- Authentification et contrôle des accès.
- Publication des demandes, offres, consultation et acceptation.
- Création et suivi de mission.
- Protection des informations privées.

### Priorité 2 — Confiance et règlement

- Messagerie et détection des coordonnées.
- Paiement à états contrôlés et confirmations distinctes.
- Alertes et gestion des litiges.

### Priorité 3 — Préparation à l’exploitation

- Connexion à un PSP réel et rapprochement des paiements.
- Validation des intervenants complète et documentée.
- Politique de support, délais de résolution, journalisation, sauvegardes et
  indicateurs opérationnels.
- Définition des exigences de performance, disponibilité et conservation.

## 11. Points de vigilance identifiés dans le dépôt

- Le champ `delai_souhaite` est déclaré nullable dans la migration des demandes,
  tandis que la validation API actuelle l’exige. Il faut harmoniser la
  migration, les données existantes et la règle métier.
- Le dépôt contient des migrations historiques créant des tables en anglais en
  parallèle du modèle métier français. Une migration de base de données peut
  échouer sur une table déjà créée; consolider ou isoler les migrations avant
  une installation neuve et la mise en production.
- La documentation frontend référence certaines routes qui ne figurent pas
  dans le contrat API observé. Mettre à jour la documentation pour décrire le
  détail d’une demande, qui contient les offres autorisées, et vérifier les
  routes de mission/paiement.
- L’écran de modération mentionne la validation des intervenants, mais aucune
  route correspondante n’est déclarée dans `backend/routes/api.php`. Cette
  fonction doit être implémentée ou retirée du périmètre de la version.
- Les identifiants de démonstration et la simulation de paiement ne doivent pas
  être réutilisés tels quels en production.

## 12. Hypothèses et décisions à confirmer

- Les pays, devises, langues et règles de conversion applicables au lancement.
- Les modes de paiement, frais, commissions, remboursements et responsabilité
  de chaque partie.
- La méthode de vérification des intervenants et les pièces exigées.
- Les durées de conservation des conversations, pièces et données de paiement.
- Le processus de support et les délais de traitement des litiges.
- La portée effective des rôles « responsable » et « administrateur ».
- Les conditions de fermeture, annulation et expiration d’une demande ou d’une
  offre.

## 13. Diagrammes associés

- [Cas d’utilisation](./uml/01-cas-utilisation.puml)
- [Diagramme de classes](./uml/02-classes.puml)
- [Séquence offre et mission](./uml/03-sequence-offre-mission.puml)
- [MCD Merise](./uml/04-merise-mcd.puml)
- [MLD Merise](./uml/05-merise-mld.puml)

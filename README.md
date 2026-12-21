\# Relais Diaspora



\*\*Relais Diaspora\*\* est une application web progressive (PWA) qui permet à une personne de la diaspora de confier une mission au pays (course, service, maison vide, suivi de chantier), d'en suivre chaque étape avec preuves, et de la payer en confiance — \*\*sans jamais échanger de contacts personnels\*\*.



> \*« Depuis l'étranger, agir au pays. »\*



\---



\## Pour qui ?



\- \*\*Client diaspora\*\* : publie une demande, reçoit des offres, choisit un intervenant, suit la mission et confirme la livraison.

\- \*\*Intervenant\*\* (livreur, prestataire, gardien) : consulte les demandes, envoie des offres, exécute les étapes avec preuves photo.

\- \*\*Responsable plateforme\*\* : valide les intervenants, traite les alertes et les litiges.

\- \*\*Administrateur\*\* : gère les rôles, les utilisateurs, les statistiques.



\---



\## Le problème résolu



| Aujourd'hui | Risque | Réponse de Relais Diaspora |

|---|---|---|

| Un proche sert d'intermédiaire | Dépendance, malentendus | Intervenants inscrits et validés, offres comparables |

| Nouvelles par appels et messages dispersés | Aucune preuve, aucun historique | Étapes horodatées, photos, reçu, code de remise |

| Argent envoyé avant le travail | Mission non faite, montant contesté | Fonds bloqués puis libérés après confirmation |

| Numéros échangés librement | Harcèlement, transaction hors plateforme | Chat et appels intégrés, contacts masqués et détectés |

| Aucun arbitre | Conflit sans issue | Litige traité par un responsable, décision tracée |



\---



\## Stack technique



| Couche | Technologie |

|---|---|

| \*\*Frontend\*\* | React 19, TypeScript, Vite, Tailwind CSS v4, React Router, TanStack Query, axios, vite-plugin-pwa |

| \*\*Backend\*\* | PHP 8.4, Laravel 13, Sanctum, Laravel Reverb (WebSocket), files Laravel sur Redis |

| \*\*Base de données\*\* | PostgreSQL 18 |

| \*\*Cache / files\*\* | Redis 7 |

| \*\*Appels audio\*\* | LiveKit (WebRTC) + SDK JS `livekit-client` |

| \*\*Conteneurs\*\* | Docker Compose : app, queue, reverb, nginx, waf (ModSecurity CRS), livekit, db, redis |

| \*\*Tests\*\* | Vitest + Testing Library (163 tests), Playwright (parcours E2E) |

| \*\*Qualité\*\* | Lighthouse, ESLint, TypeScript strict |
# Relais Diaspora

**Relais Diaspora** est une application web progressive (PWA) qui permet à une personne de la diaspora de confier une mission au pays (course, service, maison vide, suivi de chantier), d'en suivre chaque étape avec preuves, et de la payer en confiance — **sans jamais échanger de contacts personnels**.

> *« Depuis l'étranger, agir au pays. »*

---

## Pour qui ?

- **Client diaspora** : publie une demande, reçoit des offres, choisit un intervenant, suit la mission et confirme la livraison.
- **Intervenant** (livreur, prestataire, gardien) : consulte les demandes, envoie des offres, exécute les étapes avec preuves photo.
- **Responsable plateforme** : valide les intervenants, traite les alertes et les litiges.
- **Administrateur** : gère les rôles, les utilisateurs, les statistiques.

---

## Le problème résolu

| Aujourd'hui | Risque | Réponse de Relais Diaspora |
|---|---|---|
| Un proche sert d'intermédiaire | Dépendance, malentendus | Intervenants inscrits et validés, offres comparables |
| Nouvelles par appels et messages dispersés | Aucune preuve, aucun historique | Étapes horodatées, photos, reçu, code de remise |
| Argent envoyé avant le travail | Mission non faite, montant contesté | Fonds bloqués puis libérés après confirmation |
| Numéros échangés librement | Harcèlement, transaction hors plateforme | Chat et appels intégrés, contacts masqués et détectés |
| Aucun arbitre | Conflit sans issue | Litige traité par un responsable, décision tracée |

---

## Stack technique

| Couche | Technologie |
|---|---|
| **Frontend** | React 19, TypeScript, Vite, Tailwind CSS v4, React Router, TanStack Query, axios, vite-plugin-pwa |
| **Backend** | PHP 8.4, Laravel 13, Sanctum, Laravel Reverb (WebSocket), files Laravel sur Redis |
| **Base de données** | PostgreSQL 18 |
| **Cache / files** | Redis 7 |
| **Appels audio** | LiveKit (WebRTC) + SDK JS `livekit-client` |
| **Conteneurs** | Docker Compose : app, queue, reverb, nginx, waf (ModSecurity CRS), livekit, db, redis |
| **Tests** | Vitest + Testing Library (163 tests), Playwright (parcours E2E) |
| **Qualité** | Lighthouse, ESLint, TypeScript strict |

---

## Architecture# Relais Diaspora

**Relais Diaspora** est une application web progressive (PWA) qui permet à une personne de la diaspora de confier une mission au pays (course, service, maison vide, suivi de chantier), d'en suivre chaque étape avec preuves, et de la payer en confiance — **sans jamais échanger de contacts personnels**.

> *« Depuis l'étranger, agir au pays. »*

---

## Pour qui ?

- **Client diaspora** : publie une demande, reçoit des offres, choisit un intervenant, suit la mission et confirme la livraison.
- **Intervenant** (livreur, prestataire, gardien) : consulte les demandes, envoie des offres, exécute les étapes avec preuves photo.
- **Responsable plateforme** : valide les intervenants, traite les alertes et les litiges.
- **Administrateur** : gère les rôles, les utilisateurs, les statistiques.

---

## Le problème résolu

| Aujourd'hui | Risque | Réponse de Relais Diaspora |
|---|---|---|
| Un proche sert d'intermédiaire | Dépendance, malentendus | Intervenants inscrits et validés, offres comparables |
| Nouvelles par appels et messages dispersés | Aucune preuve, aucun historique | Étapes horodatées, photos, reçu, code de remise |
| Argent envoyé avant le travail | Mission non faite, montant contesté | Fonds bloqués puis libérés après confirmation |
| Numéros échangés librement | Harcèlement, transaction hors plateforme | Chat et appels intégrés, contacts masqués et détectés |
| Aucun arbitre | Conflit sans issue | Litige traité par un responsable, décision tracée |

---

## Stack technique

| Couche | Technologie |
|---|---|
| **Frontend** | React 19, TypeScript, Vite, Tailwind CSS v4, React Router, TanStack Query, axios, vite-plugin-pwa |
| **Backend** | PHP 8.4, Laravel 13, Sanctum, Laravel Reverb (WebSocket), files Laravel sur Redis |
| **Base de données** | PostgreSQL 18 |
| **Cache / files** | Redis 7 |
| **Appels audio** | LiveKit (WebRTC) + SDK JS `livekit-client` |
| **Conteneurs** | Docker Compose : app, queue, reverb, nginx, waf (ModSecurity CRS), livekit, db, redis |
| **Tests** | Vitest + Testing Library (163 tests), Playwright (parcours E2E) |
| **Qualité** | Lighthouse, ESLint, TypeScript strict |

---

## Architecture



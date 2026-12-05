# Relais Diaspora : frontend

Application web installable (PWA) qui permet à une personne de la diaspora de confier une course,
un service ou un suivi de chantier à un intervenant au pays, avec des contacts masqués et un
paiement libéré après double confirmation.

Le frontend ne parle au backend Laravel que par l'API `/api/v1`.

## Technologies

React 19, TypeScript, Vite, Tailwind CSS v4, React Router, TanStack React Query, axios,
vite-plugin-pwa. Tests : Vitest + Testing Library (unitaires), Playwright (parcours).

## Prérequis

- Node.js 20 ou plus
- Le backend lancé (`docker compose up -d` à la racine du dépôt, API sur `http://localhost:8080`)

## Installation

```bash
cd frontend
npm install
```

Créer un fichier `frontend/.env` (jamais envoyé sur GitHub) avec l'adresse de l'API :

```
VITE_API_URL=http://localhost:8080/api/v1
```

Sans ce fichier, l'adresse par défaut est `http://localhost:8000/api/v1`.

## Commandes

| Commande | Rôle |
| --- | --- |
| `npm run dev` | Serveur de développement sur http://localhost:5173 |
| `npm run build` | Vérification TypeScript + build de production |
| `npm run preview` | Sert le build de production sur http://localhost:4173 |
| `npm test` | Tests unitaires (Vitest) |
| `npm run e2e` | Tests de parcours (Playwright), site et backend lancés |

Première utilisation de Playwright : `npx playwright install chromium`.

## Comptes de démonstration

| Profil | E-mail | Mot de passe |
| --- | --- | --- |
| Client | test@example.com | password |
| Intervenant | interv@demo.fr | password123 |
| Responsable | resp@demo.fr | password123 |

Les deux derniers se créent avec `php artisan tinker` (voir la documentation du backend).

## Structure

```
src/
  api/         client axios (jeton Bearer) et fonctions d'appel à l'API
  components/  Layout, ProtectedRoute, PaymentPanel, OffersPanel, composants d'interface
  context/     AuthContext : utilisateur connecté
  lib/         types et règles métier pures (payment.ts : qui peut agir sur un paiement)
  pages/       Home, Login, Requests, NewRequest, RequestDetail, Mission, Moderation
  test/        configuration des tests
e2e/           parcours Playwright
```

## Profils et écrans

- **Client** : publie une demande, reçoit des offres, en choisit une, suit la mission, initie le
  paiement et confirme la livraison.
- **Intervenant** : consulte les demandes, envoie des offres, exécute les étapes de la mission,
  confirme la réception des fonds puis clôture.
- **Responsable** : espace Modération (alertes et litiges, validation des intervenants).

## Paiement : double confirmation

À chaque état du paiement, une seule personne peut agir (`src/lib/payment.ts`) :

| État | Qui agit | Action |
| --- | --- | --- |
| `attente_fonds` | intervenant | Confirmer la réception des fonds |
| `sequestre` | client | Confirmer la livraison |
| `attente_confirmation` | intervenant | Confirmer et clôturer |

Le frontend n'affiche que le bouton autorisé. Le backend (`PaymentStateMachine`) refuse toute
transition interdite.

## Qualité

Résultats mesurés le 5 décembre 2026 :

- Vitest : 8 tests réussis
- Playwright : 3 tests réussis, 1 en attente de routes backend
- Lighthouse (build de production, mobile) : Performance 99, Accessibilité 100,
  Bonnes pratiques 100, SEO 91

## Limites connues

- Routes backend attendues : `GET /requests/{id}/offers`, `GET /missions/{id}`,
  `GET /missions/{id}/payment`.
- Pas encore réalisés : code de livraison, photos de preuve datées, appel audio, gestion du
  litige de 72 h, barre de navigation mobile.
- Le jeton est conservé dans `localStorage` (clé `rd-token`).

## Usage de l'IA

Un assistant IA a aidé à générer le squelette du frontend, les tests et la documentation. Le code
a été installé, lancé, testé et relu par l'autrice. Détail dans le rapport.

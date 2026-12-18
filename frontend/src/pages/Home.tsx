import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const steps = [
  {
    n: 1,
    title: 'Publier',
    desc: "Décrivez votre mission depuis l'étranger en moins de 3 minutes.",
  },
  {
    n: 2,
    title: 'Choisir',
    desc: "Comparez les offres d'intervenants validés et choisissez la meilleure.",
  },
  {
    n: 3,
    title: 'Suivre',
    desc: 'Suivez chaque étape avec photos et preuves horodatées.',
  },
  {
    n: 4,
    title: 'Confirmer',
    desc: "Le paiement n'est libéré qu'après votre code de remise à usage unique.",
  },
]

const missionTypes = [
  {
    icon: 'shopping_cart',
    title: 'Courses',
    desc: "Liste d'articles, budget plafond, lieu de livraison, reçu d'achat.",
  },
  {
    icon: 'assignment',
    title: 'Services',
    desc: 'Démarches administratives, rendez-vous, compte rendu.',
  },
  {
    icon: 'home',
    title: 'Maison vide',
    desc: 'Surveillance, période, rapport avec photos. Adresse révélée après choix.',
  },
  {
    icon: 'construction',
    title: 'Construction',
    desc: 'Description, devis, preuves photo datées, paiement par jalon.',
  },
]

const trustPoints = [
  {
    icon: 'visibility_off',
    title: 'Contacts masqués',
    desc: 'Aucun numéro ni e-mail visible. Chat et appels intégrés, coordonnées détectées côté serveur.',
  },
  {
    icon: 'lock',
    title: 'Fonds bloqués',
    desc: "Le paiement reste en séquestre jusqu'à confirmation de la réception.",
  },
  {
    icon: 'verified',
    title: 'Intervenants validés',
    desc: 'Chaque intervenant est vérifié par un responsable avant de proposer ses services.',
  },
  {
    icon: 'gavel',
    title: 'Litiges arbitrés',
    desc: 'Un responsable tranche et sa décision est tracée.',
  },
]

const personas = [
  {
    role: 'Client diaspora',
    name: 'Akouvi, Montréal',
    quote:
      "Je commande les provisions pour ma mère à Lomé, je suis chaque étape avec photos et je ne donne mon numéro à personne.",
  },
  {
    role: 'Intervenant',
    name: 'Koffi, livreur à Lomé',
    quote:
      'Je reçois des missions régulières, le paiement est bloqué avant le départ et je sais que je serai payé si la livraison est confirmée.',
  },
  {
    role: 'Responsable plateforme',
    name: 'Équipe Relais',
    quote:
      'Je valide les intervenants, je traite les alertes et les litiges ; chaque décision est tracée.',
  },
  {
    role: 'Administrateur',
    name: 'Back-office',
    quote:
      'Je gère les rôles et les paramètres sans jamais exposer les coordonnées personnelles.',
  },
]

export default function Home() {
  const { user } = useAuth()
  const ctaLink = user ? '/requests/new' : '/login'
  const ctaLabel = user ? 'Publier une demande' : 'Commencer'

  return (
    <div className="space-y-12 rounded-3xl border border-white/70 bg-white/85 p-6 shadow-lg backdrop-blur-md md:space-y-16 md:p-10">
      {/* Hero */}
      <section className="mx-auto max-w-3xl text-center">
        <div className="rounded-2xl border border-brand-100 bg-gradient-to-br from-brand-50/90 via-white/85 to-white/90 p-6 shadow-sm md:p-10">
          <p className="text-sm font-semibold uppercase tracking-wide text-brand-700">
            Depuis l'étranger, agir au pays
          </p>
          <h1 className="mt-3 text-4xl font-extrabold leading-tight md:text-5xl">
            Organisez une mission en toute confiance.
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-ink/90">
            Course, service, maison à surveiller ou suivi de chantier : vos contacts restent
            privés et le paiement n'est libéré qu'après votre confirmation.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              to={ctaLink}
              className="inline-block rounded-xl bg-brand-600 px-6 py-3 font-semibold text-white shadow-sm transition hover:bg-brand-700"
            >
              {ctaLabel}
            </Link>
            <Link
              to={user ? '/requests' : '/login'}
              className="inline-block rounded-xl border border-brand-100 bg-white/90 px-6 py-3 font-semibold text-brand-700 transition hover:bg-brand-50"
            >
              {user ? 'Voir les demandes' : 'Se connecter'}
            </Link>
          </div>
        </div>
      </section>

      {/* Comment ça marche */}
      <section>
        <h2 className="text-2xl font-extrabold md:text-3xl">Comment ça marche</h2>
        <p className="mt-2 max-w-2xl text-ink/80">
          Quatre étapes, de la publication à la confirmation de réception.
        </p>
        <ol className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((s) => (
            <li
              key={s.n}
              className="rounded-2xl border border-brand-100 bg-white/95 p-5 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-brand-500 hover:shadow-md"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-600 text-lg font-extrabold text-white">
                {s.n}
              </span>
              <p className="mt-3 font-bold">{s.title}</p>
              <p className="mt-1 text-sm text-ink/80">{s.desc}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Types de missions */}
      <section>
        <h2 className="text-2xl font-extrabold md:text-3xl">Quatre types de missions</h2>
        <p className="mt-2 max-w-2xl text-ink/80">
          Un seul moteur de demandes, adapté à chaque besoin.
        </p>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {missionTypes.map((m) => (
            <div
              key={m.title}
              className="rounded-2xl border border-brand-100 bg-white/95 p-5 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-brand-300 hover:shadow-md"
            >
              <span
                className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-brand-50 text-brand-700"
                aria-hidden="true"
              >
                <span className="material-symbols-rounded text-2xl leading-none">
                  {m.icon}
                </span>
              </span>
              <h3 className="font-bold">{m.title}</h3>
              <p className="mt-1 text-sm text-ink/80">{m.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Confiance */}
      <section>
        <h2 className="text-2xl font-extrabold md:text-3xl">La confiance par défaut</h2>
        <p className="mt-2 max-w-2xl text-ink/80">
          Ce qui protège le client, l'intervenant et la plateforme.
        </p>
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {trustPoints.map((t) => (
            <div
              key={t.title}
              className="flex gap-4 rounded-2xl border border-brand-100 bg-white/95 p-5 shadow-sm transition duration-200 hover:border-brand-300 hover:shadow-md"
            >
              <span
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700"
                aria-hidden="true"
              >
                <span className="material-symbols-rounded text-2xl leading-none">
                  {t.icon}
                </span>
              </span>
              <div>
                <h3 className="font-bold">{t.title}</h3>
                <p className="mt-1 text-sm text-ink/80">{t.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Phrases concrètes par rôle */}
      <section>
        <h2 className="text-2xl font-extrabold md:text-3xl">
          Des phrases concrètes, par rôle
        </h2>
        <p className="mt-2 max-w-2xl text-ink/80">
          Ce que chaque personne peut dire de la plateforme.
        </p>
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {personas.map((p) => (
            <blockquote
              key={p.role}
              className="rounded-2xl border border-brand-100 bg-white/95 p-5 shadow-sm"
            >
              <span className="inline-block rounded-full bg-brand-50 px-3 py-1 text-xs font-bold uppercase tracking-wide text-brand-700">
                {p.role}
              </span>
              <p className="mt-3 text-ink/90">« {p.quote} »</p>
              <footer className="mt-3 text-sm font-semibold text-ink/70">
                — {p.name}
              </footer>
            </blockquote>
          ))}
        </div>
      </section>

      {/* CTA final */}
      <section className="rounded-3xl bg-brand-700 p-8 text-center text-white shadow-lg md:p-10">
        <h2 className="text-2xl font-extrabold md:text-3xl">
          Prêt à confier une mission au pays ?
        </h2>
        <p className="mx-auto mt-2 max-w-xl text-white/90">
          Publiez votre demande en moins de 3 minutes. Aucun numéro échangé, paiement
          libéré après confirmation.
        </p>
        <Link
          to={ctaLink}
          className="mt-6 inline-block rounded-xl bg-white px-6 py-3 font-semibold text-brand-700 shadow-sm transition hover:bg-brand-50"
        >
          {ctaLabel}
        </Link>
      </section>
    </div>
  )
}
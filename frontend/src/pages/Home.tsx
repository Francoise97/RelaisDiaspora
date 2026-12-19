import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const steps = [
  {
    n: 1,
    title: 'Publiez',
    tag: 'En 3 minutes',
    desc: "Décrivez votre besoin depuis votre téléphone : courses, service, maison ou chantier.",
  },
  {
    n: 2,
    title: 'Choisissez',
    tag: 'Offres transparentes',
    desc: 'Comparez les propositions des intervenants vérifiés et retenez celle qui vous convient.',
  },
  {
    n: 3,
    title: 'Suivez',
    tag: 'Photos à l’appui',
    desc: 'Recevez des nouvelles à chaque étape, avec photos et détails horodatés.',
  },
  {
    n: 4,
    title: 'Validez',
    tag: 'Code personnel',
    desc: 'Confirmez la réception avec votre code : le paiement est alors débloqué.',
  },
]

const missionTypes = [
  {
    icon: 'shopping_cart',
    title: 'Courses',
    desc: "Achetez et faites livrer vos courses avec un budget fixé à l'avance et un reçu justificatif.",
    tags: ['Budget fixé', 'Reçu fourni'],
    accent: 'border-t-amber-400',
    iconBg: 'bg-amber-50 text-amber-700',
  },
  {
    icon: 'assignment',
    title: 'Services',
    desc: 'Démarches administratives, rendez-vous médicaux ou assistance ponctuelle avec compte rendu.',
    tags: ['Rendez-vous', 'Compte rendu'],
    accent: 'border-t-sky-400',
    iconBg: 'bg-sky-50 text-sky-700',
  },
  {
    icon: 'home',
    title: 'Maison vide',
    desc: "Faites surveiller votre maison pendant votre absence et recevez un rapport photo. L'adresse reste privée jusqu'à votre choix.",
    tags: ['Adresse privée', 'Rapport photo'],
    accent: 'border-t-emerald-400',
    iconBg: 'bg-emerald-50 text-emerald-700',
  },
  {
    icon: 'construction',
    title: 'Construction',
    desc: "Suivez l'avancée de vos travaux avec devis, photos datées et paiement par étapes.",
    tags: ['Devis clair', 'Paiement par étape'],
    accent: 'border-t-orange-400',
    iconBg: 'bg-orange-50 text-orange-700',
  },
]

const trustPoints = [
  {
    icon: 'visibility_off',
    title: 'Coordonnées protégées',
    badge: 'Automatique',
    desc: 'Aucun numéro ni e-mail visible. Chat et appels intégrés, coordonnées détectées côté serveur.',
  },
  {
    icon: 'lock',
    title: 'Paiement sécurisé',
    badge: 'Fonds bloqués',
    desc: "Le paiement reste bloqué jusqu'à confirmation de la réception par le client.",
  },
  {
    icon: 'verified_user',
    title: 'Intervenants vérifiés',
    badge: 'Validation humaine',
    desc: 'Chaque intervenant est vérifié par un responsable avant de proposer ses services.',
  },
  {
    icon: 'gavel',
    title: 'Litiges arbitrés',
    badge: 'Décision tracée',
    desc: 'Un responsable examine les preuves, tranche et consigne sa décision.',
  },
]

const comparison = [
  {
    today: "Un proche sert d'intermédiaire",
    risk: 'Dépendance et malentendus',
    solution: 'Des intervenants vérifiés et des offres faciles à comparer.',
  },
  {
    today: 'Nouvelles par appels et messages dispersés',
    risk: 'Aucune preuve, aucun historique',
    solution: 'Chaque étape est datée, illustrée et conservée avec le reçu.',
  },
  {
    today: "L'argent est envoyé avant le travail",
    risk: 'Mission non faite, montant contesté',
    solution: 'Le paiement est bloqué puis libéré après confirmation de réception.',
  },
  {
    today: 'Numéros échangés librement',
    risk: 'Harcèlement, transaction hors plateforme',
    solution: 'Chat et appels intégrés, coordonnées masquées et détectées.',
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
      'Je vérifie les intervenants, je traite les alertes et les litiges ; chaque décision est tracée.',
  },
  {
    role: 'Administrateur',
    name: 'Back-office',
    quote:
      'Je gère les rôles et les paramètres sans jamais exposer les coordonnées personnelles.',
  },
]

const stats = [
  { value: '405,8 Mds', label: 'FCFA reçus par le Togo en 2024' },
  { value: '4 services', label: 'Courses, services, maisons, chantiers' },
  { value: '3 min', label: 'pour confier une mission' },
  { value: '0 numéro', label: "échangé entre vous et l'intervenant" },
]

export default function Home() {
  const { user } = useAuth()
  const ctaLink = user ? '/requests/new' : '/login'
  const ctaLabel = user ? 'Publier ma demande' : 'Confier une mission'

  return (
    <div className="space-y-12 rounded-3xl border border-white/70 bg-white/90 p-6 shadow-xl backdrop-blur-md md:space-y-16 md:p-10">
      {/* Hero */}
      <section className="mx-auto max-w-4xl text-center">
        <div className="relative overflow-hidden rounded-3xl border border-brand-100 bg-gradient-to-br from-brand-50/95 via-white/90 to-amber-50/70 p-6 shadow-sm md:p-10">
          <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-brand-200/30 blur-2xl" />
          <div className="pointer-events-none absolute -bottom-16 -left-16 h-48 w-48 rounded-full bg-amber-200/30 blur-2xl" />

          <span className="relative inline-flex items-center gap-2 rounded-full border border-brand-200 bg-white/85 px-3 py-1 text-xs font-bold uppercase tracking-wide text-brand-700">
            <span className="h-2 w-2 rounded-full bg-brand-600" />
            Depuis l'étranger, le relais au pays
          </span>

          <h1 className="relative mt-4 text-4xl font-extrabold leading-tight tracking-tight md:text-5xl">
            Confiez vos missions au pays, en toute confiance.
          </h1>

          <p className="relative mx-auto mt-4 max-w-2xl text-lg text-ink/90">
            Courses, démarches, maison à surveiller ou suivi de chantier : confiez une tâche
            à un intervenant vérifié et suivez-la étape par étape. Le paiement n'est versé
            qu'après votre validation.
          </p>

          <div className="relative mt-6 flex flex-wrap justify-center gap-3">
            <Link
              to={ctaLink}
              className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-6 py-3 font-semibold text-white shadow-md transition hover:-translate-y-0.5 hover:bg-brand-700 hover:shadow-lg"
            >
              {ctaLabel}
              <span className="material-symbols-rounded text-lg">arrow_forward</span>
            </Link>
            <Link
              to={user ? '/requests' : '/login'}
              className="inline-block rounded-xl border border-brand-200 bg-white/95 px-6 py-3 font-semibold text-brand-700 transition hover:-translate-y-0.5 hover:bg-brand-50"
            >
              {user ? 'Voir les demandes' : 'Se connecter'}
            </Link>
          </div>

          <div className="relative mt-5 flex flex-wrap justify-center gap-2 text-xs font-semibold text-ink/75">
            <span className="rounded-full bg-white/80 px-3 py-1">✓ Coordonnées protégées</span>
            <span className="rounded-full bg-white/80 px-3 py-1">✓ Paiement sécurisé</span>
            <span className="rounded-full bg-white/80 px-3 py-1">✓ Preuves en photos</span>
          </div>

          <dl className="relative mt-8 grid grid-cols-2 gap-3 border-t border-brand-100 pt-5 md:grid-cols-4">
            {stats.map((s) => (
              <div key={s.label} className="rounded-xl bg-white/75 px-3 py-2 text-center">
                <dt className="text-lg font-extrabold tabular-nums text-brand-700">{s.value}</dt>
                <dd className="text-[11px] font-medium text-ink/70">{s.label}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Comment ça marche */}
      <section>
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="text-2xl font-extrabold md:text-3xl">Comment ça marche</h2>
            <p className="mt-2 max-w-2xl text-ink/80">
              De l'idée au paiement, chaque étape est claire et sécurisée.
            </p>
          </div>
        </div>

        <ol className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((s) => (
            <li
              key={s.n}
              className="group relative overflow-hidden rounded-2xl border border-brand-100 bg-white p-5 shadow-sm transition-all duration-200 hover:-translate-y-1.5 hover:border-brand-300 hover:shadow-lg"
            >
              <div className="absolute inset-x-0 top-0 h-1 bg-brand-500/80 transition group-hover:bg-brand-600" />
              <div className="flex items-center justify-between gap-2">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-600 text-lg font-extrabold text-white shadow-sm">
                  {s.n}
                </span>
                <span className="rounded-full bg-brand-50 px-2.5 py-1 text-[11px] font-bold text-brand-700">
                  {s.tag}
                </span>
              </div>
              <p className="mt-3 text-base font-extrabold">{s.title}</p>
              <p className="mt-1 text-sm text-ink/80">{s.desc}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Types de missions */}
      <section>
        <h2 className="text-2xl font-extrabold md:text-3xl">Quatre types de missions</h2>
        <p className="mt-2 max-w-2xl text-ink/80">
          Un parcours simple, adapté à chaque besoin au pays.
        </p>

        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {missionTypes.map((m) => (
            <article
              key={m.title}
              className={`flex flex-col rounded-2xl border border-brand-100 border-t-4 ${m.accent} bg-white p-5 shadow-sm transition-all duration-200 hover:-translate-y-1.5 hover:shadow-lg`}
            >
              <span
                className={`mb-3 flex h-12 w-12 items-center justify-center rounded-xl ${m.iconBg}`}
                aria-hidden="true"
              >
                <span className="material-symbols-rounded text-2xl leading-none">{m.icon}</span>
              </span>
              <h3 className="text-lg font-extrabold">{m.title}</h3>
              <p className="mt-1 flex-1 text-sm text-ink/80">{m.desc}</p>
              <div className="mt-4 flex flex-wrap gap-1.5">
                {m.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-brand-100 bg-brand-50/70 px-2.5 py-0.5 text-[11px] font-semibold text-brand-700"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Aujourd'hui vs Relais Diaspora */}
      <section>
        <h2 className="text-2xl font-extrabold md:text-3xl">Ce qui change avec Relais Diaspora</h2>
        <p className="mt-2 max-w-2xl text-ink/80">
          Fini les intermédiaires et les mauvaises surprises : gardez le contrôle à chaque étape.
        </p>

        <div className="mt-6 space-y-3">
          {comparison.map((row) => (
            <div
              key={row.today}
              className="grid gap-3 rounded-2xl border border-brand-100 bg-white/95 p-4 shadow-sm transition hover:border-brand-300 hover:shadow-md md:grid-cols-3 md:items-center"
            >
              <div className="rounded-xl bg-rose-50/80 px-3 py-2">
                <p className="text-[11px] font-bold uppercase tracking-wide text-rose-700">
                  Aujourd'hui
                </p>
                <p className="mt-0.5 text-sm font-semibold text-ink/90">{row.today}</p>
                <p className="text-xs text-ink/65">{row.risk}</p>
              </div>
              <div className="hidden justify-center text-brand-400 md:flex">
                <span className="material-symbols-rounded text-2xl">arrow_forward</span>
              </div>
              <div className="rounded-xl bg-emerald-50/80 px-3 py-2">
                <p className="text-[11px] font-bold uppercase tracking-wide text-emerald-700">
                  Avec Relais Diaspora
                </p>
                <p className="mt-0.5 text-sm font-semibold text-ink/90">{row.solution}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Confiance */}
      <section>
        <h2 className="text-2xl font-extrabold md:text-3xl">La confiance par défaut</h2>
        <p className="mt-2 max-w-2xl text-ink/80">
          Vos échanges et votre argent sont protégés du début à la fin.
        </p>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {trustPoints.map((t) => (
            <div
              key={t.title}
              className="flex gap-4 rounded-2xl border border-brand-100 bg-white p-5 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-brand-300 hover:shadow-md"
            >
              <span
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700"
                aria-hidden="true"
              >
                <span className="material-symbols-rounded text-2xl leading-none">{t.icon}</span>
              </span>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-extrabold">{t.title}</h3>
                  <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-amber-800">
                    {t.badge}
                  </span>
                </div>
                <p className="mt-1 text-sm text-ink/80">{t.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Phrases concrètes par rôle */}
      <section>
        <h2 className="text-2xl font-extrabold md:text-3xl">Des phrases concrètes, par rôle</h2>
        <p className="mt-2 max-w-2xl text-ink/80">
          Ce que chacun peut dire de son expérience sur la plateforme.
        </p>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {personas.map((p) => (
            <blockquote
              key={p.role}
              className="relative rounded-2xl border border-brand-100 bg-white p-5 pl-6 shadow-sm transition hover:border-brand-300 hover:shadow-md"
            >
              <span
                aria-hidden="true"
                className="absolute left-2 top-3 font-serif text-4xl leading-none text-brand-200"
              >
                “
              </span>
              <span className="inline-block rounded-full bg-brand-50 px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-brand-700">
                {p.role}
              </span>
              <p className="mt-3 text-ink/90">« {p.quote} »</p>
              <footer className="mt-4 flex items-center gap-2 text-sm font-semibold text-ink/70">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-brand-100 text-xs font-bold text-brand-700">
                  {p.name.charAt(0)}
                </span>
                — {p.name}
              </footer>
            </blockquote>
          ))}
        </div>
      </section>

      {/* CTA final */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-brand-700 via-brand-600 to-brand-700 p-8 text-center text-white shadow-xl md:p-10">
        <div className="pointer-events-none absolute -left-10 top-0 h-32 w-32 rounded-full bg-white/10 blur-xl" />
        <div className="pointer-events-none absolute -right-10 bottom-0 h-32 w-32 rounded-full bg-white/10 blur-xl" />

        <h2 className="relative text-2xl font-extrabold md:text-3xl">
          Besoin d'un coup de main au pays ?
        </h2>
        <p className="relative mx-auto mt-2 max-w-xl text-white/90">
          Publiez votre demande en moins de 3 minutes. Aucun numéro échangé, paiement libéré
          uniquement après confirmation.
        </p>
        <Link
          to={ctaLink}
          className="relative mt-6 inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 font-semibold text-brand-700 shadow-md transition hover:-translate-y-0.5 hover:bg-brand-50"
        >
          {ctaLabel}
          <span className="material-symbols-rounded text-lg">arrow_forward</span>
        </Link>
      </section>
    </div>
  )
}
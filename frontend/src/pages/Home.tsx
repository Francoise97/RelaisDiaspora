import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import accueilImg from '../assets/accueil.webp'

const steps = [
  { n: 1, title: 'Publier', desc: "Décrivez votre mission depuis l'étranger en moins de 3 minutes." },
  { n: 2, title: 'Choisir', desc: "Comparez les offres d'intervenants validés et choisissez la meilleure." },
  { n: 3, title: 'Suivre', desc: "Suivez chaque étape avec photos et preuves horodatées." },
  { n: 4, title: 'Confirmer', desc: "Le paiement n'est libéré qu'après votre code de remise à usage unique." },
]

const missionTypes = [
  { icon: 'shopping_cart', title: 'Courses', desc: "Liste d'articles, budget plafond, lieu de livraison, reçu d'achat." },
  { icon: 'miscellaneous_services', title: 'Services', desc: "Démarches administratives, rendez-vous, compte rendu." },
  { icon: 'home', title: 'Maison vide', desc: "Surveillance, période, rapport avec photos. Adresse révélée après choix." },
  { icon: 'construction', title: 'Construction', desc: "Description, devis, preuves photo datées, paiement par jalon." },
]

const trustPoints = [
  { icon: 'visibility_off', title: 'Contacts masqués', desc: "Aucun numéro ni e-mail visible. Chat et appels intégrés, coordonnées détectées côté serveur." },
  { icon: 'lock', title: 'Fonds bloqués', desc: "Le paiement reste en séquestre jusqu'à confirmation de la réception." },
  { icon: 'verified', title: 'Intervenants validés', desc: "Chaque intervenant est vérifié par un responsable avant de proposer ses services." },
  { icon: 'gavel', title: 'Litiges arbitrés', desc: "Un responsable tranche et sa décision est tracée." },
]

export default function Home() {
  const { user } = useAuth()
  const ctaLink = user ? '/requests/new' : '/login'
  const ctaLabel = user ? 'Publier une demande' : 'Commencer'

  return (
    <div className="space-y-16">
      {/* Hero */}
      <section className="grid items-center gap-8 md:grid-cols-2">
        <div className="rounded-3xl bg-white/75 p-6 shadow-sm backdrop-blur-md md:p-8">
          <p className="text-sm font-semibold uppercase tracking-wide text-brand-700">
            Depuis l'étranger, agir au pays
          </p>
          <h1 className="mt-2 text-4xl font-extrabold leading-tight md:text-5xl">
            Organisez une mission en toute confiance.
          </h1>
          <p className="mt-4 text-lg text-ink/90">
            Course, service, maison à surveiller ou suivi de chantier : vos contacts restent
            privés et le paiement n'est libéré qu'après votre confirmation.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              to={ctaLink}
              className="inline-block rounded-xl bg-brand-600 px-6 py-3 font-semibold text-white hover:bg-brand-700"
            >
              {ctaLabel}
            </Link>
            <Link
              to="/login"
              className="inline-block rounded-xl border border-brand-100 bg-white/80 px-6 py-3 font-semibold text-brand-700 hover:bg-brand-50"
            >
              Se connecter
            </Link>
          </div>
        </div>
        <div className="hidden md:block">
          <img
            src={accueilImg}
            alt="Relais Diaspora — commander et suivre une mission au pays"
            className="w-full rounded-3xl shadow-lg"
          />
        </div>
      </section>

      {/* Comment ça marche */}
      <section>
        <h2 className="text-2xl font-extrabold md:text-3xl">Comment ça marche</h2>
        <p className="mt-2 text-ink/80">Quatre étapes, de la publication à la confirmation de réception.</p>
        <ol className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((s) => (
            <li
              key={s.n}
              className="rounded-2xl border border-brand-100 bg-white/95 p-5 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-brand-500 hover:shadow-md"
            >
              <span className="text-3xl font-extrabold text-brand-600">{s.n}</span>
              <p className="mt-1 font-bold">{s.title}</p>
              <p className="mt-1 text-sm text-ink/80">{s.desc}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Types de missions */}
      <section>
        <h2 className="text-2xl font-extrabold md:text-3xl">Quatre types de missions</h2>
        <p className="mt-2 text-ink/80">Un seul moteur de demandes, adapté à chaque besoin.</p>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {missionTypes.map((m) => (
            <div key={m.title} className="rounded-2xl border border-brand-100 bg-white/95 p-5 shadow-sm">
              <span className="material-symbols-rounded text-3xl text-brand-600" aria-hidden="true">
                {m.icon}
              </span>
              <h3 className="mt-2 font-bold">{m.title}</h3>
              <p className="mt-1 text-sm text-ink/80">{m.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Confiance */}
      <section>
        <h2 className="text-2xl font-extrabold md:text-3xl">La confiance par défaut</h2>
        <p className="mt-2 text-ink/80">Ce qui protège le client, l'intervenant et la plateforme.</p>
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {trustPoints.map((t) => (
            <div key={t.title} className="flex gap-4 rounded-2xl border border-brand-100 bg-white/95 p-5 shadow-sm">
              <span className="material-symbols-rounded text-3xl text-brand-600" aria-hidden="true">
                {t.icon}
              </span>
              <div>
                <h3 className="font-bold">{t.title}</h3>
                <p className="mt-1 text-sm text-ink/80">{t.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA final */}
      <section className="rounded-3xl bg-brand-700 p-8 text-center text-white shadow-lg">
        <h2 className="text-2xl font-extrabold md:text-3xl">Prêt à confier une mission au pays ?</h2>
        <p className="mx-auto mt-2 max-w-xl text-white/90">
          Publiez votre demande en moins de 3 minutes. Aucun numéro échangé, paiement libéré
          après confirmation.
        </p>
        <Link
          to={ctaLink}
          className="mt-6 inline-block rounded-xl bg-white px-6 py-3 font-semibold text-brand-700 hover:bg-brand-50"
        >
          {ctaLabel}
        </Link>
      </section>
    </div>
  )
}
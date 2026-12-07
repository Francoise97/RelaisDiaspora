import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const steps = ['Publier', 'Choisir', 'Suivre', 'Confirmer']

export default function Home() {
  const { user } = useAuth()
  return (
    <>
      <section className="grid min-h-[65vh] items-center gap-8 md:grid-cols-2">
        <div className="rounded-3xl bg-white/65 p-6 shadow-sm backdrop-blur-md md:p-8">
          <p className="text-sm font-semibold uppercase tracking-wide text-brand-700">Depuis l’étranger, agir au pays</p>
          <h1 className="mt-2 text-4xl font-extrabold leading-tight">Organisez une mission en toute confiance.</h1>
          <p className="mt-4 text-lg text-ink/90">Course, service, maison à surveiller ou suivi de chantier : vos contacts restent privés et le paiement n’est libéré qu’après votre confirmation.</p>
          <Link to={user ? '/requests/new' : '/login'} className="mt-6 inline-block rounded-xl bg-brand-600 px-6 py-3 font-semibold text-white hover:bg-brand-700">
            {user ? 'Publier une demande' : 'Commencer'}
          </Link>
        </div>
        <ol className="grid grid-cols-2 gap-3">
          {steps.map((s, i) => (
            <li key={s} className="rounded-2xl border border-brand-100 bg-white/95 p-5 text-center shadow-sm transition duration-200 hover:-translate-y-1 hover:border-brand-500 hover:shadow-md">
              <span className="text-3xl font-extrabold text-brand-600">{i + 1}</span>
              <p className="font-semibold">{s}</p>
            </li>
          ))}
        </ol>
      </section>
    </>
  )
}

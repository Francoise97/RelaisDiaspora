import { useEffect, useState } from 'react'
import { BrowserRouter, Link, Route, Routes, useNavigate } from 'react-router-dom'
import './App.css'

const API = import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1'

type User = { id: number; name: string; pseudonym: string; role: string; status: string }
type RequestItem = {
  id: number
  type: string
  title: string
  description: string
  budget_cap?: number
  location?: string
  status: string
}

async function api<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = localStorage.getItem('rd-token')
  const response = await fetch(`${API}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  })
  const data = await response.json()
  if (!response.ok) throw new Error(data.message || 'Erreur du serveur')
  return data
}

function Layout({ user, onLogout, children }: { user: User | null; onLogout: () => void; children: React.ReactNode }) {
  return (
    <div className="app-shell">
      <header>
        <Link className="brand" to="/">Relais Diaspora</Link>
        <nav>
          {user ? (
            <>
              <Link to="/requests">Demandes</Link>
              <Link to="/missions">Missions</Link>
              <button type="button" className="link-button" onClick={onLogout}>Déconnexion</button>
            </>
          ) : (
            <Link to="/login">Connexion</Link>
          )}
        </nav>
      </header>
      <main>{children}</main>
    </div>
  )
}

function Home() {
  return (
    <section className="hero-card">
      <div>
        <p className="eyebrow">Depuis l&apos;étranger, agir au pays</p>
        <h1>Organisez une mission en toute confiance.</h1>
        <p>Publiquez une course, un service, une maison à surveiller ou un suivi de chantier. Vos contacts restent privés.</p>
        <Link className="primary" to="/requests/new">Publier une demande</Link>
      </div>
      <div className="hero-steps" aria-label="Étapes du service">
        <strong>1</strong><span>Publier</span>
        <strong>2</strong><span>Choisir</span>
        <strong>3</strong><span>Suivre</span>
        <strong>4</strong><span>Confirmer</span>
      </div>
    </section>
  )
}

function Login({ onLogin }: { onLogin: (user: User) => void }) {
  const [register, setRegister] = useState(false)
  const [error, setError] = useState('')
  const navigate = useNavigate()

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    const form = new FormData(event.currentTarget)
    const payload = Object.fromEntries(form)
    try {
      const data = await api<{ user: User; token: string }>(register ? '/auth/register' : '/auth/login', {
        method: 'POST',
        body: JSON.stringify(payload),
      })
      localStorage.setItem('rd-token', data.token)
      onLogin(data.user)
      navigate('/requests')
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Connexion impossible')
    }
  }

  return (
    <form className="panel form" onSubmit={submit}>
      <h1>{register ? 'Créer un compte' : 'Connexion'}</h1>
      {error && <div className="alert">{error}</div>}
      {register && (
        <>
          <label>Nom complet<input name="name" required /></label>
          <label>Pseudonyme<input name="pseudonym" required pattern="[a-zA-Z0-9_-]+" /></label>
          <label>Rôle
            <select name="role" defaultValue="client">
              <option value="client">Client</option>
              <option value="intervenant">Intervenant</option>
            </select>
          </label>
        </>
      )}
      <label>E-mail<input name="email" type="email" required /></label>
      <label>Mot de passe<input name="password" type="password" minLength={8} required /></label>
      {register && <label>Téléphone (non visible aux autres)<input name="phone" type="tel" /></label>}
      <button className="primary" type="submit">{register ? 'S&apos;inscrire' : 'Se connecter'}</button>
      <button type="button" className="text-button" onClick={() => setRegister(!register)}>
        {register ? 'J’ai déjà un compte' : 'Créer un compte'}
      </button>
    </form>
  )
}

function Requests() {
  const [items, setItems] = useState<RequestItem[]>([])
  const [error, setError] = useState('')

  useEffect(() => {
    api<{ data: { data: RequestItem[] } }>('/requests')
      .then((response) => setItems(response.data.data))
      .catch((caught) => setError(caught instanceof Error ? caught.message : 'Chargement impossible'))
  }, [])

  return (
    <section>
      <div className="section-heading">
        <div><p className="eyebrow">Demandes publiques</p><h1>À intervenir</h1></div>
        <Link className="primary" to="/requests/new">Nouvelle demande</Link>
      </div>
      {error && <div className="alert">{error}</div>}
      <div className="cards">
        {items.map((item) => (
          <article className="card" key={item.id}>
            <span className="tag">{item.type}</span>
            <h2>{item.title}</h2>
            <p>{item.description}</p>
            {item.location && <small>Lieu : {item.location}</small>}
            {item.budget_cap != null && <strong>{item.budget_cap.toLocaleString()} FCFA max</strong>}
          </article>
        ))}
        {!items.length && <p className="empty">Aucune demande pour le moment.</p>}
      </div>
    </section>
  )
}

function NewRequest() {
  const [error, setError] = useState('')
  const navigate = useNavigate()

  function submitRequest(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    const form = new FormData(event.currentTarget)
    const payload = Object.fromEntries(form)
    if (payload.budget_cap) payload.budget_cap = Number(payload.budget_cap)
    api<{ data: RequestItem }>('/requests', { method: 'POST', body: JSON.stringify(payload) })
      .then(() => navigate('/requests'))
      .catch((caught) => setError(caught instanceof Error ? caught.message : 'Publication impossible'))
  }

  return (
    <form className="panel form" onSubmit={submitRequest}>
      <h1>Publier une demande</h1>
      {error && <div className="alert">{error}</div>}
      <label>Type
        <select name="type" required>
          <option value="course">Course</option>
          <option value="service">Service</option>
          <option value="maison">Maison vide</option>
          <option value="construction">Construction</option>
        </select>
      </label>
      <label>Titre<input name="title" required maxLength={120} /></label>
      <label>Description<textarea name="description" required maxLength={5000} /></label>
      <label>Budget plafond (XOF)<input name="budget_cap" type="number" min="0" /></label>
      <label>Lieu ou adresse approximative<input name="location" /></label>
      <label>Délai souhaité<input name="deadline" type="datetime-local" /></label>
      <button className="primary" type="submit">Publier</button>
    </form>
  )
}

function Missions() {
  return (
    <section className="panel">
      <p className="eyebrow">Missions</p>
      <h1>Suivi de mission</h1>
      <p>Une fois une offre acceptée, les étapes, preuves, chat et paiement apparaissent ici.</p>
      <div className="timeline">
        <span className="done">Attribuée</span><span>En cours</span><span>Preuve</span><span>Livrée</span><span>Confirmée</span>
      </div>
    </section>
  )
}

export default function App() {
  const [user, setUser] = useState<User | null>(() => {
    const value = localStorage.getItem('rd-user')
    return value ? JSON.parse(value) : null
  })

  function login(nextUser: User) {
    localStorage.setItem('rd-user', JSON.stringify(nextUser))
    setUser(nextUser)
  }

  function logout() {
    localStorage.removeItem('rd-token')
    localStorage.removeItem('rd-user')
    setUser(null)
  }

  return (
    <BrowserRouter>
      <Layout user={user} onLogout={logout}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login onLogin={login} />} />
          <Route path="/requests" element={<Requests />} />
          <Route path="/requests/new" element={<NewRequest />} />
          <Route path="/missions" element={<Missions />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  )
}

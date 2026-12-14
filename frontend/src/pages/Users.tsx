
import { useMemo, useState } from 'react'
import type { Role } from '../lib/types'

type ManagedUser = {
  id: number
  name: string
  pseudonym: string
  email: string
  role: Role
  status: 'active' | 'suspended'
  joinedAt: string
}

const initialUsers: ManagedUser[] = [
  { id: 1, name: 'Ama K.', pseudonym: 'AmaLome', email: 'ama@example.com', role: 'client', status: 'active', joinedAt: '02 déc. 2026' },
  { id: 2, name: 'Koffi A.', pseudonym: 'KoffiPro', email: 'koffi@example.com', role: 'intervenant', status: 'active', joinedAt: '01 déc. 2026' },
  { id: 3, name: 'Mawuli D.', pseudonym: 'MawuliD', email: 'mawuli@example.com', role: 'client', status: 'suspended', joinedAt: '28 nov. 2026' },
  { id: 4, name: 'Akossiwa S.', pseudonym: 'Akossiwa', email: 'akossiwa@example.com', role: 'responsable', status: 'active', joinedAt: '25 nov. 2026' },
  { id: 5, name: 'Komlan B.', pseudonym: 'KomlanExpress', email: 'komlan@example.com', role: 'intervenant', status: 'active', joinedAt: '22 nov. 2026' },
  { id: 6, name: 'Eyram T.', pseudonym: 'EyramT', email: 'eyram@example.com', role: 'client', status: 'active', joinedAt: '20 nov. 2026' },
  { id: 7, name: 'Administrateur Démo', pseudonym: 'AdminDemo', email: 'admin@relaisdiaspora.test', role: 'administrateur', status: 'active', joinedAt: '15 nov. 2026' },
]

const roleLabels: Record<Role, string> = {
  client: 'Client',
  intervenant: 'Intervenant',
  responsable: 'Responsable',
  administrateur: 'Administrateur',
}

export default function Users() {
  const [users, setUsers] = useState(initialUsers)
  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')

  const filteredUsers = useMemo(() => {
    const term = search.toLowerCase().trim()

    return users.filter((user) => {
      const matchesSearch =
        user.name.toLowerCase().includes(term) ||
        user.pseudonym.toLowerCase().includes(term) ||
        user.email.toLowerCase().includes(term)

      const matchesRole = roleFilter === 'all' || user.role === roleFilter
      const matchesStatus = statusFilter === 'all' || user.status === statusFilter

      return matchesSearch && matchesRole && matchesStatus
    })
  }, [users, search, roleFilter, statusFilter])

  const activeCount = users.filter((user) => user.status === 'active').length
  const suspendedCount = users.filter((user) => user.status === 'suspended').length
  const intervenantCount = users.filter((user) => user.role === 'intervenant').length

  const toggleStatus = (id: number) => {
    setUsers((current) =>
      current.map((user) =>
        user.id === id
          ? { ...user, status: user.status === 'active' ? 'suspended' : 'active' }
          : user
      )
    )
  }

  return (
    <div className="space-y-7 pb-10">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#B58B43]">
            Administration
          </p>
          <h1 className="mt-2 text-2xl font-bold text-[#14243A] sm:text-3xl">
            Gestion des utilisateurs
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Consultez et gérez les comptes de la plateforme RelaisDiaspora.
          </p>
        </div>

        <span className="w-fit rounded-full bg-amber-50 px-4 py-2 text-xs font-semibold text-amber-700">
          Mode démonstration
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: 'Utilisateurs affichés', value: users.length, icon: '👥' },
          { label: 'Comptes actifs', value: activeCount, icon: '✓' },
          { label: 'Comptes suspendus', value: suspendedCount, icon: '⏸' },
          { label: 'Intervenants', value: intervenantCount, icon: '🛵' },
        ].map((stat) => (
          <div
            key={stat.label}
            className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-[#D6AD60] hover:shadow-lg"
          >
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-500">{stat.label}</p>
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F8F4EB] text-lg text-[#B58B43]">
                {stat.icon}
              </span>
            </div>
            <p className="mt-4 text-3xl font-bold text-[#14243A]">{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
        <div className="mb-5">
          <h2 className="text-lg font-bold text-[#14243A]">Liste des comptes</h2>
          <p className="mt-1 text-sm text-slate-500">
            Recherchez un utilisateur et filtrez les résultats.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <div className="md:col-span-1">
            <label htmlFor="user-search" className="mb-2 block text-xs font-semibold text-slate-600">
              Recherche
            </label>
            <input
              id="user-search"
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Nom, pseudonyme ou e-mail..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-[#D6AD60] focus:ring-2 focus:ring-[#D6AD60]/20"
            />
          </div>

          <div>
            <label htmlFor="role-filter" className="mb-2 block text-xs font-semibold text-slate-600">
              Rôle
            </label>
            <select
              id="role-filter"
              value={roleFilter}
              onChange={(event) => setRoleFilter(event.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-[#D6AD60]"
            >
              <option value="all">Tous les rôles</option>
              <option value="client">Client</option>
              <option value="intervenant">Intervenant</option>
              <option value="responsable">Responsable</option>
              <option value="administrateur">Administrateur</option>
            </select>
          </div>

          <div>
            <label htmlFor="status-filter" className="mb-2 block text-xs font-semibold text-slate-600">
              Statut
            </label>
            <select
              id="status-filter"
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-[#D6AD60]"
            >
              <option value="all">Tous les statuts</option>
              <option value="active">Actifs</option>
              <option value="suspended">Suspendus</option>
            </select>
          </div>
        </div>

        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[760px] text-left">
            <thead>
              <tr className="border-b border-slate-100 text-xs uppercase tracking-wider text-slate-400">
                <th className="px-4 py-4 font-semibold">Utilisateur</th>
                <th className="px-4 py-4 font-semibold">Rôle</th>
                <th className="px-4 py-4 font-semibold">Inscription</th>
                <th className="px-4 py-4 font-semibold">Statut</th>
                <th className="px-4 py-4 text-right font-semibold">Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map((user) => (
                <tr
                  key={user.id}
                  className="border-b border-slate-50 transition hover:bg-[#FBFAF7]"
                >
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#14243A] text-sm font-bold text-[#E7C987]">
                        {user.name.charAt(0)}
                      </div>
                      <div>
                        <p className="font-semibold text-[#14243A]">{user.name}</p>
                        <p className="text-xs text-slate-400">@{user.pseudonym} · {user.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-4">
                    <span className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-600">
                      {roleLabels[user.role]}
                    </span>
                  </td>
                  <td className="px-4 py-4 text-sm text-slate-500">{user.joinedAt}</td>
                  <td className="px-4 py-4">
                    <span className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold ${
                      user.status === 'active'
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-red-50 text-red-700'
                    }`}>
                      <span className={`h-1.5 w-1.5 rounded-full ${
                        user.status === 'active' ? 'bg-emerald-500' : 'bg-red-500'
                      }`} />
                      {user.status === 'active' ? 'Actif' : 'Suspendu'}
                    </span>
                  </td>
                  <td className="px-4 py-4 text-right">
                    <button
                      type="button"
                      onClick={() => toggleStatus(user.id)}
                      disabled={user.role === 'administrateur'}
                      className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-[#14243A] transition hover:border-[#D6AD60] hover:bg-[#F8F4EB] disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      {user.status === 'active' ? 'Suspendre' : 'Réactiver'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {filteredUsers.length === 0 && (
            <div className="py-12 text-center">
              <p className="text-3xl">🔎</p>
              <p className="mt-3 font-semibold text-[#14243A]">Aucun utilisateur trouvé</p>
              <p className="mt-1 text-sm text-slate-500">
                Modifiez votre recherche ou vos filtres.
              </p>
            </div>
          )}
        </div>

        <div className="mt-4 border-t border-slate-100 pt-4 text-xs text-slate-400">
          {filteredUsers.length} résultat(s) sur {users.length} compte(s) de démonstration.
        </div>
      </div>

      <div className="rounded-xl border border-amber-100 bg-amber-50 p-4 text-sm text-amber-800">
        <strong>À savoir :</strong> les utilisateurs présentés ici sont fictifs.
        Les suspensions et réactivations sont temporaires et restent locales à cette page.
        Aucune modification n'est envoyée au serveur.
      </div>
    </div>
  )
}

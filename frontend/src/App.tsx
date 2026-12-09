
import { Route, Routes } from 'react-router-dom'

import Layout from './components/Layout'
import ProtectedRoute from './components/ProtectedRoute'

import AdminDashboard from './pages/AdminDashboard'
import History from './pages/History'
import Home from './pages/Home'
import Login from './pages/Login'
import Mission from './pages/Mission'
import Moderation from './pages/Moderation'
import NewRequest from './pages/NewRequest'
import RequestDetail from './pages/RequestDetail'
import Requests from './pages/Requests'
import Users from './pages/Users'
import Offers from './pages/Offers'
import Payments from './pages/Payments'
import Statistics from './pages/Statistics'
import Settings from './pages/Settings'
import ClientDashboard from './pages/ClientDashboard'
import IntervenantDashboard from './pages/IntervenantDashboard'
import ResponsibleDashboard from './pages/ResponsibleDashboard'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />

        <Route element={<ProtectedRoute />}>
          <Route path="/requests" element={<Requests />} />
          <Route path="/requests/:id" element={<RequestDetail />} />
          <Route path="/missions/:id" element={<Mission />} />
          <Route path="/history" element={<History />} />

<Route element={<ProtectedRoute allowedRoles={['client']} />}>
  <Route path="/client" element={<ClientDashboard />} />
  <Route path="/requests/new" element={<NewRequest />} />
</Route>

<Route element={<ProtectedRoute allowedRoles={['intervenant']} />}>
  <Route path="/intervenant" element={<IntervenantDashboard />} />
</Route>


<Route element={<ProtectedRoute allowedRoles={['responsable', 'administrateur']} />}>
  <Route path="/responsable" element={<ResponsibleDashboard />} />
  <Route path="/moderation" element={<Moderation />} />
</Route>

          <Route element={<ProtectedRoute allowedRoles={['administrateur']} />}>
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/admin/utilisateurs" element={<Users />} />
            <Route path="/admin/offres" element={<Offers />} />
            <Route path="/admin/paiements" element={<Payments />} />
            <Route path="/admin/statistiques" element={<Statistics />} />
            <Route path="/admin/parametres" element={<Settings />} />
          </Route>
        </Route>
      </Route>
    </Routes>
  )
}

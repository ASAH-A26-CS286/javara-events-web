import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AdminLayout } from '@/components/AdminLayout'
import { BahasaProvider } from '@/components/BahasaProvider'
import { Layout } from '@/components/Layout'
import { RequireAuth } from '@/components/RequireAuth'
import { AuthProvider } from '@/lib/auth'
import KelolaEvent from '@/pages/admin/KelolaEvent'
import Login from '@/pages/admin/Login'
import Promosi from '@/pages/admin/Promosi'
import PendaftarPage from '@/pages/admin/Pendaftar'
import EventDetail from '@/pages/EventDetail'
import EventList from '@/pages/EventList'
import Pendaftaran from '@/pages/Pendaftaran'
import Sukses from '@/pages/Sukses'
import Dashboard from '@/pages/admin/Dashboard'
import { BantuanAdmin } from '@/pages/Bantuan'
import { NotFound } from '@/pages/Placeholder'

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* Pengalih bahasa hanya untuk halaman peserta; panel admin dan Login tetap berbahasa Indonesia. */}
          <Route
            element={
              <BahasaProvider>
                <Layout />
              </BahasaProvider>
            }
          >
            <Route index element={<EventList />} />
            <Route path="event/:id" element={<EventDetail />} />
            <Route path="event/:id/daftar" element={<Pendaftaran />} />
            <Route path="event/:id/sukses" element={<Sukses />} />
            {/* Halaman Bantuan peserta digabung ke FAQ Beranda; tautan lama tetap berfungsi */}
            <Route path="bantuan" element={<Navigate to="/#faq" replace />} />
            <Route path="*" element={<NotFound />} />
          </Route>
          <Route path="admin/login" element={<Login />} />
          <Route path="admin" element={<RequireAuth />}>
            <Route element={<AdminLayout />}>
              <Route index element={<KelolaEvent />} />
              <Route path="pendaftar" element={<PendaftarPage />} />
              <Route path="promosi" element={<Promosi />} />
              <Route path="dashboard" element={<Dashboard />} />
              <Route path="bantuan" element={<BantuanAdmin />} />
            </Route>
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}

import { lazy, Suspense, useEffect } from 'react'
import { BrowserRouter, Navigate, Route, Routes, useLocation, useParams } from 'react-router-dom'
import { BahasaProvider } from '@/components/BahasaProvider'
import { Layout } from '@/components/Layout'
import { RequireAuth } from '@/components/RequireAuth'
import { KerangkaMuat, Skeleton } from '@/components/ui/skeleton'
import { AuthProvider } from '@/lib/auth'
import EventList from '@/pages/EventList'

// Pisahkan bundle halaman sekunder & panel admin (termasuk Recharts di Dashboard) agar muat awal Beranda jauh lebih ringan.
const EventDetail = lazy(() => import('@/pages/EventDetail'))
const Pendaftaran = lazy(() => import('@/pages/Pendaftaran'))
const Sukses = lazy(() => import('@/pages/Sukses'))
const NotFound = lazy(() => import('@/pages/Placeholder').then((m) => ({ default: m.NotFound })))

const AdminLayout = lazy(() => import('@/components/AdminLayout').then((m) => ({ default: m.AdminLayout })))
const Login = lazy(() => import('@/pages/admin/Login'))
const KelolaEvent = lazy(() => import('@/pages/admin/KelolaEvent'))
const PendaftarPage = lazy(() => import('@/pages/admin/Pendaftar'))
const Promosi = lazy(() => import('@/pages/admin/Promosi'))
const Dashboard = lazy(() => import('@/pages/admin/Dashboard'))
const FeedbackEvent = lazy(() => import('@/pages/admin/FeedbackEvent'))
const BantuanAdmin = lazy(() => import('@/pages/Bantuan').then((m) => ({ default: m.BantuanAdmin })))

function MuatHalaman() {
  return (
    <KerangkaMuat label="Memuat halaman" className="mx-auto max-w-5xl space-y-5 p-6 md:p-8">
      <Skeleton className="h-8 w-56" />
      <Skeleton className="h-4 w-80 max-w-full" />
      <div className="grid gap-4 pt-2 sm:grid-cols-2 lg:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <Skeleton key={i} className="h-36 w-full rounded-xl" />
        ))}
      </div>
    </KerangkaMuat>
  )
}

function AlihkanEventJamak({ akhiran = '' }: { akhiran?: string }) {
  const { id } = useParams()
  return <Navigate to={id ? `/event/${encodeURIComponent(id)}${akhiran}` : '/'} replace />
}

function JudulRute() {
  const { pathname } = useLocation()
  useEffect(() => {
    // Beranda (ID/EN) diatur oleh BahasaProvider, dan detail event diatur di EventDetail.tsx.
    if (pathname === '/' || /^\/event\/[^/]+$/.test(pathname)) return
    const peta: [RegExp, string][] = [
      [/^\/event\/[^/]+\/daftar$/, 'Form Pendaftaran · Javara Culture'],
      [/^\/event\/[^/]+\/sukses$/, 'Pendaftaran Berhasil · Javara Culture'],
      [/^\/admin\/login$/, 'Masuk Admin · Javara Culture'],
      [/^\/admin\/pendaftar$/, 'Pendaftar & Hadir · Javara Admin'],
      [/^\/admin\/promosi$/, 'Generator Promosi AI · Javara Admin'],
      [/^\/admin\/dashboard$/, 'Dashboard & Feedback · Javara Admin'],
      [/^\/admin\/event\/[^/]+\/feedback$/, 'Feedback Event · Javara Admin'],
      [/^\/admin\/bantuan$/, 'Bantuan & Panduan · Javara Admin'],
      [/^\/admin$/, 'Kelola Event · Javara Admin'],
    ]
    const cocok = peta.find(([pola]) => pola.test(pathname))
    document.title = cocok ? cocok[1] : 'Javara Culture · Event'
  }, [pathname])
  return null
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <JudulRute />
        <Suspense fallback={<MuatHalaman />}>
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
              {/* Kompatibilitas tautan jamak /events/:id dari chatbot, bot Telegram, dan caption promosi BE */}
              <Route path="events" element={<Navigate to="/#event" replace />} />
              <Route path="events/:id" element={<AlihkanEventJamak />} />
              <Route path="events/:id/daftar" element={<AlihkanEventJamak akhiran="/daftar" />} />
              <Route path="events/:id/sukses" element={<AlihkanEventJamak akhiran="/sukses" />} />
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
                <Route path="event/:id/feedback" element={<FeedbackEvent />} />
                <Route path="bantuan" element={<BantuanAdmin />} />
              </Route>
            </Route>
          </Routes>
        </Suspense>
      </AuthProvider>
    </BrowserRouter>
  )
}

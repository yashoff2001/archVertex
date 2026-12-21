import { lazy, Suspense } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './lib/auth'
import { USE_API } from './lib/api'
import { HeroProvider } from './lib/hero'
import { Layout } from './components/Layout'
import { Spinner } from './components/ui'
import { RequireAuth } from './pages/admin/RequireAuth'
import { AdminLayout } from './pages/admin/AdminLayout'
import Home from './pages/Home'

/* Public pages beyond the homepage load on demand. */
const Projects = lazy(() => import('./pages/Projects'))
const ProjectDetail = lazy(() => import('./pages/ProjectDetail'))
const Services = lazy(() => import('./pages/Services'))
const Studio = lazy(() => import('./pages/Studio'))
const Journal = lazy(() => import('./pages/Journal'))
const JournalPost = lazy(() => import('./pages/JournalPost'))
const Contact = lazy(() => import('./pages/Contact'))
const NotFound = lazy(() => import('./pages/NotFound'))

/* The whole admin bundle is split out — public visitors never download it. */
const Login = lazy(() => import('./pages/admin/Login'))
const CmsUnavailable = lazy(() => import('./pages/admin/CmsUnavailable'))
const Dashboard = lazy(() => import('./pages/admin/Dashboard'))
const ProjectsAdmin = lazy(() => import('./pages/admin/ProjectsAdmin'))
const ProjectEdit = lazy(() => import('./pages/admin/ProjectEdit'))
const ServicesAdmin = lazy(() => import('./pages/admin/ServicesAdmin'))
const TeamAdmin = lazy(() => import('./pages/admin/TeamAdmin'))
const JournalAdmin = lazy(() => import('./pages/admin/JournalAdmin'))
const JournalEdit = lazy(() => import('./pages/admin/JournalEdit'))
const InquiriesAdmin = lazy(() => import('./pages/admin/InquiriesAdmin'))

function PageFallback() {
  return (
    <div className="pt-44">
      <Spinner />
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <HeroProvider>
          <Suspense fallback={<PageFallback />}>
            <Routes>
              {/* ------------------------------------------------ public */}
              <Route element={<Layout />}>
                <Route index element={<Home />} />
                <Route path="projects" element={<Projects />} />
                <Route path="projects/:slug" element={<ProjectDetail />} />
                <Route path="services" element={<Services />} />
                <Route path="studio" element={<Studio />} />
                <Route path="journal" element={<Journal />} />
                <Route path="journal/:slug" element={<JournalPost />} />
                <Route path="contact" element={<Contact />} />
                <Route path="*" element={<NotFound />} />
              </Route>

              {/* ------------------------------------------------- admin */}
              {/* A static build has no API to authenticate against, so every
                  /admin path explains that instead of offering a login form. */}
              {USE_API ? (
                <>
                  <Route path="admin/login" element={<Login />} />
                  <Route path="admin" element={<RequireAuth />}>
                    <Route element={<AdminLayout />}>
                      <Route index element={<Dashboard />} />
                      <Route path="projects" element={<ProjectsAdmin />} />
                      <Route path="projects/:id" element={<ProjectEdit />} />
                      <Route path="services" element={<ServicesAdmin />} />
                      <Route path="team" element={<TeamAdmin />} />
                      <Route path="journal" element={<JournalAdmin />} />
                      <Route path="journal/:id" element={<JournalEdit />} />
                      <Route path="inquiries" element={<InquiriesAdmin />} />
                    </Route>
                  </Route>
                </>
              ) : (
                <Route path="admin/*" element={<CmsUnavailable />} />
              )}
            </Routes>
          </Suspense>
        </HeroProvider>
      </AuthProvider>
    </BrowserRouter>
  )
}

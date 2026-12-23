import { BrowserRouter, Route, Routes } from 'react-router'
import './i18n'
import { ProjectPanel } from './components/ProjectPanel'
import { LocaleLayout } from './i18n/LocaleLayout'
import { Home } from './pages/Home'
import { NotFound } from './pages/NotFound'

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<LocaleLayout />}>
        <Route path="/" element={<Home />}>
          <Route path="progetti/:slug" element={<ProjectPanel />} />
        </Route>
        <Route path="/en" element={<Home />}>
          <Route path="projects/:slug" element={<ProjectPanel />} />
        </Route>
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}

export default function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <AppRoutes />
    </BrowserRouter>
  )
}

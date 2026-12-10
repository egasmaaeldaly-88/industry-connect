import { Route, Routes } from 'react-router-dom'
import { AppShell } from './components/layout/AppShell.tsx'
import { ExhibitorsProvider } from './lib/ExhibitorsContext.tsx'
import { LanguageProvider } from './lib/i18n/LanguageContext.tsx'
import { DirectoryPage } from './pages/DirectoryPage.tsx'
import { NotFoundPage } from './pages/NotFoundPage.tsx'
import { ProfilePage } from './pages/ProfilePage.tsx'

function App() {
  return (
    <LanguageProvider>
      <ExhibitorsProvider>
        <Routes>
          <Route element={<AppShell />}>
            <Route index element={<DirectoryPage />} />
            <Route path="exhibitors/:id" element={<ProfilePage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </ExhibitorsProvider>
    </LanguageProvider>
  )
}

export default App

import React, { useEffect } from 'react';
import { Route, Routes } from 'react-router-dom';
import CompaniesListPage from './dev/CompaniesListPage';
import ComponentsPage from './dev/ComponentsPage';
import SeedPage from './dev/SeedPage';
import { ensureAnonymousUser } from './firebase';
import AboutPage from './pages/AboutPage';
import AddNumberPage from './pages/AddNumberPage';
import ChooseNumberPage from './pages/ChooseNumberPage';
import EditorPage from './pages/EditorPage';
import NewCompanyPage from './pages/NewCompanyPage';
import HomePage from './pages/HomePage';
import MenuPage from './pages/MenuPage';
import NotFoundPage from './pages/NotFoundPage';

const App: React.FC = () => {
  useEffect(() => {
    ensureAnonymousUser().catch((error) => console.error('Anonymous sign-in failed', error));
  }, []);

  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/about" element={<AboutPage />} />
      <Route path="/new" element={<NewCompanyPage />} />
      <Route path="/c/:companyId" element={<ChooseNumberPage />} />
      <Route path="/c/:companyId/new-number" element={<AddNumberPage />} />
      <Route path="/c/:companyId/:lineId/edit" element={<EditorPage />} />
      <Route path="/c/:companyId/:lineId" element={<MenuPage />} />
      {import.meta.env.DEV && <Route path="/dev/seed" element={<SeedPage />} />}
      {import.meta.env.DEV && <Route path="/dev/components" element={<ComponentsPage />} />}
      {import.meta.env.DEV && <Route path="/dev/companies" element={<CompaniesListPage />} />}
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
};

export default App;

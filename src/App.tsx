import React, { useEffect } from 'react';
import { Route, Routes } from 'react-router-dom';
import ComponentsPage from './dev/ComponentsPage';
import SeedPage from './dev/SeedPage';
import { ensureAnonymousUser } from './firebase';
import { he } from './strings/he';

const App: React.FC = () => {
  useEffect(() => {
    ensureAnonymousUser().catch((error) => console.error('Anonymous sign-in failed', error));
  }, []);

  return (
    <Routes>
      <Route path="/" element={<h1>{he.home.title}</h1>} />
      {import.meta.env.DEV && <Route path="/dev/seed" element={<SeedPage />} />}
      {import.meta.env.DEV && <Route path="/dev/components" element={<ComponentsPage />} />}
    </Routes>
  );
};

export default App;

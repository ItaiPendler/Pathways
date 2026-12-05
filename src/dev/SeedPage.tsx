import React, { useState } from 'react';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { ensureAnonymousUser, firestore } from '../firebase';
import { buildSeedCompanies } from './seedData';

// Dev-only, throwaway page: delete it (and its route in App.tsx) before launch.
const SeedPage: React.FC = () => {
  const [log, setLog] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);

  const seed = async () => {
    setBusy(true);
    setLog([]);
    try {
      const user = await ensureAnonymousUser();
      for (const { id, ...data } of buildSeedCompanies()) {
        const ref = doc(firestore, 'companies', id);
        if ((await getDoc(ref)).exists()) {
          setLog((entries) => [...entries, `skipped ${id} (already exists)`]);
          continue;
        }
        await setDoc(ref, { ...data, lastEditedBy: user.uid });
        setLog((entries) => [...entries, `created ${id}`]);
      }
    } catch (error) {
      setLog((entries) => [...entries, `error: ${String(error)}`]);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div dir="ltr">
      <h1>Seed demo companies</h1>
      <button type="button" onClick={seed} disabled={busy}>
        {busy ? 'Working…' : 'Seed demo companies'}
      </button>
      <ul>
        {log.map((entry) => (
          <li key={entry}>{entry}</li>
        ))}
      </ul>
    </div>
  );
};

export default SeedPage;

import React, { useEffect, useState } from 'react';
import { collection, getDocs } from 'firebase/firestore';
import { Link } from 'react-router-dom';
import { firestore } from '../firebase';
import type { Company } from '../types';

// Dev-only, throwaway: lists every company and number so you can open the menu screens before
// the real home and "choose a number" screens exist. Delete it before launch.
const CompaniesListPage: React.FC = () => {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [error, setError] = useState(false);

  useEffect(() => {
    getDocs(collection(firestore, 'companies'))
      .then((snapshot) =>
        setCompanies(snapshot.docs.map((d) => ({ ...d.data(), id: d.id }) as Company))
      )
      .catch(() => setError(true));
  }, []);

  if (error) return <p>Failed to load companies.</p>;
  return (
    <div>
      <h1>Dev: companies</h1>
      {companies.map((company) => (
        <section key={company.id}>
          <h2>
            <Link to={`/c/${company.id}`}>{company.name}</Link>
          </h2>
          <ul>
            {company.lines.map((line) => (
              <li key={line.id}>
                <Link to={`/c/${company.id}/${line.id}`}>
                  {line.label} · {line.phoneNumber}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
};

export default CompaniesListPage;

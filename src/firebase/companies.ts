import { collection, doc, getDoc, getDocs } from 'firebase/firestore';
import type { Company } from '../types';
import { firestore } from './index';

export const getAllCompanies = async (): Promise<Company[]> => {
  const snapshot = await getDocs(collection(firestore, 'companies'));
  return snapshot.docs.map((d) => ({ ...d.data(), id: d.id }) as Company);
};

// Returns null when the company doesn't exist.
export const getCompany = async (id: string): Promise<Company | null> => {
  const snapshot = await getDoc(doc(firestore, 'companies', id));
  return snapshot.exists() ? ({ ...snapshot.data(), id: snapshot.id } as Company) : null;
};

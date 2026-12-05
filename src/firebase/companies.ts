import { doc, getDoc } from 'firebase/firestore';
import type { Company } from '../types';
import { firestore } from './index';

// Returns null when the company doesn't exist.
export const getCompany = async (id: string): Promise<Company | null> => {
  const snapshot = await getDoc(doc(firestore, 'companies', id));
  return snapshot.exists() ? ({ ...snapshot.data(), id: snapshot.id } as Company) : null;
};

import { useEffect } from 'react';
import { he } from '../strings/he';

// Gives each screen its own tab and screen-reader title; the app name is restored on leaving.
export const useDocumentTitle = (title: string | undefined) => {
  useEffect(() => {
    if (!title) return;
    document.title = `${title} · ${he.appName}`;
    return () => {
      document.title = he.appName;
    };
  }, [title]);
};

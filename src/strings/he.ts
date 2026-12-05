export const he = {
  appName: 'Pathways',
  home: {
    title: 'לאן מתקשרים?',
    addCompany: 'הוספת חברה',
  },
  common: {
    loading: 'טוענים…',
    error: 'משהו השתבש. נסו שוב.',
    about: 'אודות',
    back: 'חזרה',
    close: 'סגירה',
  },
  keypad: {
    keyWithOption: (key: string, label: string) => `מקש ${key}, ${label}`,
    keyEmpty: (key: string) => `מקש ${key}, ריק`,
    keyAdd: (key: string) => `מקש ${key}, ריק. הוספת אפשרות`,
    endsPath: 'הדרך נגמרת כאן',
    reachesAgent: 'מגיעים לנציג',
    changed: 'שונה',
  },
  pathTrail: {
    pressed: 'הקשתם',
  },
  pathCard: {
    dialing: 'מחייגים',
    thenPress: 'ואז מקישים',
    step: (key: string, label: string) => `מקש ${key}: ${label}`,
  },
} as const;

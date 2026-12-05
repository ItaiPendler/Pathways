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
  menu: {
    startHere: 'מתחילים כאן',
    mainMenu: 'תפריט ראשי',
    dialUpToHere: (keys: string) => `לחייג עד כאן (${keys})`,
  },
  result: {
    title: 'זה המסלול שלך',
    updated: (when: string) => `עודכן ${when}`,
    dial: 'חיוג עם המסלול',
    copy: 'העתקת המסלול',
    copied: 'הועתק',
    copyFailed: 'לא הצלחנו להעתיק',
    copyText: (phoneNumber: string, keys: string) => `${phoneNumber} ואז ${keys}`,
    wrong: 'משהו לא נכון? עריכה',
    disclaimer: 'המידע מגיע ממשתמשים ועשוי להשתנות.',
  },
  emptyMenu: {
    title: 'עוד אין כאן תפריט',
    text: 'אף אחד עוד לא מיפה את התפריט של המספר הזה. אפשר להתקשר ישר, או למפות אותו בשביל כולם.',
    map: 'מיפוי התפריט',
    dialTo: 'חיוג ל־',
  },
  notFound: {
    title: 'לא מצאנו את החברה',
    text: 'ייתכן שהקישור ישן או שגוי.',
    search: 'חיפוש חברה',
    add: 'הוספת חברה',
  },
  retry: 'נסו שוב',
  chooseNumber: {
    title: 'לאיזה מספר?',
    addNumber: 'הוספת מספר לחברה',
  },
} as const;

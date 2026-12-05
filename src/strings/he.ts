export const he = {
  appName: 'Pathways',
  home: {
    title: 'לאן מתקשרים?',
    addCompany: 'הוספת חברה',
    searchPlaceholder: 'שם החברה, בעברית או באנגלית',
    searchLabel: 'חיפוש חברה',
    allCompanies: 'כל החברות',
    results: 'תוצאות',
    numbersCount: (count: number) => `${count} מספרים`,
    noResults: 'לא מצאנו חברה כזו.',
    noCompanies: 'עוד אין חברות באתר.',
    missingCompany: 'לא מצאתם את החברה?',
    addYourself: 'הוסיפו אותה בעצמכם',
  },
  common: {
    loading: 'טוענים…',
    error: 'משהו השתבש. נסו שוב.',
    about: 'אודות',
    back: 'חזרה',
    close: 'סגירה',
    clear: 'ניקוי החיפוש',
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
  search: {
    placeholder: 'חיפוש, למשל: ביטול כרטיס',
    label: 'חיפוש בתפריט',
    summary: (results: number, numbers: number) => {
      const resultsText = results === 1 ? 'תוצאה אחת' : `${results} תוצאות`;
      const numbersText = numbers === 1 ? 'במספר אחד' : `ב־${numbers} מספרים`;
      return `${resultsText} ${numbersText}`;
    },
    current: 'המספר הנוכחי',
    noResults: 'לא מצאנו כלום בתפריטים של החברה.',
    notWhat: 'לא מה שחיפשתם?',
    backToKeypad: 'חזרה למקשים',
  },
  chooseNumber: {
    title: 'לאיזה מספר?',
    addNumber: 'הוספת מספר לחברה',
  },
} as const;

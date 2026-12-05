import { Timestamp } from 'firebase/firestore';
import type { Company, MenuNode, PhoneLine } from '../types';

const option = (
  key: string,
  label: string,
  after: MenuNode['after'] = 'end',
  children: MenuNode[] = [],
  note?: string
): MenuNode => ({
  id: crypto.randomUUID(),
  key,
  label,
  after,
  children,
  ...(note ? { note } : {}),
});

const line = (label: string, phoneNumber: string, tree: MenuNode[]): PhoneLine => ({
  id: crypto.randomUUID(),
  label,
  phoneNumber,
  tree,
  updatedAt: Timestamp.now(),
});

export type SeedCompany = Omit<Company, 'lastEditedBy'>;

export const buildSeedCompanies = (): SeedCompany[] => {
  const now = Timestamp.now();
  const base = { version: 1, createdAt: now, updatedAt: now };

  return [
    {
      ...base,
      id: 'demo-bank',
      name: 'בנק דוגמה',
      nameEn: 'Demo Bank',
      icon: 'bank',
      lines: [
        line('לקוחות פרטיים', '*2401', [
          option('1', 'כרטיסי אשראי', 'submenu', [
            option('1', 'חיוב בכרטיס', 'end', [], 'יבקשו להקיש מספר תעודת זהות ואחריו #'),
            option('2', 'מסגרת אשראי', 'submenu', [
              option('1', 'הגדלת מסגרת', 'end'),
              option('0', 'נציג מסגרות', 'agent'),
            ]),
          ]),
          option('2', 'שוק ההון', 'submenu', [option('1', 'פקודות', 'end')]),
          option('0', 'נציג שירות', 'agent'),
        ]),
        line('עסקים', '03-1234567', [
          option('1', 'חשבון עסקי', 'end'),
          option('0', 'נציג עסקים', 'agent'),
        ]),
      ],
    },
    {
      ...base,
      id: 'demo-electric',
      name: 'חברת חשמל דוגמה',
      nameEn: 'Demo Electric',
      icon: 'electricity',
      lines: [line('תקלות', '*103', [])],
    },
    {
      ...base,
      id: 'demo-cellular',
      name: 'סלולר דוגמה',
      nameEn: 'Demo Cellular',
      icon: 'cellular',
      lines: [
        line('שירות לקוחות', '*2000', [
          option('1', 'חשבונית', 'end'),
          option('2', 'תקלות', 'submenu', [
            option('1', 'אין קליטה', 'end'),
            option('2', 'אינטרנט איטי', 'end'),
          ]),
          option('0', 'נציג', 'agent'),
        ]),
      ],
    },
  ];
};

import React, { useState } from 'react';
import { AnchorButton, Button } from '../components/Button';
import Keypad from '../components/Keypad';
import PathCard from '../components/PathCard';
import PathTrail from '../components/PathTrail';
import ScreenHeader from '../components/ScreenHeader';
import { BottomSheet, Dialog } from '../components/Overlays';
import { PhoneIcon, TrashIcon } from '../components/icons';
import type { MenuNode } from '../types';

const option = (
  key: string,
  label: string,
  after: MenuNode['after'] = 'end',
  children: MenuNode[] = []
): MenuNode => ({ id: key, key, label, after, children });

const level: MenuNode[] = [
  option('1', 'ביטול או חסימת כרטיס'),
  option('2', 'בירור חיוב', 'submenu', [option('1', 'x')]),
  option('3', 'הזמנת כרטיס חדש', 'submenu', [option('1', 'x')]),
  option('4', 'הגדלת מסגרת', 'submenu', [option('1', 'x')]),
  option('0', 'נציג שירות', 'agent'),
];

// Dev-only, throwaway page for checking the shared components. Delete it before launch.
const ComponentsPage: React.FC = () => {
  const [sheetOpen, setSheetOpen] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--block-gap)' }}>
      <ScreenHeader
        title="בנק דוגמה"
        subtitle="לקוחות פרטיים · *1234"
        onBack={() => undefined}
        onClose={() => undefined}
      />
      <PathTrail keys={['2', '4']} />
      <h1 style={{ font: 'var(--text-title)', margin: 0 }}>כרטיסי אשראי</h1>
      <Keypad mode="browse" level={level} onSelect={() => undefined} />
      <Button variant="outline">לחייג עד כאן (2 · 4)</Button>

      <h2>Edit mode</h2>
      <Keypad
        mode="edit"
        level={level}
        changedKeys={new Set(['2'])}
        invalidKeys={new Set(['4'])}
        onSelect={() => undefined}
      />

      <h2>Path card</h2>
      <PathCard
        phoneNumber="*1234"
        steps={[
          { key: '2', label: 'כרטיסי אשראי' },
          { key: '1', label: 'ביטול או חסימת כרטיס' },
        ]}
      />
      <AnchorButton href="tel:*1234,,2,1">
        חיוג עם המסלול <PhoneIcon />
      </AnchorButton>
      <Button variant="link">העתקת המסלול</Button>

      <h2>Buttons</h2>
      <Button>Main</Button>
      <Button variant="outline">Outline</Button>
      <Button variant="danger">Danger</Button>
      <Button disabled>Disabled</Button>

      <h2>Overlays</h2>
      <Button variant="outline" onClick={() => setSheetOpen(true)}>
        Open sheet
      </Button>
      <Button variant="outline" onClick={() => setDialogOpen(true)}>
        Open dialog
      </Button>

      <BottomSheet
        open={sheetOpen}
        title="מקש 2"
        badge={
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 'var(--space-6)',
              height: 'var(--space-6)',
              background: 'var(--color-ink)',
              color: 'var(--color-page)',
              borderRadius: 'var(--radius-chip)',
            }}
          >
            2
          </span>
        }
        subtitle={<Button variant="link" fullWidth={false}>שינוי מקש</Button>}
        onClose={() => setSheetOpen(false)}
      >
        <Button fullWidth={false} onClick={() => setSheetOpen(false)}>
          סיום
        </Button>
      </BottomSheet>

      <Dialog
        open={dialogOpen}
        title="למחוק את התפריט של מקש 2?"
        icon={<TrashIcon />}
        onClose={() => setDialogOpen(false)}
      >
        <p style={{ margin: 0, color: 'var(--color-text-secondary)' }}>
          אם המסלול נגמר במקש 2, <strong>4 האפשרויות</strong> שמתחתיו יימחקו.
        </p>
        <Button variant="danger" onClick={() => setDialogOpen(false)}>
          כן, למחוק
        </Button>
        <Button variant="outline" onClick={() => setDialogOpen(false)}>
          ביטול
        </Button>
      </Dialog>
    </div>
  );
};

export default ComponentsPage;

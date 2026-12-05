import React, { useState } from 'react';
import { MAX_TREE_DEPTH } from '../config/limits';
import type { OptionDraft } from '../lib/editor';
import { he } from '../strings/he';
import type { NodeAfter } from '../types';
import { Button } from './Button';
import { BottomSheet } from './Overlays';
import { CheckIcon, ChevronIcon, PhoneIcon } from './icons';
import SegmentedControl, { SegmentOption } from './SegmentedControl';
import TextField from './TextField';
import styles from './OptionSheet.module.css';

interface OptionSheetProps {
  open: boolean;
  draft: OptionDraft;
  onChange: (draft: OptionDraft) => void;
  availableKeys: readonly string[]; // this key plus the keys still free on this level
  childCount: number; // options already under this one
  depth: number; // how many levels deep this option is (the top level is 1)
  errors: { label?: string; note?: string; after?: string };
  onAfterChange: (after: NodeAfter) => void;
  onEditSubmenu: () => void;
  onDelete: () => void;
  onDone: () => void;
  onClose: () => void;
}

const afterOptions = (canHaveSubmenu: boolean): SegmentOption<NodeAfter>[] => [
  {
    value: 'submenu',
    label: he.optionSheet.submenu,
    icon: <ChevronIcon />,
    disabled: !canHaveSubmenu,
  },
  { value: 'end', label: he.optionSheet.end, icon: <CheckIcon /> },
  { value: 'agent', label: he.optionSheet.agent, icon: <PhoneIcon /> },
];

// E2: edit one option. Nothing reaches the menu until "סיום".
const OptionSheet: React.FC<OptionSheetProps> = ({
  open,
  draft,
  onChange,
  availableKeys,
  childCount,
  depth,
  errors,
  onAfterChange,
  onEditSubmenu,
  onDelete,
  onDone,
  onClose,
}) => {
  const [pickingKey, setPickingKey] = useState(false);
  const canHaveSubmenu = depth < MAX_TREE_DEPTH;

  return (
    <BottomSheet
      open={open}
      title={he.optionSheet.key(draft.key)}
      onClose={onClose}
      badge={
        <span className={styles.keyBadge} dir="ltr">
          {draft.key}
        </span>
      }
      subtitle={
        <Button
          variant="link"
          fullWidth={false}
          className={styles.changeKey}
          aria-expanded={pickingKey}
          onClick={() => setPickingKey((value) => !value)}
        >
          {he.optionSheet.changeKey}
        </Button>
      }
    >
      {pickingKey && (
        <div role="group" aria-label={he.optionSheet.pickKey} className={styles.keyPicker}>
          {availableKeys.map((key) => (
            <button
              key={key}
              type="button"
              className={styles.keyChoice}
              aria-pressed={key === draft.key}
              onClick={() => {
                onChange({ ...draft, key });
                setPickingKey(false);
              }}
            >
              {key}
            </button>
          ))}
        </div>
      )}
      <TextField
        label={he.optionSheet.labelField}
        value={draft.label}
        onChange={(label) => onChange({ ...draft, label })}
        error={errors.label}
        autoFocus
      />
      <TextField
        label={he.optionSheet.noteField}
        optionalLabel={he.newCompany.optional}
        value={draft.note}
        onChange={(note) => onChange({ ...draft, note })}
        placeholder={he.optionSheet.notePlaceholder}
        error={errors.note}
        multiline
      />
      <SegmentedControl
        legend={he.optionSheet.afterField}
        name="after"
        value={draft.after}
        options={afterOptions(canHaveSubmenu)}
        onChange={onAfterChange}
      />
      {!canHaveSubmenu && <p className={styles.hint}>{he.optionSheet.tooDeepForSubmenu}</p>}
      {errors.after && (
        <p className={styles.error} role="alert">
          {errors.after}
        </p>
      )}
      {draft.after === 'submenu' && (
        <button type="button" className={styles.submenuRow} onClick={onEditSubmenu}>
          <span className={styles.submenuTitle}>{he.optionSheet.editSubmenu(draft.key)}</span>
          <span className={styles.submenuCount}>{he.optionSheet.optionsCount(childCount)}</span>
          <ChevronIcon className={styles.chevron} />
        </button>
      )}
      <div className={styles.actions}>
        <Button fullWidth={false} onClick={onDone}>
          {he.optionSheet.done}
        </Button>
        <Button variant="link" fullWidth={false} className={styles.delete} onClick={onDelete}>
          {he.optionSheet.delete}
        </Button>
      </div>
    </BottomSheet>
  );
};

export default OptionSheet;

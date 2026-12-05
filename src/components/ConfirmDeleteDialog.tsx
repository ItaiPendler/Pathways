import React from 'react';
import { he } from '../strings/he';
import { Button } from './Button';
import { TrashIcon } from './icons';
import { Dialog } from './Overlays';
import styles from './ConfirmDeleteDialog.module.css';

interface ConfirmDeleteDialogProps {
  open: boolean;
  // "delete": the option itself is removed. "switch": it stops being a submenu.
  reason: 'delete' | 'switch';
  keyName: string;
  childCount: number;
  onConfirm: () => void;
  onCancel: () => void;
}

// E3: asked before an option that has options under it is removed or stops being a submenu.
const ConfirmDeleteDialog: React.FC<ConfirmDeleteDialogProps> = ({
  open,
  reason,
  keyName,
  childCount,
  onConfirm,
  onCancel,
}) => {
  const copy = he.confirmDelete;
  const isDelete = reason === 'delete';
  return (
    <Dialog
      open={open}
      title={isDelete ? copy.deleteTitle(keyName) : copy.switchTitle(keyName)}
      icon={<TrashIcon />}
      onClose={onCancel}
    >
      <p className={styles.text}>
        {isDelete ? copy.deleteBefore(keyName) : copy.switchBefore(keyName)}
        <strong>{copy.options(childCount)}</strong>
        {isDelete ? copy.deleteAfter(childCount) : copy.switchAfter(childCount)}
      </p>
      <p className={styles.note}>{copy.note}</p>
      <Button variant="danger" onClick={onConfirm}>
        {copy.confirm}
      </Button>
      <Button variant="outline" onClick={onCancel}>
        {copy.cancel}
      </Button>
    </Dialog>
  );
};

export default ConfirmDeleteDialog;

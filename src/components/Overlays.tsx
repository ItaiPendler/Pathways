import React from 'react';
import Modal, { ModalProps } from './Modal';

type OverlayProps = Omit<ModalProps, 'variant'> & { open: boolean };

export const BottomSheet: React.FC<OverlayProps> = ({ open, ...rest }) =>
  open ? <Modal variant="sheet" {...rest} /> : null;

export const Dialog: React.FC<OverlayProps> = ({ open, ...rest }) =>
  open ? <Modal variant="dialog" {...rest} /> : null;

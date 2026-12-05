import React from 'react';
import { Link, LinkProps } from 'react-router-dom';
import styles from './Button.module.css';

export type ButtonVariant = 'main' | 'outline' | 'danger' | 'link';

interface VariantProps {
  variant?: ButtonVariant;
  fullWidth?: boolean;
}

const buttonClass = ({ variant = 'main', fullWidth = true }: VariantProps, extra?: string) =>
  [styles.button, styles[variant], fullWidth && variant !== 'link' ? styles.block : '', extra]
    .filter(Boolean)
    .join(' ');

export const Button: React.FC<VariantProps & React.ButtonHTMLAttributes<HTMLButtonElement>> = ({
  variant,
  fullWidth,
  className,
  type = 'button',
  ...rest
}) => <button type={type} className={buttonClass({ variant, fullWidth }, className)} {...rest} />;

// A router link that looks like a button.
export const LinkButton: React.FC<VariantProps & LinkProps> = ({
  variant,
  fullWidth,
  className,
  ...rest
}) => <Link className={buttonClass({ variant, fullWidth }, className)} {...rest} />;

// A plain link (for example tel:) that looks like a button.
export const AnchorButton: React.FC<
  VariantProps & React.AnchorHTMLAttributes<HTMLAnchorElement>
> = ({ variant, fullWidth, className, ...rest }) => (
  <a className={buttonClass({ variant, fullWidth }, className)} {...rest} />
);

import React from 'react';
import type { CompanyIcon } from '../types';

type IconProps = { className?: string };

const Svg: React.FC<IconProps & { children: React.ReactNode }> = ({ className, children }) => (
  <svg
    className={className}
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    focusable="false"
  >
    {children}
  </svg>
);

// The app is RTL only, so "back" points to the right.
export const BackIcon: React.FC<IconProps> = (props) => (
  <Svg {...props}>
    <path d="M5 12h14M13 6l6 6-6 6" />
  </Svg>
);

export const CloseIcon: React.FC<IconProps> = (props) => (
  <Svg {...props}>
    <path d="M6 6l12 12M18 6L6 18" />
  </Svg>
);

export const PlusIcon: React.FC<IconProps> = (props) => (
  <Svg {...props}>
    <path d="M12 5v14M5 12h14" />
  </Svg>
);

export const PhoneIcon: React.FC<IconProps> = (props) => (
  <Svg {...props}>
    <path d="M5 4h4l2 5-2.5 1.5a11 11 0 005 5L15 13l5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2z" />
  </Svg>
);

export const TrashIcon: React.FC<IconProps> = (props) => (
  <Svg {...props}>
    <path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" />
  </Svg>
);

// Points in the reading direction of RTL text; used between the keys of a path.
export const ArrowPathIcon: React.FC<IconProps> = (props) => (
  <Svg {...props}>
    <path d="M19 12H5M11 6l-6 6 6 6" />
  </Svg>
);

export const CheckIcon: React.FC<IconProps> = (props) => (
  <Svg {...props}>
    <path d="M5 12l5 5L20 7" />
  </Svg>
);

// Points to the start of the line (left in RTL): "go deeper".
export const ChevronIcon: React.FC<IconProps> = (props) => (
  <Svg {...props}>
    <path d="M15 6l-6 6 6 6" />
  </Svg>
);

export const MoreIcon: React.FC<IconProps> = (props) => (
  <Svg {...props}>
    <path d="M12 5h.01M12 12h.01M12 19h.01" />
  </Svg>
);

export const PencilIcon: React.FC<IconProps> = (props) => (
  <Svg {...props}>
    <path d="M4 20h4L19 9l-4-4L4 16v4z" />
    <path d="M13.5 6.5l4 4" />
  </Svg>
);

export const InfoIcon: React.FC<IconProps> = (props) => (
  <Svg {...props}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 11v5M12 8h.01" />
  </Svg>
);

export const SearchIcon: React.FC<IconProps> = (props) => (
  <Svg {...props}>
    <circle cx="11" cy="11" r="7" />
    <path d="M20 20l-4-4" />
  </Svg>
);

export const RefreshIcon: React.FC<IconProps> = (props) => (
  <Svg {...props}>
    <path d="M20 11a8 8 0 00-14.9-4M4 4v4h4M4 13a8 8 0 0014.9 4M20 20v-4h-4" />
  </Svg>
);

export const EmptyMenuIcon: React.FC<IconProps> = (props) => (
  <Svg {...props}>
    <rect x="4" y="3" width="4" height="4" rx="1" />
    <rect x="10" y="3" width="4" height="4" rx="1" />
    <rect x="16" y="3" width="4" height="4" rx="1" />
    <rect x="4" y="10" width="4" height="4" rx="1" />
    <rect x="10" y="10" width="4" height="4" rx="1" strokeDasharray="2 2" />
    <rect x="16" y="10" width="4" height="4" rx="1" strokeDasharray="2 2" />
    <rect x="10" y="17" width="4" height="4" rx="1" strokeDasharray="2 2" />
  </Svg>
);

export const NotFoundIcon: React.FC<IconProps> = (props) => (
  <Svg {...props}>
    <circle cx="11" cy="11" r="7" />
    <path d="M20 20l-4-4M8.5 8.5l5 5M13.5 8.5l-5 5" />
  </Svg>
);

const COMPANY_GLYPHS: Record<CompanyIcon, React.ReactNode> = {
  bank: <path d="M3 10l9-6 9 6M5 10v8M9.7 10v8M14.3 10v8M19 10v8M3 20h18" />,
  insurance: <path d="M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6z" />,
  health: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 8v8M8 12h8" />
    </>
  ),
  electricity: <path d="M13 2L4 14h7l-1 8 9-12h-7z" />,
  cellular: (
    <>
      <rect x="7" y="2" width="10" height="20" rx="2" />
      <path d="M11 18h2" />
    </>
  ),
  internet: <path d="M4 10a12 12 0 0116 0M7.5 13.5a7 7 0 019 0M12 18h.01" />,
  water: <path d="M12 3s6 7 6 11a6 6 0 01-12 0c0-4 6-11 6-11z" />,
  other: (
    <>
      <circle cx="6" cy="12" r="1.2" />
      <circle cx="12" cy="12" r="1.2" />
      <circle cx="18" cy="12" r="1.2" />
    </>
  ),
};

export const CompanyGlyph: React.FC<IconProps & { icon: CompanyIcon }> = ({ icon, ...props }) => (
  <Svg {...props}>{COMPANY_GLYPHS[icon]}</Svg>
);

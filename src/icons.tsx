import type { ReactNode } from 'react';

function Icon({ children }: { children: ReactNode }) {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

export const IconToday = () => (
  <Icon>
    <rect x="4" y="5" width="16" height="15" rx="2" />
    <path d="M4 10h16M9 3v4M15 3v4M9.5 15l2 2 3.5-4" />
  </Icon>
);

export const IconPen = () => (
  <Icon>
    <path d="M4 20l1-4L16.5 4.5a2 2 0 0 1 3 3L8 19l-4 1z" />
    <path d="M14 7l3 3" />
  </Icon>
);

export const IconSearch = () => (
  <Icon>
    <circle cx="11" cy="11" r="6.5" />
    <path d="M16 16l4.5 4.5" />
  </Icon>
);

export const IconSpeaker = () => (
  <Icon>
    <path d="M4 10v4h3.5L12 18V6L7.5 10H4z" />
    <path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11" />
  </Icon>
);

export const IconReplay = () => (
  <Icon>
    <path d="M4 12a8 8 0 1 0 2.5-5.8" />
    <path d="M4 4v4.5h4.5" />
  </Icon>
);

/** Dấu hiệu thương hiệu: một ô 米字格 thu nhỏ. */
export const BrandMark = () => (
  <svg width="30" height="30" viewBox="0 0 30 30" aria-hidden="true">
    <rect x="1.5" y="1.5" width="27" height="27" fill="none" stroke="currentColor" strokeWidth="1.5" />
    <path
      d="M1.5 1.5L28.5 28.5M28.5 1.5L1.5 28.5M15 1.5V28.5M1.5 15H28.5"
      stroke="currentColor"
      strokeWidth="1"
      strokeDasharray="3 2.5"
      opacity="0.75"
    />
    <circle cx="15" cy="15" r="3" fill="currentColor" />
  </svg>
);

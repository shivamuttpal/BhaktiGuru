import React from 'react';

export function Mark({ className = '' }) {
  return (
    <svg className={className} viewBox="0 0 52 44" aria-hidden="true" fill="currentColor">
      <path d="M26 2Q11 19 26 34Q41 19 26 2" />
      <path d="M7 10Q19 14 23 34Q9 31 7 10M45 10Q33 14 29 34Q43 31 45 10" />
      <path d="M0 23Q9 25 21 36Q6 36 0 23M52 23Q43 25 31 36Q46 36 52 23M9 39Q26 34 43 39Q26 45 9 39" />
    </svg>
  );
}

export default function Logo() {
  return (
    <span className="logo">
      <Mark className="logo__mark" />
      <span className="logo__name">Bhakti<span>Guru</span></span>
    </span>
  );
}

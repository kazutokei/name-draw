import React from 'react';

/*
  Brand mark: a gift sitting on a glowing disc.
  Every colour is a theme variable, so the mark re-tints itself for each
  occasion (gold disc, deep-tone gift, action-colour ribbon).
  Kept to flat shapes so it reads at 16px (favicon) as well as in the navbar.
*/
export function LogoMark({ size = 40, title }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      role={title ? 'img' : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
      className="logo-mark"
    >
      <circle cx="24" cy="24" r="24" style={{ fill: 'var(--gold)' }} />
      <circle cx="24" cy="24" r="24" fill="#ffffff" opacity="0.18" />
      {/* bow */}
      <path d="M24 16.5c-2.2-4.6-7.6-5.4-7.6-2.2 0 2.4 4 2.6 7.6 2.2z" style={{ fill: 'var(--red)' }} />
      <path d="M24 16.5c2.2-4.6 7.6-5.4 7.6-2.2 0 2.4-4 2.6-7.6 2.2z" style={{ fill: 'var(--red)' }} />
      {/* lid + box */}
      <rect x="11" y="16.5" width="26" height="6.5" rx="1.8" style={{ fill: 'var(--night-800)' }} />
      <rect x="13" y="22" width="22" height="15" rx="1.8" style={{ fill: 'var(--night-700)' }} />
      {/* ribbon */}
      <rect x="22" y="16.5" width="4" height="20.5" style={{ fill: 'var(--red)' }} />
    </svg>
  );
}

function Logo() {
  return (
    <div className="brand" aria-label="Name Draw" role="img">
      <LogoMark size={40} />
      <span className="brand-word" aria-hidden="true">
        Name <span className="brand-word-accent">Draw</span>
      </span>
    </div>
  );
}

export default Logo;

import React from 'react';

/*
  Brand mark: a gift sitting on a full winter moon.
  - Gold disc  = the moon from the backdrop (warm, celebration without religion)
  - Navy gift  = the night sky colour, one simple silhouette
  - Red ribbon = the action colour used on every primary button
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
      <defs>
        <radialGradient id="logoMoon" cx="38%" cy="34%" r="70%">
          <stop offset="0" stopColor="#fff6dc" />
          <stop offset="0.6" stopColor="#f8d98a" />
          <stop offset="1" stopColor="#f0bd52" />
        </radialGradient>
      </defs>
      <circle cx="24" cy="24" r="24" fill="url(#logoMoon)" />
      {/* bow */}
      <path d="M24 16.5c-2.2-4.6-7.6-5.4-7.6-2.2 0 2.4 4 2.6 7.6 2.2z" fill="#c62828" />
      <path d="M24 16.5c2.2-4.6 7.6-5.4 7.6-2.2 0 2.4-4 2.6-7.6 2.2z" fill="#c62828" />
      {/* lid + box */}
      <rect x="11" y="16.5" width="26" height="6.5" rx="1.8" fill="#172d63" />
      <rect x="13" y="22" width="22" height="15" rx="1.8" fill="#1f3b78" />
      {/* ribbon */}
      <rect x="22" y="16.5" width="4" height="20.5" fill="#c62828" />
    </svg>
  );
}

function Logo() {
  return (
    <div className="brand" aria-label="Gift Exchange" role="img">
      <LogoMark size={40} />
      <span className="brand-word" aria-hidden="true">
        Gift <span className="brand-word-accent">Exchange</span>
      </span>
    </div>
  );
}

export default Logo;

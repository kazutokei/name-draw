import React, { useRef } from 'react';

// A row of chips where exactly one is selected. Behaves like radio buttons:
// Tab reaches the selected chip, arrow keys move between them.
function ChipGroup({ options, value, onChange, chipStyle, ...groupProps }) {
  const refs = useRef([]);
  const selected = Math.max(0, options.findIndex((o) => o.id === value));

  const handleKeyDown = (e) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const next = (selected + step + options.length) % options.length;
    onChange(options[next].id);
    refs.current[next]?.focus();
  };

  return (
    <div className="occasion-chips" role="radiogroup" onKeyDown={handleKeyDown} {...groupProps}>
      {options.map((o, i) => (
        <button
          key={o.id}
          ref={(el) => { refs.current[i] = el; }}
          type="button"
          role="radio"
          aria-checked={value === o.id}
          tabIndex={i === selected ? 0 : -1}
          className={`occasion-chip${value === o.id ? ' selected' : ''}`}
          style={chipStyle}
          onClick={() => onChange(o.id)}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export const PICK_MODES = [
  { id: 'anytime', label: 'Pick anytime' },
  { id: 'turn', label: 'Live turns' },
];

export default ChipGroup;

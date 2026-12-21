import React from 'react';

// Pre-planned ornament coordinates (percentage x, y) distributed across the tree tiers
const ORNAMENT_SLOTS = [
  { x: 50, y: 26 },
  { x: 42, y: 38 },
  { x: 58, y: 39 },
  { x: 35, y: 52 },
  { x: 50, y: 50 },
  { x: 65, y: 52 },
  { x: 28, y: 66 },
  { x: 43, y: 65 },
  { x: 58, y: 65 },
  { x: 72, y: 66 },
  { x: 24, y: 79 },
  { x: 39, y: 78 },
  { x: 53, y: 79 },
  { x: 67, y: 78 },
  { x: 77, y: 79 },
];

const BAUBLE_COLORS = [
  'var(--red)', // crimson red
  '#d97706', // warm gold
  '#1565c0', // winter blue
  '#2E7D32', // pine green
  '#ad1457', // berry
];

function ParticipantTree({ players = [], myPlayer }) {
  const treePlayers = players.slice(0, ORNAMENT_SLOTS.length);

  return (
    <div style={{
      width: '100%',
      maxWidth: '460px',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
    }}>
      {/* Tree + Ornaments Container */}
      <div style={{
        position: 'relative',
        width: '100%',
        aspectRatio: '1 / 1.08',
      }}>
        {/* Layered Pine Tree SVG */}
        <svg
          viewBox="0 0 400 430"
          style={{ width: '100%', height: '100%', display: 'block' }}
          aria-hidden="true"
        >
          {/* Ground shadow */}
          <ellipse cx="200" cy="404" rx="130" ry="16" fill="var(--frost-50)" opacity="0.9" />

          {/* Trunk */}
          <rect x="176" y="348" width="48" height="52" rx="6" fill="#6d4c41" />
          <rect x="176" y="348" width="48" height="10" fill="#5d4037" />

          {/* Tier 4 (Bottom) */}
          <path
            d="M200 185 L356 356 Q200 374 44 356 Z"
            fill="#1b4d1e"
          />
          {/* Tier 3 */}
          <path
            d="M200 125 L324 278 Q200 294 76 278 Z"
            fill="#245e28"
          />
          {/* Tier 2 */}
          <path
            d="M200 72 L292 200 Q200 214 108 200 Z"
            fill="#2E7D32"
          />
          {/* Tier 1 (Top) */}
          <path
            d="M200 32 L256 128 Q200 138 144 128 Z"
            fill="#388E3C"
          />

          {/* Subtle garland arcs */}
          <path
            d="M150 122 Q200 140 250 122"
            fill="none"
            stroke="#a5d6a7"
            strokeWidth="2"
            strokeDasharray="4 6"
            opacity="0.6"
          />
          <path
            d="M114 196 Q200 220 286 196"
            fill="none"
            stroke="#a5d6a7"
            strokeWidth="2"
            strokeDasharray="4 6"
            opacity="0.6"
          />
          <path
            d="M84 274 Q200 302 316 274"
            fill="none"
            stroke="#a5d6a7"
            strokeWidth="2"
            strokeDasharray="4 6"
            opacity="0.6"
          />

          {/* Topper Star */}
          <polygon
            points="200,10 206,24 221,25 209,35 213,50 200,42 187,50 191,35 179,25 194,24"
            fill="#fbc02d"
            stroke="#f57f17"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
        </svg>

        {/* Empty state prompt on tree */}
        {players.length === 0 && (
          <div style={{
            position: 'absolute',
            top: '56%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            background: 'rgba(255, 255, 255, 0.92)',
            color: 'var(--ink)',
            padding: '8px 16px',
            borderRadius: '10px',
            fontSize: '0.85rem',
            fontWeight: 500,
            border: '1px solid var(--frost-200)',
            whiteSpace: 'nowrap',
          }}>
            Waiting for players to join
          </div>
        )}

        {/* Ornament Baubles for each player */}
        {treePlayers.map((p, idx) => {
          const slot = ORNAMENT_SLOTS[idx];
          const isMe = p.id === myPlayer?.id;
          const baubleColor = BAUBLE_COLORS[idx % BAUBLE_COLORS.length];

          return (
            <div
              key={p.id}
              className="participant-bauble"
              data-name={`${p.name}${isMe ? ' (You)' : ''}`}
              tabIndex={0}
              aria-label={`${p.name}${isMe ? ', you' : ''}${(p.has_wishlist || p.wishlist) ? ', wishlist saved' : ''}`}
              style={{
                position: 'absolute',
                left: `${slot.x}%`,
                top: `${slot.y}%`,
                transform: 'translate(-50%, -50%)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
              }}
            >
              {/* Ornament hook / cap */}
              <div style={{
                width: '2px',
                height: '8px',
                background: '#fbc02d',
              }} />
              <div style={{
                width: '12px',
                height: '5px',
                background: '#f59e0b',
                borderRadius: '2px 2px 0 0',
              }} />

              {/* Bauble */}
              <div style={{
                width: '44px',
                height: '44px',
                borderRadius: '50%',
                background: baubleColor,
                padding: '3px',
                border: isMe ? '2.5px solid #ffffff' : '2px solid rgba(255,255,255,0.75)',
                boxShadow: isMe
                  ? '0 0 0 2px var(--red), 0 4px 10px rgba(0,0,0,0.25)'
                  : '0 3px 8px rgba(0,0,0,0.22)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                overflow: 'hidden',
              }}>
                {p.avatar_url ? (
                  <img
                    src={p.avatar_url}
                    alt={p.name}
                    style={{
                      width: '100%',
                      height: '100%',
                      borderRadius: '50%',
                      objectFit: 'cover',
                      background: 'white',
                    }}
                  />
                ) : (
                  <span style={{
                    color: 'white',
                    fontWeight: 600,
                    fontSize: '0.95rem',
                  }}>
                    {p.name?.charAt(0)?.toUpperCase() || '?'}
                  </span>
                )}
              </div>

            </div>
          );
        })}
      </div>

      {/* Readable name list keeps player labels from overlapping on the tree */}
      {players.length > 0 && (
        <div className="participant-name-list">
          {players.map((p) => {
            const isMe = p.id === myPlayer?.id;
            return (
              <div
                key={p.id}
                className={`participant-name-chip${isMe ? ' is-you' : ''}`}
                title={p.name}
              >
                {p.avatar_url && (
                  <img
                    src={p.avatar_url}
                    alt=""
                    style={{ width: '20px', height: '20px', borderRadius: '50%', objectFit: 'cover' }}
                  />
                )}
                <span>{p.name}{isMe ? ' (You)' : ''}</span>
              </div>
            );
          })}
        </div>
      )}

      {/* Quiet caption below tree */}
      <p className="participant-tree-caption">
        {players.length} {players.length === 1 ? 'participant' : 'participants'} on the tree
      </p>
    </div>
  );
}

export default React.memo(ParticipantTree);

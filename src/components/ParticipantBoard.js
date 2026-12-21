import React from 'react';

/*
  Lobby "who's here" view for every occasion except Christmas (which keeps the
  tree). Players sit on a ring around a live count; a second inner ring takes
  over once the first is full. Colours are theme variables.
*/

const OUTER_MAX = 10;
const INNER_MAX = 6;

function positionFor(index, total, radius, offset = -Math.PI / 2) {
  const angle = offset + (index / total) * Math.PI * 2;
  return {
    left: `${50 + Math.cos(angle) * radius}%`,
    top: `${50 + Math.sin(angle) * radius}%`,
  };
}

function Seat({ player, isMe, style }) {
  return (
    <div
      className="participant-bauble"
      data-name={`${player.name}${isMe ? ' (You)' : ''}`}
      tabIndex={0}
      aria-label={`${player.name}${isMe ? ', you' : ''}${(player.has_wishlist || player.wishlist) ? ', wishlist saved' : ''}`}
      style={{ position: 'absolute', transform: 'translate(-50%, -50%)', ...style }}
    >
      <div style={{
        width: '48px',
        height: '48px',
        borderRadius: '50%',
        background: 'var(--frost-0)',
        padding: '3px',
        border: isMe ? '2.5px solid var(--red)' : '2px solid rgba(255,255,255,0.85)',
        boxShadow: isMe
          ? '0 0 0 3px rgba(255,255,255,0.9), 0 6px 14px rgba(0,0,0,0.25)'
          : '0 4px 10px rgba(0,0,0,0.22)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
      }}>
        {player.avatar_url ? (
          <img
            src={player.avatar_url}
            alt={player.name}
            style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }}
          />
        ) : (
          <span style={{ color: 'var(--night-700)', fontWeight: 600 }}>
            {player.name?.charAt(0)?.toUpperCase() || '?'}
          </span>
        )}
      </div>
    </div>
  );
}

function ParticipantBoard({ players = [], myPlayer }) {
  const outer = players.slice(0, OUTER_MAX);
  const inner = players.slice(OUTER_MAX, OUTER_MAX + INNER_MAX);

  return (
    <div style={{
      width: '100%',
      maxWidth: '460px',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
    }}>
      <div style={{ position: 'relative', width: '100%', aspectRatio: '1 / 1' }}>
        {/* Table */}
        <div style={{
          position: 'absolute',
          inset: '4%',
          borderRadius: '50%',
          background: 'rgba(255, 255, 255, 0.14)',
          border: '2px dashed rgba(255, 255, 255, 0.55)',
          boxShadow: 'inset 0 0 60px rgba(255, 255, 255, 0.12)',
        }} />
        <div style={{
          position: 'absolute',
          inset: '24%',
          borderRadius: '50%',
          background: 'rgba(255, 255, 255, 0.92)',
          boxShadow: '0 10px 30px rgba(5, 12, 35, 0.3)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          textAlign: 'center',
          padding: '8px',
        }}>
          <span style={{ fontSize: '2.6rem', fontWeight: 700, lineHeight: 1, color: 'var(--night-700)', fontVariantNumeric: 'tabular-nums' }}>
            {players.length}
          </span>
          <span style={{ marginTop: '4px', fontSize: '0.85rem', fontWeight: 500, color: 'var(--ink-2)' }}>
            {players.length === 0 ? 'Waiting for players' : players.length === 1 ? 'player joined' : 'players joined'}
          </span>
        </div>

        {outer.map((p, i) => (
          <Seat
            key={p.id}
            player={p}
            isMe={p.id === myPlayer?.id}
            style={positionFor(i, Math.max(outer.length, 6), 42)}
          />
        ))}
        {inner.map((p, i) => (
          <Seat
            key={p.id}
            player={p}
            isMe={p.id === myPlayer?.id}
            style={positionFor(i, Math.max(inner.length, 3), 30, -Math.PI / 2 + 0.4)}
          />
        ))}
      </div>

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
    </div>
  );
}

export default React.memo(ParticipantBoard);

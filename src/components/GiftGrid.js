import React from 'react';
import { Gift, Lock } from 'lucide-react';

function GiftGrid({ players, myPlayer, canPickNow, onPick }) {
  const isSpectator = !myPlayer;

  return (
    <div className="grid-container">
      {players.map((_, i) => {
        const num = i + 1;
        const takenBy = players.find(p => p.picked_number === num);
        const isMine = myPlayer && takenBy?.id === myPlayer.id;

        const disabled = !!takenBy || !canPickNow || isSpectator;

        return (
          <button
            key={num}
            className={`gift-box-btn ${takenBy ? 'taken' : ''} ${isMine ? 'mine' : ''}`}
            onClick={() => !disabled && onPick(num)}
            disabled={disabled}
            style={{ fontVariantNumeric: 'tabular-nums', gap: '4px' }}
          >
            {takenBy ? (
              <>
                <Lock size={16} strokeWidth={1.5} />
                <span style={{ fontSize: '0.8rem', fontWeight: 500 }}>{takenBy.name}</span>
              </>
            ) : (
              <>
                <Gift size={18} strokeWidth={1.5} />
                <span style={{ fontSize: '0.95rem', fontWeight: 600 }}>#{num}</span>
              </>
            )}
          </button>
        );
      })}
    </div>
  );
}

export default React.memo(GiftGrid);

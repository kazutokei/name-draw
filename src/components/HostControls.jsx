import React from 'react';
import { RotateCcw, CheckCircle2, Eye } from 'lucide-react';

function HostControls({ isRevealed, actions, canViewMasterList = false, showMasterList = false, onToggleMasterList, hasSecretResult = false, pendingPlayers = [] }) {
  return (
    <div style={{
      background: 'var(--frost-50)',
      padding: '20px',
      borderRadius: '16px',
      marginBottom: '24px',
      border: '1px solid var(--frost-200)',
    }}>
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: '8px',
        marginBottom: '12px',
        flexWrap: 'wrap',
      }}>
        <span style={{
          fontSize: '0.8rem',
          fontWeight: 600,
          color: 'var(--ink)',
        }}>
          Host controls
        </span>
        <span style={{
          fontSize: '0.75rem',
          fontWeight: 500,
          color: 'var(--night-700)',
          background: 'var(--frost-100)',
          border: '1px solid var(--frost-300)',
          borderRadius: '999px',
          padding: '2px 10px',
        }}>
          Only visible to you
        </span>
      </div>

      {!isRevealed ? (
        <button
          className="btn-primary"
          onClick={actions.revealAll}
          style={{ background: 'var(--red)' }}
        >
          Reveal all results
        </button>
      ) : (
        <div style={{
          padding: '10px 14px',
          background: '#f0fdf4',
          color: '#166534',
          borderRadius: '10px',
          fontWeight: 600,
          fontSize: '0.9rem',
          border: '1px solid #bbf7d0',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '8px',
        }}>
          <CheckCircle2 size={16} strokeWidth={2} />
          <span>Results are live</span>
        </div>
      )}

      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: canViewMasterList ? 'space-between' : 'center',
        gap: '8px',
        marginTop: '10px',
        flexWrap: 'wrap',
      }}>
        {canViewMasterList && (
          <button
            type="button"
            onClick={onToggleMasterList}
            style={{
              flex: '1 1 auto',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
              padding: '8px 14px',
              minHeight: '36px',
              borderRadius: '999px',
              background: '#ffffff',
              border: '1px solid var(--frost-300)',
              color: 'var(--night-700)',
              fontFamily: 'inherit',
              fontSize: '0.84rem',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            <Eye size={15} strokeWidth={1.75} />
            <span>
              {showMasterList && hasSecretResult ? 'View my secret result' : showMasterList ? 'View participant results' : 'View master list'}
            </span>
          </button>
        )}

        <button
          type="button"
          onClick={actions.resetGame}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '6px',
            padding: '8px 16px',
            minHeight: '36px',
            borderRadius: '999px',
            background: 'var(--night-700)',
            border: 'none',
            color: '#ffffff',
            fontFamily: 'inherit',
            fontSize: '0.84rem',
            fontWeight: 600,
            cursor: 'pointer',
            boxShadow: '0 2px 8px rgba(31, 59, 120, 0.2)',
          }}
        >
          <RotateCcw size={14} strokeWidth={1.75} />
          <span>Reset game</span>
        </button>
      </div>

      {pendingPlayers.length > 0 && (
        <details className="host-players">
          <summary>Someone not around?</summary>
          <ul>
            {pendingPlayers.map((p) => (
              <li key={p.id}>
                <span>{p.left_at ? `${p.name} (left)` : p.name}</span>
                <button type="button" onClick={() => actions.pickForPlayer(p)} aria-label={`Pick for ${p.name}`}>
                  Pick for them
                </button>
              </li>
            ))}
          </ul>
        </details>
      )}
    </div>
  );
}

export default HostControls;

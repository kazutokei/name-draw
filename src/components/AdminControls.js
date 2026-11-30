import React from 'react';

function AdminControls({ isRevealed, actions, canViewMasterList, showMasterList, onToggleMasterList, hasSecretResult }) {
  return (
    <div style={{
      background: '#f4f7fd',
      padding: '20px',
      borderRadius: '16px',
      marginBottom: '24px',
      border: '1px solid #dfe7f4',
    }}>
      <p style={{
        margin: '0 0 12px 0',
        fontSize: '0.8rem',
        fontWeight: 500,
        color: '#4a5a78',
      }}>
        Host controls
      </p>

      {!isRevealed ? (
        <button
          className="btn-primary"
          onClick={actions.revealAll}
          style={{ background: '#C62828' }}
        >
          Reveal all results
        </button>
      ) : (
        <div style={{
          padding: '12px 16px',
          background: '#eef3fb',
          color: '#1f3b78',
          borderRadius: '10px',
          fontWeight: 600,
          textAlign: 'center',
          border: '1px solid #dfe7f4',
        }}>
          Results are live
        </div>
      )}

      {canViewMasterList && (
        <button
          className="btn-secondary"
          onClick={onToggleMasterList}
          style={{ marginTop: '12px' }}
        >
          {showMasterList && hasSecretResult ? 'View my secret result' : showMasterList ? 'View participant results' : 'View master list'}
        </button>
      )}

      <button
        className="btn-secondary"
        onClick={actions.resetGame}
        style={{ marginTop: '12px' }}
      >
        Reset game
      </button>
    </div>
  );
}

export default AdminControls;

import React from 'react';
import { APP_TEXT } from '../config';

function ResultsView({ players, myPlayer, isHost = false, showMasterList, isRevealed }) {
  // 1. MASTER LIST (Host / Spectator Mode)
  if (showMasterList) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {players.map((p) => {
          const giftNumber = p.picked_number;
          const gifter = giftNumber ? players[giftNumber - 1] : null;
          return (
            <div key={p.id} style={{
              background: '#fafbfe',
              padding: '16px 20px',
              borderRadius: '12px',
              textAlign: 'left',
              border: '1px solid #dfe7f4',
            }}>
              <div className="result-name" style={{ fontWeight: 600, fontSize: '1rem', color: '#13233f', marginBottom: '4px' }}>
                {p.name}
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px' }}>
                <span style={{ color: '#4a5a78', fontSize: '0.875rem' }}>Gets gift from</span>
                <span className="result-name" style={{ fontWeight: 600, color: '#C62828', textAlign: 'right' }}>{gifter ? gifter.name : 'Pending'}</span>
              </div>
            </div>
          );
        })}
      </div>
    );
  }

  // 2. SECRET PHASE
  if (!isRevealed) {
    return (
      <div style={{ padding: '40px 0' }}>
        <h2 style={{ margin: '0 0 8px 0', color: '#13233f' }}>
          {isHost ? 'All picks are in' : APP_TEXT.secretTitle}
        </h2>
        <p style={{ color: '#4a5a78', margin: 0 }}>
          {isHost
            ? "Use the host controls above to reveal everyone's match when you're ready."
            : APP_TEXT.secretBody}
        </p>
      </div>
    );
  }

  // 3. REVEALED PHASE
  const myGiftPerson = myPlayer?.picked_number ? players[myPlayer.picked_number - 1] : null;

  return (
    <div>
      <p style={{ color: '#4a5a78', fontSize: '0.9rem', fontWeight: 500, margin: '0 0 16px 0' }}>
        {APP_TEXT.revealHeader}
      </p>

      <div style={{
        background: '#fafbfe',
        border: '2px solid #C62828',
        borderRadius: '16px',
        padding: '32px 20px',
        margin: '0 0 24px 0',
      }}>
        {myGiftPerson ? (
          <>
            <div className="result-recipient-display">
              <h1 className="result-recipient-name">{myGiftPerson.name}</h1>
            </div>

            {myGiftPerson.wishlist && (
              <div style={{ marginTop: '24px' }}>
                <div style={{ fontSize: '0.8rem', fontWeight: 500, color: '#5f6d8a', marginBottom: '8px' }}>
                  Their wish
                </div>
                <div className="result-wishlist" style={{
                  background: '#eef3fb',
                  padding: '16px',
                  borderRadius: '10px',
                  color: '#13233f',
                  border: '1px solid #dfe7f4',
                }}>
                  {myGiftPerson.wishlist}
                </div>
              </div>
            )}
          </>
        ) : (
          <p style={{ color: '#4a5a78', margin: 0 }}>No number selected</p>
        )}
      </div>

      <p style={{ color: '#5f6d8a', fontSize: '0.875rem', margin: 0 }}>
        {APP_TEXT.revealQuote}
      </p>
    </div>
  );
}

export default ResultsView;

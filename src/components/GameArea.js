import React, { useState, useEffect } from 'react';
import { Eye } from 'lucide-react';
import { APP_TEXT } from '../config';
import HostControls from './HostControls';
import GiftGrid from './GiftGrid';
import ResultsView from './ResultsView';

function GameArea({ players, myPlayer, isHost, hostCanViewMaster = false, isGameOver, isRevealed, activePlayer, isMyTurn, myBroughtGift, actions }) {
  const showResults = isGameOver || isRevealed;
  const [showMasterList, setShowMasterList] = useState(false);

  useEffect(() => {
    if (myPlayer) {
      setShowMasterList(false);
    }
  }, [myPlayer]);

  return (
    <div className="game-card">
      <div className="status-bar" style={{ marginBottom: '20px', paddingBottom: '12px', borderBottom: '1px solid var(--frost-200)' }}>
        {showResults ? (
          <h2 style={{ margin: 0, color: 'var(--red)', fontWeight: 600 }}>
            {isRevealed ? APP_TEXT.resultsTitle : APP_TEXT.revealTitle}
          </h2>
        ) : activePlayer ? (
          isMyTurn ? (
            <h2 style={{ margin: 0, color: 'var(--night-700)', fontWeight: 600 }}>Your turn</h2>
          ) : (
            <h2 style={{ margin: 0, color: 'var(--ink-2)', fontWeight: 500 }}>Waiting for {activePlayer.name}</h2>
          )
        ) : null}
      </div>

      {!isHost && hostCanViewMaster && (
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '8px',
          background: 'var(--frost-100)',
          border: '1px solid var(--frost-300)',
          borderRadius: '10px',
          padding: '8px 12px',
          marginBottom: '16px',
          color: 'var(--night-700)',
          fontSize: '0.8rem',
          fontWeight: 500,
        }}>
          <Eye size={15} strokeWidth={1.75} style={{ flexShrink: 0 }} />
          <span>The host turned on master list access and can see who got whose gift once all picks are in.</span>
        </div>
      )}

      {isHost && (
        <HostControls
          isRevealed={isRevealed}
          actions={actions}
          canViewMasterList={hostCanViewMaster && showResults && !!myPlayer}
          showMasterList={showMasterList}
          onToggleMasterList={() => setShowMasterList(!showMasterList)}
          hasSecretResult={!!myPlayer}
        />
      )}

      {showResults ? (
        <ResultsView
          players={players}
          myPlayer={myPlayer}
          isHost={isHost}
          showMasterList={!myPlayer ? true : (isHost && hostCanViewMaster ? showMasterList : false)}
          isRevealed={isRevealed}
        />
      ) : (
        <GiftGrid
          players={players}
          myPlayer={myPlayer}
          isMyTurn={isMyTurn}
          myBroughtGift={myBroughtGift}
          onPick={actions.pickNumber}
        />
      )}
    </div>
  );
}

export default GameArea;

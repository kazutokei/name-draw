import React, { useState, useEffect } from 'react';
import { APP_TEXT } from '../config';
import AdminControls from './AdminControls';
import GiftGrid from './GiftGrid';
import ResultsView from './ResultsView';

function GameArea({ players, myPlayer, isHost, isAdmin = false, isGameOver, isRevealed, activePlayer, isMyTurn, myBroughtGift, actions }) {
  const showResults = isGameOver || isRevealed;
  const [showMasterList, setShowMasterList] = useState(false);

  useEffect(() => {
    if (myPlayer) {
      setShowMasterList(false);
    }
  }, [myPlayer]);

  return (
    <div className="game-card">
      <div className="status-bar" style={{ marginBottom: '20px', paddingBottom: '12px', borderBottom: '1px solid #dfe7f4' }}>
        {showResults ? (
          <h2 style={{ margin: 0, color: '#C62828', fontWeight: 600 }}>
            {isRevealed ? APP_TEXT.resultsTitle : APP_TEXT.revealTitle}
          </h2>
        ) : activePlayer ? (
          isMyTurn ? (
            <h2 style={{ margin: 0, color: '#1f3b78', fontWeight: 600 }}>Your turn</h2>
          ) : (
            <h2 style={{ margin: 0, color: '#4a5a78', fontWeight: 500 }}>Waiting for {activePlayer.name}</h2>
          )
        ) : null}
      </div>

      {isHost && (
        <AdminControls
          isRevealed={isRevealed}
          actions={actions}
          canViewMasterList={isAdmin && showResults}
          showMasterList={showMasterList}
          onToggleMasterList={() => setShowMasterList(!showMasterList)}
          hasSecretResult={!!myPlayer}
        />
      )}

      {showResults ? (
        <ResultsView
          players={players}
          myPlayer={myPlayer}
          showMasterList={isHost ? showMasterList : (!myPlayer)}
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

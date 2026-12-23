import React, { useState, useEffect } from 'react';
import { Eye } from 'lucide-react';
import { APP_TEXT } from '../config';
import HostControls from './HostControls';
import GiftGrid from './GiftGrid';
import ResultsView from './ResultsView';

function GameArea({
  players,
  myPlayer,
  isHost,
  hostCanViewMaster = false,
  pickMode = 'turn',
  isGameOver,
  isRevealed,
  activePlayer,
  isMyTurn,
  canPickNow = isMyTurn,
  hasPicked = false,
  unpickedPlayers = [],
  roomResults = null,
  actions,
}) {
  const showResults = isGameOver || isRevealed;
  const [showMasterList, setShowMasterList] = useState(false);
  const pickedCount = Math.max(0, players.length - unpickedPlayers.length);

  const myPlayerId = myPlayer?.id;
  useEffect(() => {
    if (myPlayerId) {
      setShowMasterList(false);
    }
  }, [myPlayerId]);

  return (
    <div className="game-card">
      <div className="status-bar" style={{ marginBottom: '20px', paddingBottom: '12px', borderBottom: '1px solid var(--frost-200)' }}>
        {showResults ? (
          <h2 style={{ margin: 0, color: 'var(--red)', fontWeight: 600 }}>
            {isRevealed ? APP_TEXT.resultsTitle : APP_TEXT.revealTitle}
          </h2>
        ) : pickMode === 'anytime' ? (
          !myPlayer ? (
            <h2 style={{ margin: 0, color: 'var(--ink-2)', fontWeight: 500 }}>Picking is open</h2>
          ) : hasPicked ? (
            <h2 style={{ margin: 0, color: 'var(--night-700)', fontWeight: 600 }}>You picked #{myPlayer.picked_number}</h2>
          ) : (
            <h2 style={{ margin: 0, color: 'var(--night-700)', fontWeight: 600 }}>Pick any available gift</h2>
          )
        ) : activePlayer ? (
          isMyTurn ? (
            <h2 style={{ margin: 0, color: 'var(--night-700)', fontWeight: 600 }}>Your turn</h2>
          ) : (
            <h2 style={{ margin: 0, color: 'var(--ink-2)', fontWeight: 500 }}>Waiting for {activePlayer.name}{activePlayer.left_at ? ' (left)' : ''}</h2>
          )
        ) : null}
      </div>

      {!showResults && pickMode === 'anytime' && players.length > 0 && (
        <div className="pick-progress-card">
          <div className="pick-progress-count">
            {pickedCount} of {players.length} picked
          </div>
          {unpickedPlayers.length > 0 && (
            <div className="pick-progress-pending">
              Still waiting on: {unpickedPlayers.map((p) => (p.left_at ? `${p.name} (left)` : p.name)).join(', ')}
            </div>
          )}
        </div>
      )}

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
          pendingPlayers={showResults ? [] : unpickedPlayers.filter((p) => p.id !== myPlayer?.id)}
        />
      )}

      {showResults ? (
        <ResultsView
          players={players}
          myPlayer={myPlayer}
          isHost={isHost}
          showMasterList={!myPlayer ? true : (isHost && hostCanViewMaster ? showMasterList : false)}
          isRevealed={isRevealed}
          roomResults={roomResults}
        />
      ) : (
        <GiftGrid
          players={players}
          myPlayer={myPlayer}
          canPickNow={canPickNow}
          onPick={actions.pickNumber}
        />
      )}
    </div>
  );
}

export default GameArea;

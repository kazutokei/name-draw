import React, { useState } from 'react';
import { supabase, generateRoomCode } from '../services/supabaseClient';
import { joinRoomByCode } from '../services/roomService';
import { showError } from '../services/alertService';
import { AVATARS } from '../assets/avatars';
import { OCCASIONS, suggestedName } from '../themes';

function Home({ guestProfile, onJoinRoom, occasion, onOccasionChange }) {
  const [joinCode, setJoinCode] = useState('');
  const [joinAsPlayer, setJoinAsPlayer] = useState(true);
  const [celebrationName, setCelebrationName] = useState(() => suggestedName(occasion));
  const [pickMode, setPickMode] = useState('anytime');
  const [pendingAction, setPendingAction] = useState(null); // null | 'create' | 'join'
  const [joinError, setJoinError] = useState('');
  const [nameError, setNameError] = useState('');

  const { id: guestId, name: displayName, avatarId } = guestProfile;
  const avatarUrl = AVATARS.find(a => a.id === avatarId)?.url || '';

  const handlePickOccasion = (id) => {
    onOccasionChange(id);
    setCelebrationName(suggestedName(id));
  };

  // --- CREATE A NEW ROOM ---
  const handleCreateRoom = async () => {
    const cleanName = celebrationName.trim();
    if (!cleanName) return setNameError('Give your celebration a name');

    setPendingAction('create');

    let room = null;
    let roomError = null;

    // Retry on rare 6-char room code collision (Postgres 23505)
    for (let attempt = 0; attempt < 3; attempt++) {
      const newCode = generateRoomCode();
      ({ data: room, error: roomError } = await supabase
        .from('rooms')
        .insert([{ code: newCode, host_id: guestId, occasion, occasion_name: cleanName, pick_mode: pickMode }])
        .select()
        .single());

      if (!roomError || roomError.code !== '23505') break;
    }

    if (roomError) {
      setPendingAction(null);
      return showError('Error creating room', roomError.message);
    }

    if (joinAsPlayer) {
      const { error: partError } = await supabase
        .from('participants')
        .insert([{
          room_id: room.id,
          guest_id: guestId,
          name: displayName,
          avatar_url: avatarUrl,
        }]);

      if (partError) {
        setPendingAction(null);
        return showError('Error joining room', partError.message);
      }
    }

    setPendingAction(null);
    onJoinRoom(room.id);
  };

  // --- JOIN AN EXISTING ROOM ---
  const handleJoinRoom = async () => {
    if (!joinCode) return setJoinError('Enter a room code');
    setPendingAction('join');

    const { room, errorTitle, errorMessage } = await joinRoomByCode(joinCode, guestProfile, avatarUrl);

    setPendingAction(null);
    if (errorTitle) {
      return showError(errorTitle, errorMessage);
    }

    onJoinRoom(room.id);
  };

  return (
    <div className="auth-container">
      <div className="auth-card" style={{ maxWidth: '480px' }}>

        {/* Profile summary */}
        <div className="profile-summary" style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '24px', textAlign: 'left' }}>
          <img
            src={avatarUrl}
            alt={displayName}
            style={{
              width: '56px',
              height: '56px',
              borderRadius: '50%',
              border: '2px solid var(--night-700)',
              objectFit: 'cover',
              flexShrink: 0,
            }}
          />
          <div>
            <h1 className="hero-title compact" style={{ margin: 0 }}>
              Party Lobby
            </h1>
            <p className="hero-subtitle" style={{ margin: 0, fontSize: '0.9rem' }}>
              Playing as {displayName}
            </p>
          </div>
        </div>

        {/* JOIN SECTION */}
        <div style={{
          background: 'var(--frost-50)',
          padding: '20px',
          borderRadius: '16px',
          border: '1px solid var(--frost-200)',
        }}>
          <label style={{
            display: 'block',
            textAlign: 'center',
            marginBottom: '12px',
            color: 'var(--ink-2)',
            fontWeight: 500,
            fontSize: '0.9rem',
          }}>
            Join with a room code
          </label>

          <div className="modern-input-group">
            <input
              className="modern-input"
              placeholder="ABC123"
              value={joinCode}
              onChange={e => { setJoinCode(e.target.value); setJoinError(''); }}
              maxLength={6}
              aria-label="Room code"
              style={{ textTransform: 'uppercase', letterSpacing: '4px', fontWeight: 600 }}
            />
            <button className="modern-btn" onClick={handleJoinRoom} disabled={pendingAction !== null}>
              {pendingAction === 'join' ? 'Joining...' : 'Join'}
            </button>
          </div>
          {joinError && (
            <p role="alert" style={{ color: 'var(--red)', fontSize: '0.85rem', margin: '8px 0 0', textAlign: 'center' }}>{joinError}</p>
          )}
        </div>

        <div style={{
          textAlign: 'center',
          color: 'var(--ink-3)',
          fontWeight: 500,
          margin: '20px 0',
          fontSize: '0.85rem',
        }}>
          or
        </div>

        {/* CREATE / HOST SECTION */}
        <div style={{
          border: '1.5px dashed var(--night-700)',
          padding: '20px',
          borderRadius: '16px',
          background: 'var(--frost-100)',
        }}>
          <h3 style={{ color: 'var(--ink)', marginTop: 0, marginBottom: '14px', textAlign: 'center', fontSize: '1.05rem' }}>
            Host a new room
          </h3>

          <div style={{ textAlign: 'left', marginBottom: '14px' }}>
            <div id="occasion-label" style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--ink)', marginBottom: '8px' }}>
              What are you celebrating?
            </div>
            <div className="occasion-chips" role="radiogroup" aria-labelledby="occasion-label">
              {OCCASIONS.map((o) => (
                <button
                  key={o.id}
                  type="button"
                  role="radio"
                  aria-checked={occasion === o.id}
                  className={`occasion-chip${occasion === o.id ? ' selected' : ''}`}
                  onClick={() => handlePickOccasion(o.id)}
                >
                  {o.label}
                </button>
              ))}
            </div>
          </div>

          <div className="input-group" style={{ marginBottom: '14px' }}>
            <label htmlFor="celebration-name">Name of celebration</label>
            <input
              id="celebration-name"
              type="text"
              value={celebrationName}
              onChange={e => { setCelebrationName(e.target.value); setNameError(''); }}
              placeholder={`e.g. Office party ${new Date().getFullYear()}`}
              maxLength={40}
            />
            {nameError && (
              <p role="alert" style={{ color: 'var(--red)', fontSize: '0.85rem', margin: '6px 0 0' }}>{nameError}</p>
            )}
          </div>

          <div style={{ textAlign: 'left', marginBottom: '14px' }}>
            <div id="pick-mode-label" style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--ink)', marginBottom: '8px' }}>
              Picking mode
            </div>
            <div className="occasion-chips" role="radiogroup" aria-labelledby="pick-mode-label">
              <button
                type="button"
                role="radio"
                aria-checked={pickMode === 'anytime'}
                className={`occasion-chip${pickMode === 'anytime' ? ' selected' : ''}`}
                onClick={() => setPickMode('anytime')}
              >
                Pick anytime
              </button>
              <button
                type="button"
                role="radio"
                aria-checked={pickMode === 'turn'}
                className={`occasion-chip${pickMode === 'turn' ? ' selected' : ''}`}
                onClick={() => setPickMode('turn')}
              >
                Live turns
              </button>
            </div>
            <p style={{ fontSize: '0.8rem', color: 'var(--ink-2)', margin: '8px 0 0', lineHeight: 1.4 }}>
              {pickMode === 'anytime'
                ? "Friends can join first, then pick a gift in any order whenever they're free."
                : 'Players take turns one by one — best when everyone is together live.'}
            </p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px', justifyContent: 'center' }}>
            <input
              type="checkbox"
              id="joinCheck"
              style={{ width: '16px', height: '16px', accentColor: 'var(--night-700)' }}
              checked={joinAsPlayer}
              onChange={e => setJoinAsPlayer(e.target.checked)}
            />
            <label htmlFor="joinCheck" style={{ cursor: 'pointer', color: 'var(--ink-2)', fontWeight: 500, fontSize: '0.9rem' }}>
              I want to join as a player too
            </label>
          </div>
          <button
            className="btn-primary"
            style={{ width: '100%' }}
            onClick={handleCreateRoom}
            disabled={pendingAction !== null}
          >
            {pendingAction === 'create' ? 'Creating room...' : 'Create & host'}
          </button>
        </div>

      </div>
    </div>
  );
}

export default Home;

import React, { useState } from 'react';
import { supabase, generateRoomCode } from '../services/supabaseClient';
import { showError, showToast } from '../services/alertService';
import { AVATARS } from '../assets/christmasAvatars';

function Home({ guestProfile, onJoinRoom }) {
  const [joinCode, setJoinCode] = useState('');
  const [joinAsPlayer, setJoinAsPlayer] = useState(true);
  const [pendingAction, setPendingAction] = useState(null); // null | 'create' | 'join'

  const { id: guestId, name: displayName, avatarId } = guestProfile;
  const avatarUrl = AVATARS.find(a => a.id === avatarId)?.url || '';

  // --- CREATE A NEW ROOM ---
  const handleCreateRoom = async () => {
    setPendingAction('create');
    const newCode = generateRoomCode();

    const { data: room, error: roomError } = await supabase
      .from('rooms')
      .insert([{ code: newCode, host_id: guestId }])
      .select()
      .single();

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
    if (!joinCode) return showToast('Enter a room code', 'warning');
    setPendingAction('join');

    // 1. Find Room
    const { data: room, error: findError } = await supabase
      .from('rooms')
      .select('*')
      .eq('code', joinCode.toUpperCase())
      .single();

    if (findError || !room) {
      setPendingAction(null);
      return showError('Room not found', 'Check the code and try again.');
    }

    // 2. Add Player to Room (avoid duplicates)
    const { data: existing } = await supabase
      .from('participants')
      .select('*')
      .eq('room_id', room.id)
      .eq('guest_id', guestId)
      .single();

    if (!existing) {
      const { error: joinError } = await supabase
        .from('participants')
        .insert([{
          room_id: room.id,
          guest_id: guestId,
          name: displayName,
          avatar_url: avatarUrl,
        }]);

      if (joinError) {
        setPendingAction(null);
        return showError('Join failed', joinError.message);
      }
    }

    setPendingAction(null);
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
              border: '2px solid #1f3b78',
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
          background: '#f4f7fd',
          padding: '20px',
          borderRadius: '16px',
          border: '1px solid #dfe7f4',
        }}>
          <label style={{
            display: 'block',
            textAlign: 'center',
            marginBottom: '12px',
            color: '#4a5a78',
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
              onChange={e => setJoinCode(e.target.value)}
              maxLength={6}
              aria-label="Room code"
              style={{ textTransform: 'uppercase', letterSpacing: '4px', fontWeight: 600 }}
            />
            <button className="modern-btn" onClick={handleJoinRoom} disabled={pendingAction !== null}>
              {pendingAction === 'join' ? 'Joining...' : 'Join'}
            </button>
          </div>
        </div>

        <div style={{
          textAlign: 'center',
          color: '#5f6d8a',
          fontWeight: 500,
          margin: '20px 0',
          fontSize: '0.85rem',
        }}>
          or
        </div>

        {/* CREATE / HOST SECTION */}
        <div style={{
          border: '1.5px dashed #1f3b78',
          padding: '20px',
          borderRadius: '16px',
          background: '#eef3fb',
        }}>
          <h3 style={{ color: '#13233f', marginTop: 0, marginBottom: '12px', textAlign: 'center', fontSize: '1.05rem' }}>
            Host a new room
          </h3>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px', justifyContent: 'center' }}>
            <input
              type="checkbox"
              id="joinCheck"
              style={{ width: '16px', height: '16px', accentColor: '#1f3b78' }}
              checked={joinAsPlayer}
              onChange={e => setJoinAsPlayer(e.target.checked)}
            />
            <label htmlFor="joinCheck" style={{ cursor: 'pointer', color: '#4a5a78', fontWeight: 500, fontSize: '0.9rem' }}>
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

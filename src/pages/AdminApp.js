import React, { useState, useEffect } from 'react';
import { supabase, generateRoomCode } from '../services/supabaseClient';
import { showToast, showConfirm, showError } from '../services/alertService';
import AuthScreen from '../components/AuthScreen';
import Lobby from '../components/Lobby';
import GameArea from '../components/GameArea';
import WinterScene from '../components/WinterScene';
import Logo from '../components/Logo';

// Admin-only create room panel
function AdminHome({ session, onJoinRoom }) {
  const [displayName, setDisplayName] = useState('');
  const [joinAsPlayer, setJoinAsPlayer] = useState(true);
  const [loading, setLoading] = useState(false);

  const handleCreateRoom = async () => {
    if (joinAsPlayer && !displayName) return showToast('Enter your name to play', 'warning');
    setLoading(true);
    const newCode = generateRoomCode();
    const userId  = session.user.id;

    const { data: room, error: roomError } = await supabase
      .from('rooms')
      .insert([{ code: newCode, host_id: userId }])
      .select()
      .single();

    if (roomError) {
      setLoading(false);
      return showError('Error creating room', roomError.message);
    }

    if (joinAsPlayer) {
      const { error: partError } = await supabase
        .from('participants')
        .insert([{ room_id: room.id, guest_id: userId, name: displayName, avatar_url: '' }]);

      if (partError) {
        setLoading(false);
        return showError('Error joining', partError.message);
      }
    }

    setLoading(false);
    onJoinRoom(room.id);
  };

  return (
    <div className="auth-container">
      <div className="auth-card" style={{ maxWidth: '480px' }}>
        <h1 className="hero-title">Host panel</h1>
        <p className="hero-subtitle">Create a new gift exchange room</p>

        <div className="input-group">
          <label>Your nickname (if playing)</label>
          <input
            placeholder="Host"
            value={displayName}
            onChange={e => setDisplayName(e.target.value)}
          />
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', margin: '16px 0 24px 0' }}>
          <input
            type="checkbox"
            id="joinCheck"
            style={{ width: '16px', height: '16px', accentColor: '#1f3b78' }}
            checked={joinAsPlayer}
            onChange={e => setJoinAsPlayer(e.target.checked)}
          />
          <label htmlFor="joinCheck" style={{ cursor: 'pointer', color: '#4a5a78', fontWeight: 500, fontSize: '0.9rem' }}>
            Join as a participant
          </label>
        </div>

        <button
          className="btn-primary"
          style={{ width: '100%', padding: '16px' }}
          onClick={handleCreateRoom}
          disabled={loading}
        >
          {loading ? 'Creating room' : 'Create room'}
        </button>
      </div>
    </div>
  );
}

// Full admin app with auth gate
function AdminApp() {
  const [session, setSession]         = useState(null);
  const [roomId, setRoomId]           = useState(null);
  const [roomData, setRoomData]       = useState(null);
  const [participants, setParticipants] = useState([]);
  const [myParticipant, setMyParticipant] = useState(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => setSession(session));
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });
    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!roomId || !session) return;
    fetchRoomData();

    const participantChannel = supabase.channel(`admin_participants_${roomId}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'participants', filter: `room_id=eq.${roomId}` },
        () => fetchParticipants())
      .subscribe();

    const roomChannel = supabase.channel(`admin_room_${roomId}`)
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'rooms', filter: `id=eq.${roomId}` },
        (payload) => setRoomData(payload.new))
      .subscribe();

    return () => {
      supabase.removeChannel(participantChannel);
      supabase.removeChannel(roomChannel);
    };
    // eslint-disable-next-line
  }, [roomId, session]);

  const fetchRoomData = async () => {
    const { data: r } = await supabase.from('rooms').select('*').eq('id', roomId).single();
    if (r) setRoomData(r);
    fetchParticipants();
  };

  const fetchParticipants = async () => {
    const { data: p } = await supabase
      .from('participants').select('*')
      .eq('room_id', roomId)
      .order('joined_at', { ascending: true });
    if (p) {
      setParticipants(p);
      const me = p.find(user => user.guest_id === session.user.id);
      setMyParticipant(me);
    }
  };

  const handleLogout    = async () => { await supabase.auth.signOut(); setSession(null); setRoomId(null); setRoomData(null); };
  const handleLeaveRoom = ()        => { setRoomId(null); setRoomData(null); setParticipants([]); setMyParticipant(null); };

  const actions = {
    startGame: async () => {
      await supabase.from('rooms').update({ is_started: true, reveal_phase: false }).eq('id', roomId);
      showToast('Game started', 'success');
    },
    updatePriceRule: async (val) => {
      await supabase.from('rooms').update({ price_rule: val }).eq('id', roomId);
      showToast('Budget updated', 'success');
    },
    saveWishlist: async (val) => {
      await supabase.from('participants').update({ wishlist: val }).eq('id', myParticipant.id);
    },
    pickNumber: async (num) => {
      const active = participants.find(p => p.picked_number === null);
      if (active?.id !== myParticipant?.id) return showToast('Wait your turn', 'warning');
      if (participants.some(p => p.picked_number === num)) return showToast('That number is taken', 'error');
      await supabase.from('participants').update({ picked_number: num }).eq('id', myParticipant.id);
      showToast(`Picked #${num}`, 'success');
    },
    revealAll: async () => {
      const confirmed = await showConfirm('Reveal results?', 'This will show everyone who got who. There is no going back.');
      if (confirmed) await supabase.from('rooms').update({ reveal_phase: true }).eq('id', roomId);
    },
    resetGame: async () => {
      const confirmed = await showConfirm('Reset game?', 'This clears all picks and restarts the lobby.', 'Reset');
      if (confirmed) {
        await supabase.from('rooms').update({ is_started: false, reveal_phase: false, price_rule: 'Open budget' }).eq('id', roomId);
        await supabase.from('participants').update({ picked_number: null }).eq('room_id', roomId);
        showToast('Game reset', 'info');
      }
    },
  };

  const isHost        = roomData?.host_id === session?.user?.id;
  const activePlayer  = participants.find(p => p.picked_number === null);
  const isMyTurn      = activePlayer?.id === myParticipant?.id;
  const isGameOver    = participants.length > 0 && !activePlayer;
  const myBroughtGift = myParticipant ? participants.findIndex(p => p.id === myParticipant.id) + 1 : -1;

  return (
    <div className="App">
      <WinterScene />
      <nav className="navbar">
        <Logo />
        {session && (
          <div className="navbar-actions">
            {roomId && <button className="logout leave-room" onClick={handleLeaveRoom}>Leave room</button>}
            <button className="logout" onClick={handleLogout}>Log out</button>
          </div>
        )}
      </nav>

      <div className={`main-content${roomData?.reveal_phase ? ' results-layout' : ''}`}>
        {!session ? (
          <>
            <div className="text-section"><AuthScreen /></div>
            <div className="image-section"><img src="/cat-gift.png" alt="" className="hero-image" /></div>
          </>
        ) : !roomId ? (
          <>
            <div className="text-section"><AdminHome session={session} onJoinRoom={setRoomId} /></div>
            <div className="image-section"><img src="/cat-gift.png" alt="" className="hero-image" /></div>
          </>
        ) : !roomData ? (
          <div className="page-loading">Loading party</div>
        ) : (
          <>
            <div className="text-section">
              {!roomData.is_started ? (
                <Lobby
                  roomCode={roomData.code}
                  players={participants}
                  myPlayer={myParticipant}
                  isHost={isHost}
                  actions={actions}
                  priceRule={roomData.price_rule}
                />
              ) : (
                <GameArea
                  players={participants}
                  myPlayer={myParticipant}
                  isHost={isHost}
                  isAdmin
                  isGameOver={isGameOver}
                  isRevealed={roomData.reveal_phase}
                  activePlayer={activePlayer}
                  isMyTurn={isMyTurn}
                  myBroughtGift={myBroughtGift}
                  actions={actions}
                />
              )}
            </div>
            {!roomData.reveal_phase && (
              <div className="image-section">
                <img src="/cat-gift.png" alt="" className="hero-image" />
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default AdminApp;

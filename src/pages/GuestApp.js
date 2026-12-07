import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Pencil, ChevronDown, RotateCcw, ShieldCheck, FileText } from 'lucide-react';
import { supabase } from '../services/supabaseClient';
import { showToast, showConfirm } from '../services/alertService';
import { getGuestProfile, clearGuestProfile, getProfileDaysLeft } from '../services/guestProfile';
import { AVATARS } from '../assets/avatars';
import ProfileSetup from '../components/ProfileSetup';
import Home from '../components/Home';
import Lobby from '../components/Lobby';
import GameArea from '../components/GameArea';
import ParticipantTree from '../components/ParticipantTree';
import ParticipantBoard from '../components/ParticipantBoard';
import ThemeScene from '../components/ThemeScene';
import ThemeHero from '../components/ThemeHero';
import { DEFAULT_OCCASION, getOccasion, applyTheme } from '../themes';
import Logo from '../components/Logo';

function GuestApp() {
  const [guestProfile, setGuestProfile] = useState(null);
  const [profileChecked, setProfileChecked] = useState(false);
  const [editingProfile, setEditingProfile] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [previewOccasion, setPreviewOccasion] = useState(DEFAULT_OCCASION);

  const [roomId, setRoomId]           = useState(null);
  const [roomData, setRoomData]       = useState(null);
  const [participants, setParticipants] = useState([]);

  const menuRef = useRef(null);

  // --- CHECK PROFILE ON LOAD ---
  useEffect(() => {
    const profile = getGuestProfile();
    setGuestProfile(profile);
    setProfileChecked(true);
  }, []);

  // --- CLOSE PROFILE MENU ON OUTSIDE CLICK ---
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // --- ROOM LISTENER ---
  useEffect(() => {
    if (!roomId || !guestProfile) return;

    fetchRoomData();

    const applyParticipantEvent = (payload) => {
      setParticipants((prev) => {
        if (payload.eventType === 'INSERT') {
          const row = payload.new;
          if (!row || prev.some((p) => p.id === row.id)) return prev;
          return [...prev, row].sort((a, b) =>
            String(a.joined_at || '').localeCompare(String(b.joined_at || ''))
          );
        }
        if (payload.eventType === 'UPDATE') {
          const row = payload.new;
          if (!row) return prev;
          const exists = prev.some((p) => p.id === row.id);
          return exists
            ? prev.map((p) => (p.id === row.id ? row : p))
            : [...prev, row].sort((a, b) =>
                String(a.joined_at || '').localeCompare(String(b.joined_at || ''))
              );
        }
        if (payload.eventType === 'DELETE') {
          const oldId = payload.old?.id;
          return oldId ? prev.filter((p) => p.id !== oldId) : prev;
        }
        return prev;
      });
    };

    const channel = supabase
      .channel(`room_${roomId}`)
      .on('postgres_changes', {
        event: '*', schema: 'public', table: 'participants',
        filter: `room_id=eq.${roomId}`,
      }, applyParticipantEvent)
      .on('postgres_changes', {
        event: 'UPDATE', schema: 'public', table: 'rooms',
        filter: `id=eq.${roomId}`,
      }, (payload) => setRoomData(payload.new))
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
    // eslint-disable-next-line
  }, [roomId, guestProfile]);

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
    }
  };

  const myParticipant = participants.find(user => user.guest_id === guestProfile?.id) || null;

  const handleLeaveRoom = () => {
    setRoomId(null);
    setRoomData(null);
    setParticipants([]);
  };

  const handleProfileComplete = async (profile) => {
    setGuestProfile(profile);
    setEditingProfile(false);

    // Keep active room participant row in sync if already joined
    if (myParticipant) {
      const avatarUrl = AVATARS.find(a => a.id === profile.avatarId)?.url || '';
      await supabase
        .from('participants')
        .update({ name: profile.name, avatar_url: avatarUrl })
        .eq('id', myParticipant.id);
      showToast('Profile updated', 'success');
    }
  };

  const handleResetProfile = () => {
    clearGuestProfile();
    setMenuOpen(false);
    setEditingProfile(false);
    handleLeaveRoom();
    setGuestProfile(null);
  };

  // --- GAME ACTIONS ---
  const actions = {
    startGame: async () => {
      await supabase.from('rooms').update({ is_started: true, reveal_phase: false }).eq('id', roomId);
      showToast('Game started', 'success');
    },
    updatePriceRule: async (val) => {
      await supabase.from('rooms').update({ price_rule: val }).eq('id', roomId);
      showToast('Budget updated', 'success');
    },
    toggleHostMaster: async (val) => {
      const { error } = await supabase.from('rooms').update({ host_can_view_master: val }).eq('id', roomId);
      if (error) {
        return showToast('Run the Supabase migration to enable this option', 'warning');
      }
      showToast(val ? 'Master list enabled for host' : 'Master list hidden from host', 'info');
    },
    saveWishlist: async (val) => {
      await supabase.from('participants').update({ wishlist: val }).eq('id', myParticipant.id);
    },
    pickNumber: async (num) => {
      const active = participants.find(p => p.picked_number === null);
      if (active?.id !== myParticipant?.id) return showToast('Wait your turn', 'warning');
      if (participants.some(p => p.picked_number === num)) return showToast('That number is already taken', 'error');
      const { error } = await supabase
        .from('participants')
        .update({ picked_number: num })
        .eq('id', myParticipant.id);
      if (error) {
        if (error.code === '23505') {
          fetchParticipants();
          return showToast('That number was just taken', 'error');
        }
        return showToast('Could not save your pick. Try again.', 'error');
      }
      showToast(`Picked #${num}`, 'success');
    },
    revealAll: async () => {
      const confirmed = await showConfirm(
        'Reveal results?',
        'This will show everyone who got who. There is no going back.'
      );
      if (confirmed) {
        await supabase.from('rooms').update({ reveal_phase: true }).eq('id', roomId);
      }
    },
    resetGame: async () => {
      const confirmed = await showConfirm(
        'Reset game?',
        'This clears all picked numbers and restarts the lobby.',
        'Reset'
      );
      if (confirmed) {
        await supabase.from('rooms').update({ is_started: false, reveal_phase: false, price_rule: 'Open budget' }).eq('id', roomId);
        await supabase.from('participants').update({ picked_number: null }).eq('room_id', roomId);
        showToast('Game reset', 'info');
      }
    },
  };

  // --- DERIVED STATE ---
  const isHost        = roomData?.host_id === guestProfile?.id;
  const activePlayer  = participants.find(p => p.picked_number === null);
  const isMyTurn      = activePlayer?.id === myParticipant?.id;
  const isGameOver    = participants.length > 0 && !activePlayer;
  const myBroughtGift = myParticipant ? participants.findIndex(p => p.id === myParticipant.id) + 1 : -1;

  const currentAvatarUrl = guestProfile
    ? AVATARS.find(a => a.id === guestProfile.avatarId)?.url || ''
    : '';
  const daysLeft = guestProfile ? getProfileDaysLeft() : 0;

  // --- THEME ---
  // Inside a room the room's occasion decides the look for everyone; before
  // that, the host sees a live preview of whatever occasion they are picking.
  const activeOccasionId = roomId && roomData
    ? (roomData.occasion || DEFAULT_OCCASION)
    : previewOccasion;
  const occasion = getOccasion(activeOccasionId);
  const occasionName = roomData?.occasion_name || '';

  useEffect(() => {
    applyTheme(activeOccasionId);
  }, [activeOccasionId]);

  // --- RENDER ---
  if (!profileChecked) return null;

  const heroPicture = occasion.theme === 'christmas'
    ? <img src="/cat-gift.png" alt="" className="hero-image" />
    : <ThemeHero occasion={occasion.id} />;

  const heroArt = (
    <div className="image-section">
      <p className="scene-greeting">{occasion.greeting}</p>
      <p className="scene-greeting-sub">{occasion.tagline}</p>
      {heroPicture}
    </div>
  );

  return (
    <div className="App">
      <ThemeScene theme={occasion.theme} />
      <nav className="navbar">
        <Logo />
        <div className="navbar-actions">
          {roomId && (
            <button className="logout leave-room" onClick={handleLeaveRoom}>Leave room</button>
          )}

          {guestProfile && !editingProfile && (
            <div ref={menuRef} style={{ position: 'relative' }}>
              <button
                className="logout guest-profile-button"
                onClick={() => setMenuOpen(!menuOpen)}
                aria-expanded={menuOpen}
                aria-haspopup="menu"
                aria-label={`Profile menu for ${guestProfile.name}`}
              >
                {currentAvatarUrl && (
                  <img
                    src={currentAvatarUrl}
                    alt=""
                    style={{
                      width: '28px',
                      height: '28px',
                      borderRadius: '50%',
                      objectFit: 'cover',
                      border: '1.5px solid var(--night-700)',
                    }}
                  />
                )}
                <span className="guest-profile-name">{guestProfile.name}</span>
                <ChevronDown size={16} strokeWidth={1.5} style={{ color: 'var(--ink-2)', flexShrink: 0 }} />
              </button>

              {menuOpen && (
                <div className="profile-menu" role="menu">
                  <div className="profile-menu-meta">
                    Saved for {daysLeft} {daysLeft === 1 ? 'day' : 'days'}
                  </div>

                  <button
                    type="button"
                    role="menuitem"
                    className="profile-menu-item"
                    onClick={() => { setMenuOpen(false); setEditingProfile(true); }}
                  >
                    <Pencil size={16} strokeWidth={1.5} style={{ color: 'var(--ink-2)' }} />
                    <span>Edit profile</span>
                  </button>

                  <button
                    type="button"
                    role="menuitem"
                    className="profile-menu-item danger"
                    onClick={handleResetProfile}
                  >
                    <RotateCcw size={16} strokeWidth={1.5} />
                    <span>Switch guest</span>
                  </button>

                  <div style={{ height: '1px', background: 'var(--frost-200)', margin: '4px 0' }} />

                  <Link
                    to="/privacy"
                    role="menuitem"
                    className="profile-menu-item"
                    onClick={() => setMenuOpen(false)}
                    style={{ textDecoration: 'none' }}
                  >
                    <ShieldCheck size={16} strokeWidth={1.5} style={{ color: 'var(--ink-2)' }} />
                    <span>Privacy Policy</span>
                  </Link>

                  <Link
                    to="/terms"
                    role="menuitem"
                    className="profile-menu-item"
                    onClick={() => setMenuOpen(false)}
                    style={{ textDecoration: 'none' }}
                  >
                    <FileText size={16} strokeWidth={1.5} style={{ color: 'var(--ink-2)' }} />
                    <span>Terms of Use</span>
                  </Link>
                </div>
              )}
            </div>
          )}
        </div>
      </nav>

      <div className={`main-content${roomData?.reveal_phase ? ' results-layout' : ''}`}>
        {/* 1. No profile → show setup */}
        {!guestProfile || editingProfile ? (
          <>
            <div className="text-section">
              <ProfileSetup
                existingProfile={editingProfile ? guestProfile : null}
                onComplete={handleProfileComplete}
                onCancel={() => setEditingProfile(false)}
              />
            </div>
            {heroArt}
          </>
        ) : !roomId ? (
          /* 2. Profile exists, no room → show Home (room entry) */
          <>
            <div className="text-section">
              <Home
                guestProfile={guestProfile}
                onJoinRoom={setRoomId}
                occasion={previewOccasion}
                onOccasionChange={setPreviewOccasion}
              />
            </div>
            {heroArt}
          </>
        ) : !roomData ? (
          /* 3. Loading room */
          <div className="page-loading">Loading party</div>
        ) : (
          /* 4. Inside a room */
          <>
            <div className="text-section">
              {!roomData.is_started ? (
                <Lobby
                  roomCode={roomData.code}
                  occasionName={occasionName}
                  occasionLabel={occasion.label}
                  players={participants}
                  myPlayer={myParticipant}
                  isHost={isHost}
                  hostCanViewMaster={!!roomData.host_can_view_master}
                  actions={actions}
                  priceRule={roomData.price_rule}
                />
              ) : (
                <GameArea
                  players={participants}
                  myPlayer={myParticipant}
                  isHost={isHost}
                  hostCanViewMaster={!!roomData.host_can_view_master}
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
                {!roomData.is_started ? (
                  occasion.theme === 'christmas'
                    ? <ParticipantTree players={participants} myPlayer={myParticipant} />
                    : <ParticipantBoard players={participants} myPlayer={myParticipant} />
                ) : (
                  heroPicture
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default GuestApp;

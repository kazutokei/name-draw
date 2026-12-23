import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Pencil, ChevronDown, ShieldCheck, FileText, Sparkles, ExternalLink, X } from 'lucide-react';
import { supabase } from '../services/supabaseClient';
import { showToast, showConfirm, showError } from '../services/alertService';
import { getGuestProfile, getProfileDaysLeft, isInAppBrowser, ensureAuthSession, syncProfileAuthId } from '../services/guestProfile';
import {
  joinRoomByCode,
  updateRoomSettings,
  saveWishlist as saveWishlistRpc,
  getMyWishlist,
  updateMyProfileInRoom,
  startGame as startGameRpc,
  pickGift as pickGiftRpc,
  pickForPlayer as pickForPlayerRpc,
  removePlayer as removePlayerRpc,
  revealRoom,
  getRoomResults,
  resetGame as resetGameRpc,
  leaveRoom as leaveRoomRpc,
} from '../services/roomService';
import { createRoomSync } from '../services/roomSync';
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

// Safety net for realtime events that never arrive while the tab is open
const ROOM_REFRESH_MS = 60000;

const loadRoom = async (roomId) => {
  const [room, people] = await Promise.all([
    supabase.from('rooms').select('*').eq('id', roomId).maybeSingle(),
    supabase.from('participants').select('*').eq('room_id', roomId).order('joined_at', { ascending: true }),
  ]);
  // 22P02: the saved room id isn't a valid id, so retrying can't help
  if (room.error) return room.error.code === '22P02' ? { gone: true } : { error: room.error };
  if (!room.data) return { gone: true };
  if (people.error) return { error: people.error };
  return { room: room.data, participants: people.data };
};

// Keep the old object when nothing changed, so a refresh doesn't re-render the room
const keepIfSame = (next) => (prev) => (JSON.stringify(prev) === JSON.stringify(next) ? prev : next);

const REDUCE_MOTION_KEY = 'name_draw_reduce_motion';

function getInitialReduceMotion() {
  try {
    const saved = localStorage.getItem(REDUCE_MOTION_KEY);
    if (saved !== null) return saved === 'true';
    return typeof window !== 'undefined'
      && typeof window.matchMedia === 'function'
      && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
}

function GuestApp() {
  const [guestProfile, setGuestProfile] = useState(null);
  const [authUserId, setAuthUserId] = useState(null);
  const [profileChecked, setProfileChecked] = useState(false);
  const [editingProfile, setEditingProfile] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [previewOccasion, setPreviewOccasion] = useState(DEFAULT_OCCASION);
  const [reduceMotion, setReduceMotion] = useState(getInitialReduceMotion);
  const [showInAppBanner, setShowInAppBanner] = useState(() => isInAppBrowser());
  const [inviteCode, setInviteCode] = useState(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const code = params.get('room');
      if (code) {
        window.history.replaceState({}, '', window.location.pathname);
        return code.trim().toUpperCase().slice(0, 6);
      }
    } catch {}
    return null;
  });

  const [roomId, setRoomId] = useState(() => {
    try {
      return localStorage.getItem('name_draw_room_id') || null;
    } catch {
      return null;
    }
  });
  const [cachedOccasion, setCachedOccasion] = useState(() => {
    try {
      return localStorage.getItem('name_draw_room_occasion') || null;
    } catch {
      return null;
    }
  });
  const [roomData, setRoomData]       = useState(null);
  const [participants, setParticipants] = useState([]);
  const [mySavedWishlist, setMySavedWishlist] = useState('');
  const [roomResults, setRoomResults] = useState(null);
  const [connectionLost, setConnectionLost] = useState(false);

  const menuRef = useRef(null);
  const menuButtonRef = useRef(null);
  const participantsRef = useRef([]);
  participantsRef.current = participants;
  const roomSyncRef = useRef(null);
  const refreshRoom = () => roomSyncRef.current?.sync();

  // --- PERSIST ACTIVE ROOM ACROSS NAVIGATION / REFRESH / TAB CLOSE ---
  useEffect(() => {
    try {
      if (roomId) {
        localStorage.setItem('name_draw_room_id', roomId);
      } else {
        localStorage.removeItem('name_draw_room_id');
        localStorage.removeItem('name_draw_room_occasion');
        setCachedOccasion(null);
      }
    } catch {}
  }, [roomId]);

  // --- AUTO-JOIN ROOM FROM SHAREABLE LINK (?room=CODE) ---
  useEffect(() => {
    if (!inviteCode || !guestProfile || !authUserId || editingProfile) return;

    const code = inviteCode;
    setInviteCode(null);
    const avatarUrl = AVATARS.find(a => a.id === guestProfile.avatarId)?.url || '';

    joinRoomByCode(code, guestProfile, avatarUrl).then(({ room, errorTitle, errorMessage }) => {
      if (errorTitle) {
        showError(errorTitle, errorMessage);
        return;
      }
      if (room) {
        setRoomId(room.id);
      }
    });
  }, [inviteCode, guestProfile, authUserId, editingProfile]);

  // --- INITIALIZE ANONYMOUS AUTH SESSION & PROFILE ON LOAD ---
  useEffect(() => {
    let active = true;
    let retryTimer = null;
    let failures = 0;
    const connect = async () => {
      const { userId, error } = await ensureAuthSession();
      if (!active) return;

      if (error || !userId) {
        failures += 1;
        if (failures === 1) {
          showToast("Can't connect right now. Retrying...", 'error');
          setGuestProfile(getGuestProfile());
          setProfileChecked(true);
        }
        retryTimer = setTimeout(connect, Math.min(3000 * failures, 30000));
        return;
      }

      setAuthUserId(userId);
      const profile = syncProfileAuthId(userId) || getGuestProfile();
      setGuestProfile(profile);
      setProfileChecked(true);
    };
    connect();
    return () => {
      active = false;
      clearTimeout(retryTimer);
    };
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

  // --- CLOSE PROFILE MENU ON ESCAPE ---
  useEffect(() => {
    if (!menuOpen) return undefined;
    const handleEscape = (e) => {
      if (e.key !== 'Escape') return;
      setMenuOpen(false);
      menuButtonRef.current?.focus();
    };
    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [menuOpen]);

  // --- ROOM LISTENER ---
  useEffect(() => {
    if (!roomId || !guestProfile || !authUserId) return;

    const roomSync = createRoomSync({
      load: () => loadRoom(roomId),
      onData: ({ room, participants: people }) => {
        setConnectionLost(false);
        setRoomData(keepIfSame(room));
        setParticipants(keepIfSame(people));
      },
      onGone: () => {
        clearLocalRoom();
        showToast('This room is no longer available', 'info');
      },
      onError: () => setConnectionLost(true),
    });
    roomSyncRef.current = roomSync;
    roomSync.sync();

    const handleWake = () => { if (!document.hidden) roomSync.sync(); };
    document.addEventListener('visibilitychange', handleWake);
    window.addEventListener('online', handleWake);
    window.addEventListener('offline', handleWake);
    const refreshTimer = setInterval(handleWake, ROOM_REFRESH_MS);

    const applyParticipantEvent = (payload) => {
      roomSync.noteChange();
      if (payload.eventType === 'INSERT') {
        const row = payload.new;
        if (!row) return;
        const alreadyInList = participantsRef.current.some((p) => p.id === row.id);
        if (!alreadyInList && row.guest_id !== guestProfile.id) {
          showToast(`${row.name} joined the room`, 'info');
        }
        setParticipants((prev) => {
          if (prev.some((p) => p.id === row.id)) return prev;
          return [...prev, row].sort((a, b) =>
            String(a.joined_at || '').localeCompare(String(b.joined_at || ''))
          );
        });
        return;
      }

      if (payload.eventType === 'UPDATE') {
        const row = payload.new;
        if (!row) return;
        const before = participantsRef.current.find((p) => p.id === row.id);
        if (before && row.guest_id !== guestProfile.id && Boolean(before.left_at) !== Boolean(row.left_at)) {
          showToast(`${row.name} ${row.left_at ? 'left the game' : 'is back'}`, 'info');
        }
        setParticipants((prev) => {
          const exists = prev.some((p) => p.id === row.id);
          return exists
            ? prev.map((p) => (p.id === row.id ? row : p))
            : [...prev, row].sort((a, b) =>
                String(a.joined_at || '').localeCompare(String(b.joined_at || ''))
              );
        });
        return;
      }

      if (payload.eventType === 'DELETE') {
        const oldId = payload.old?.id;
        if (!oldId) return;
        const leaving = participantsRef.current.find((p) => p.id === oldId);
        if (leaving && leaving.guest_id !== guestProfile.id) {
          showToast(`${leaving.name} left the room`, 'info');
        }
        setParticipants((prev) => prev.filter((p) => p.id !== oldId));
      }
    };

    const channel = supabase
      .channel(`room_${roomId}`)
      .on('postgres_changes', {
        event: '*', schema: 'public', table: 'participants',
        filter: `room_id=eq.${roomId}`,
      }, applyParticipantEvent)
      .on('postgres_changes', {
        event: '*', schema: 'public', table: 'rooms',
        filter: `id=eq.${roomId}`,
      }, (payload) => {
        roomSync.noteChange();
        if (payload.eventType === 'DELETE') {
          if (payload.old?.id !== roomId) return;
          clearLocalRoom();
          showToast('Room was closed by the host', 'info');
          return;
        }
        if (payload.new) {
          setRoomData((prev) => {
            if (prev && prev.host_id !== guestProfile.id && payload.new.host_id === guestProfile.id) {
              showToast('You are now the room host', 'info');
            }
            return payload.new;
          });
        }
      })
      .subscribe((status) => {
        // Fires again after every reconnect, when events may have been missed
        if (status === 'SUBSCRIBED') roomSync.sync();
      });

    return () => {
      roomSync.stop();
      roomSyncRef.current = null;
      setConnectionLost(false);
      clearInterval(refreshTimer);
      document.removeEventListener('visibilitychange', handleWake);
      window.removeEventListener('online', handleWake);
      window.removeEventListener('offline', handleWake);
      supabase.removeChannel(channel);
    };
    // eslint-disable-next-line
  }, [roomId, guestProfile, authUserId]);

  const myParticipant = participants.find(user => user.guest_id === guestProfile?.id) || null;

  const clearLocalRoom = () => {
    setRoomId(null);
    setRoomData(null);
    setParticipants([]);
    setMySavedWishlist('');
    setRoomResults(null);
  };

  const handleLeaveRoom = async () => {
    if (!roomId) return;

    if (isHost) {
      const everyoneElse = participants.filter((p) => p.guest_id !== guestProfile?.id);
      const others = everyoneElse.filter((p) => !p.left_at);
      if (others.length > 0) {
        const nextHost = others[0];
        const ok = await showConfirm(
          'Leave room?',
          `Host controls will pass to ${nextHost.name}.`,
          'Leave'
        );
        if (!ok) return;
      } else if (roomData?.is_started && everyoneElse.length > 0) {
        const ok = await showConfirm(
          'Leave active game?',
          'Everyone else has left. The room stays open, so anyone can come back with the room code.',
          'Leave'
        );
        if (!ok) return;
      } else {
        const ok = await showConfirm(
          'Leave room?',
          'No other players are here, so this room will be closed.',
          'Leave & close'
        );
        if (!ok) return;
      }
      const { error } = await leaveRoomRpc(roomId);
      if (error) {
        return showToast('Could not leave room. Try again.', 'error');
      }
      clearLocalRoom();
      return;
    }

    if (roomData?.is_started) {
      const ok = await showConfirm(
        'Leave active game?',
        "Your spot will stay in this round so the remaining picks still match up. If you haven't picked, the host can pick for you.",
        'Leave'
      );
      if (!ok) return;
    }

    const { error } = await leaveRoomRpc(roomId);
    if (error) {
      return showToast('Could not leave room. Try again.', 'error');
    }
    clearLocalRoom();
  };

  const handleToggleReduceMotion = () => {
    setReduceMotion((prev) => {
      const next = !prev;
      try { localStorage.setItem(REDUCE_MOTION_KEY, String(next)); } catch {}
      return next;
    });
  };

  const handleProfileComplete = async (profile) => {
    setGuestProfile(profile);
    setEditingProfile(false);

    // Keep active room participant row in sync if already joined
    if (myParticipant && roomId) {
      const avatarUrl = AVATARS.find(a => a.id === profile.avatarId)?.url || '';
      const { error } = await updateMyProfileInRoom(roomId, profile.name, avatarUrl);
      if (error) {
        return showToast('Could not update profile in room.', 'error');
      }
      showToast('Profile updated', 'success');
    }
  };

  // --- GAME ACTIONS (all enforced server-side via Postgres RPCs) ---
  const actions = {
    startGame: async () => {
      const gone = participants.filter((p) => p.left_at);
      if (gone.length > 0) {
        const ok = await showConfirm(
          'Start with players who left?',
          `${gone.map((p) => p.name).join(', ')} left earlier but ${gone.length === 1 ? 'is' : 'are'} still on the player list. Remove them first if they aren't taking part.`,
          'Start anyway'
        );
        if (!ok) return;
      }
      const { error } = await startGameRpc(roomId);
      if (error) {
        return showToast(error.message || 'Could not start game.', 'error');
      }
      refreshRoom();
      showToast('Game started', 'success');
    },
    updatePickMode: async (val) => {
      const { error } = await updateRoomSettings(roomId, { pickMode: val });
      if (error) {
        return showToast('Could not update picking mode. Try again.', 'error');
      }
      refreshRoom();
    },
    updatePriceRule: async (val) => {
      const { error } = await updateRoomSettings(roomId, { priceRule: val });
      if (error) {
        showToast('Could not update budget. Try again.', 'error');
        return false;
      }
      refreshRoom();
      return true;
    },
    toggleHostMaster: async (val) => {
      const { error } = await updateRoomSettings(roomId, { hostCanViewMaster: val });
      if (error) {
        return showToast('Could not update this setting. Try again.', 'error');
      }
      refreshRoom();
    },
    saveWishlist: async (val) => {
      const { error } = await saveWishlistRpc(roomId, val);
      if (error) {
        showToast('Could not save wishlist. Try again.', 'error');
        return false;
      }
      setMySavedWishlist(val);
      return true;
    },
    pickNumber: async (num) => {
      if (!myParticipant) return;
      const { error, errorTitle } = await pickGiftRpc(roomId, num);
      refreshRoom();
      if (error) {
        return showToast(errorTitle || 'Could not save your pick. Try again.', 'warning');
      }
    },
    pickForPlayer: async (player) => {
      const ok = await showConfirm(
        `Pick for ${player.name}?`,
        `They'll get a random free gift number. ${player.name} stays in the draw, so someone will still be matched with them. Check they're still taking part.`,
        'Pick for them'
      );
      if (!ok) return;
      const { error } = await pickForPlayerRpc(roomId, player.id);
      refreshRoom();
      if (error) {
        return showToast('Could not pick for them. Try again.', 'error');
      }
    },
    removePlayer: async (player) => {
      const ok = await showConfirm(
        `Remove ${player.name}?`,
        'They can join again with the room code.',
        'Remove'
      );
      if (!ok) return;
      const { error } = await removePlayerRpc(roomId, player.id);
      refreshRoom();
      if (error) {
        return showToast('Could not remove this player. Try again.', 'error');
      }
    },
    revealAll: async () => {
      const missing = unpickedPlayers.length;
      const confirmed = missing > 0
        ? await showConfirm(
            'Reveal before everyone has picked?',
            `${missing} ${missing === 1 ? "player hasn't" : "players haven't"} picked yet. They will be locked out and won't get a match unless you reset the game.`,
            'Reveal anyway'
          )
        : await showConfirm(
            'Reveal results?',
            'This will show everyone who got who. There is no going back.'
          );
      if (confirmed) {
        const { error } = await revealRoom(roomId);
        if (error) {
          return showToast('Could not reveal results. Try again.', 'error');
        }
        refreshRoom();
      }
    },
    resetGame: async () => {
      const confirmed = await showConfirm(
        'Reset game?',
        'This clears all picked numbers and restarts the lobby.',
        'Reset'
      );
      if (confirmed) {
        const { error } = await resetGameRpc(roomId);
        if (error) {
          return showToast('Could not reset game. Try again.', 'error');
        }
        setRoomResults(null);
        refreshRoom();
        showToast('Game reset', 'info');
      }
    },
  };

  // --- DERIVED STATE ---
  const isHost          = roomData?.host_id === guestProfile?.id;
  const pickMode        = roomData?.pick_mode || 'turn';
  const isAnytime       = pickMode === 'anytime';
  const unpickedPlayers = participants.filter((p) => p.picked_number === null);
  const activePlayer    = unpickedPlayers[0] || null;
  const hasPicked       = Boolean(myParticipant && myParticipant.picked_number !== null);
  const isMyTurn        = activePlayer?.id === myParticipant?.id;
  const canPickNow      = Boolean(myParticipant && !hasPicked && (isAnytime || isMyTurn));
  const isGameOver      = participants.length > 0 && unpickedPlayers.length === 0;

  // Fetch caller's saved wishlist while in the lobby
  useEffect(() => {
    if (!roomId || !myParticipant || roomData?.is_started) return;
    let active = true;
    let retryTimer = null;
    const loadWishlist = async () => {
      const wl = await getMyWishlist(roomId);
      if (!active) return;
      if (wl === null) retryTimer = setTimeout(loadWishlist, 4000);
      else setMySavedWishlist(wl);
    };
    loadWishlist();
    return () => {
      active = false;
      clearTimeout(retryTimer);
    };
  }, [roomId, myParticipant?.id, roomData?.is_started]); // eslint-disable-line react-hooks/exhaustive-deps

  // Fetch revealed match / authorized master list from server-side RPC
  useEffect(() => {
    if (!roomId || (!isGameOver && !roomData?.reveal_phase)) {
      setRoomResults(null);
      return;
    }
    let active = true;
    let retryTimer = null;
    const loadResults = async () => {
      const res = await getRoomResults(roomId);
      if (!active) return;
      if (res) setRoomResults(res);
      else retryTimer = setTimeout(loadResults, 4000);
    };
    loadResults();
    return () => {
      active = false;
      clearTimeout(retryTimer);
    };
  }, [roomId, isGameOver, roomData?.reveal_phase, roomData?.host_id]);

  const currentAvatarUrl = guestProfile
    ? AVATARS.find(a => a.id === guestProfile.avatarId)?.url || ''
    : '';
  const daysLeft = guestProfile ? getProfileDaysLeft() : 0;

  // --- THEME ---
  // Inside a room the room's occasion decides the look for everyone; before
  // that, the host sees a live preview of whatever occasion they are picking.
  const activeOccasionId = roomId
    ? (roomData?.occasion || cachedOccasion || DEFAULT_OCCASION)
    : previewOccasion;

  useEffect(() => {
    if (roomData?.occasion) {
      setCachedOccasion(roomData.occasion);
      try {
        localStorage.setItem('name_draw_room_occasion', roomData.occasion);
      } catch {}
    }
  }, [roomData?.occasion]);
  const occasion = getOccasion(activeOccasionId);
  const occasionName = roomData?.occasion_name || '';

  useEffect(() => {
    applyTheme(activeOccasionId);
  }, [activeOccasionId]);

  useEffect(() => {
    document.documentElement.setAttribute('data-reduce-motion', reduceMotion ? 'true' : 'false');
  }, [reduceMotion]);

  // Pause decorative background animations when the tab is hidden or idle (saves mobile battery & PC GPU)
  useEffect(() => {
    if (reduceMotion) {
      document.documentElement.removeAttribute('data-page-paused');
      return undefined;
    }

    const IDLE_MS = 30000;
    let idleTimer = null;
    let isPaused = false;
    let lastWake = 0;

    const setPaused = (next) => {
      if (isPaused === next) return;
      isPaused = next;
      if (next) {
        document.documentElement.setAttribute('data-page-paused', 'true');
      } else {
        document.documentElement.removeAttribute('data-page-paused');
      }
    };

    const scheduleIdle = () => {
      if (idleTimer) clearTimeout(idleTimer);
      idleTimer = setTimeout(() => setPaused(true), IDLE_MS);
    };

    const handleActivity = () => {
      if (document.hidden) return;
      const now = Date.now();
      if (!isPaused && now - lastWake < 2000) return;
      lastWake = now;
      setPaused(false);
      scheduleIdle();
    };

    const handleVisibility = () => {
      if (document.hidden) {
        if (idleTimer) clearTimeout(idleTimer);
        setPaused(true);
      } else {
        lastWake = Date.now();
        setPaused(false);
        scheduleIdle();
      }
    };

    if (document.hidden) {
      setPaused(true);
    } else {
      scheduleIdle();
    }

    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('pointerdown', handleActivity, { passive: true });
    window.addEventListener('pointermove', handleActivity, { passive: true });
    window.addEventListener('keydown', handleActivity, { passive: true });
    window.addEventListener('scroll', handleActivity, { passive: true });

    return () => {
      if (idleTimer) clearTimeout(idleTimer);
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('pointerdown', handleActivity);
      window.removeEventListener('pointermove', handleActivity);
      window.removeEventListener('keydown', handleActivity);
      window.removeEventListener('scroll', handleActivity);
      document.documentElement.removeAttribute('data-page-paused');
    };
  }, [reduceMotion]);

  // --- RENDER ---
  if (!profileChecked) return null;

  const heroPicture = <ThemeHero occasion={occasion.id} />;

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

          {!guestProfile && (
            <button
              type="button"
              className="logout"
              onClick={handleToggleReduceMotion}
              title={reduceMotion ? 'Turn on background animations' : 'Turn off animations (saves battery)'}
              style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
            >
              <Sparkles size={15} strokeWidth={1.75} />
              <span>{reduceMotion ? 'Motion: Off' : 'Motion: On'}</span>
            </button>
          )}

          {guestProfile && !editingProfile && (
            <div ref={menuRef} style={{ position: 'relative' }}>
              <button
                ref={menuButtonRef}
                className="logout guest-profile-button"
                onClick={() => setMenuOpen(!menuOpen)}
                aria-expanded={menuOpen}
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
                <div className="profile-menu">
                  <div className="profile-menu-meta">
                    Saved for {daysLeft} {daysLeft === 1 ? 'day' : 'days'}
                  </div>

                  <button
                    type="button"
                    className="profile-menu-item"
                    onClick={() => { setMenuOpen(false); setEditingProfile(true); }}
                  >
                    <Pencil size={16} strokeWidth={1.5} style={{ color: 'var(--ink-2)' }} />
                    <span>Edit profile</span>
                  </button>

                  <button
                    type="button"
                    className="profile-menu-item"
                    onClick={handleToggleReduceMotion}
                  >
                    <Sparkles size={16} strokeWidth={1.5} style={{ color: 'var(--ink-2)' }} />
                    <span>Animations: {reduceMotion ? 'Off' : 'On'}</span>
                  </button>

                  <div style={{ height: '1px', background: 'var(--frost-200)', margin: '4px 0' }} />

                  <Link
                    to="/privacy"
                    className="profile-menu-item"
                    onClick={() => setMenuOpen(false)}
                    style={{ textDecoration: 'none' }}
                  >
                    <ShieldCheck size={16} strokeWidth={1.5} style={{ color: 'var(--ink-2)' }} />
                    <span>Privacy Policy</span>
                  </Link>

                  <Link
                    to="/terms"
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

      {showInAppBanner && (
        <div className="inapp-banner" role="note">
          <div className="inapp-banner-content">
            <ExternalLink size={15} strokeWidth={1.75} style={{ flexShrink: 0 }} />
            <span>Tip: Stick to this app or tap <strong>⋯ → Open in browser</strong> so you don&apos;t lose your spot.</span>
          </div>
          <button
            type="button"
            className="inapp-banner-close"
            onClick={() => setShowInAppBanner(false)}
            aria-label="Dismiss notice"
          >
            <X size={16} strokeWidth={1.75} />
          </button>
        </div>
      )}

      {connectionLost && (
        <div className="connection-pill" role="status">Connection lost. Reconnecting...</div>
      )}

      <div className={`main-content${roomData?.reveal_phase ? ' results-layout' : ''}`}>
        {/* 1. No profile → show setup */}
        {!guestProfile || editingProfile ? (
          <>
            <div className="text-section">
              <ProfileSetup
                existingProfile={editingProfile ? guestProfile : null}
                authUserId={authUserId}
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
          <div className="text-section">
            <div className="auth-card room-skeleton" aria-busy="true" aria-label="Loading room">
              <div className="skeleton-bar skeleton-title" />
              <div className="skeleton-grid">
                <div className="skeleton-box" />
                <div className="skeleton-box" />
              </div>
              <div className="skeleton-bar skeleton-row" />
              <div className="skeleton-bar skeleton-btn" />
            </div>
          </div>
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
                  pickMode={pickMode}
                  savedWishlist={mySavedWishlist}
                  actions={actions}
                  priceRule={roomData.price_rule}
                />
              ) : (
                <GameArea
                  players={participants}
                  myPlayer={myParticipant}
                  isHost={isHost}
                  hostCanViewMaster={!!roomData.host_can_view_master}
                  pickMode={pickMode}
                  isGameOver={isGameOver}
                  isRevealed={roomData.reveal_phase}
                  activePlayer={activePlayer}
                  isMyTurn={isMyTurn}
                  canPickNow={canPickNow}
                  hasPicked={hasPicked}
                  unpickedPlayers={unpickedPlayers}
                  roomResults={roomResults}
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

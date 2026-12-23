import { supabase } from './supabaseClient';

const mapRpcError = (error, fallbackTitle = 'Something went wrong') => {
  const msg = String(error?.message || '');
  if (msg.includes('RATE_LIMITED')) {
    return {
      errorTitle: 'Too many requests',
      errorMessage: 'Please wait a few minutes and try again.',
    };
  }
  if (msg.includes('ROOM_NOT_FOUND')) {
    return {
      errorTitle: 'Room not found',
      errorMessage: 'Check the code and try again.',
    };
  }
  if (msg.includes('GAME_ALREADY_STARTED')) {
    return {
      errorTitle: 'Game already started',
      errorMessage: 'Ask the host to reset the lobby if you still need to join.',
    };
  }
  if (msg.includes('ROOM_FULL')) {
    return {
      errorTitle: 'Room is full',
      errorMessage: 'This room has reached the maximum of 100 participants.',
    };
  }
  if (msg.includes('NOT_YOUR_TURN')) {
    return { errorTitle: 'Wait your turn', errorMessage: 'Wait your turn' };
  }
  if (msg.includes('NUMBER_TAKEN')) {
    return { errorTitle: 'That number was just taken', errorMessage: 'That number was just taken' };
  }
  if (msg.includes('OWN_GIFT')) {
    return { errorTitle: "You can't pick your own gift", errorMessage: "You can't pick your own gift" };
  }
  if (msg.includes('ALREADY_PICKED')) {
    return { errorTitle: 'You already picked a gift', errorMessage: 'You already picked a gift' };
  }
  return {
    errorTitle: fallbackTitle,
    errorMessage: msg || 'Please try again.',
  };
};

/**
 * Fisher-Yates shuffle helper (kept for compatibility / tests).
 */
export const shuffleGiftOrder = (participantIds) => {
  const arr = [...participantIds];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
};

export const createRoom = async ({ occasion, occasionName, pickMode, joinAsPlayer, name, avatarUrl }) => {
  const { data, error } = await supabase.rpc('create_room', {
    p_occasion: occasion,
    p_occasion_name: occasionName,
    p_pick_mode: pickMode,
    p_join_as_player: joinAsPlayer,
    p_name: name || '',
    p_avatar_url: avatarUrl || '',
  });
  if (error) return mapRpcError(error, 'Error creating room');
  return { room: data };
};

export const joinRoomByCode = async (rawCode, guestProfile, avatarUrl) => {
  const code = String(rawCode || '').trim().toUpperCase();
  if (!code) {
    return { errorTitle: 'Room not found', errorMessage: 'Check the code and try again.' };
  }

  const { data, error } = await supabase.rpc('join_room_by_code', {
    p_code: code,
    p_name: guestProfile?.name || '',
    p_avatar_url: avatarUrl || '',
  });

  if (error) return mapRpcError(error, 'Join failed');
  // A wrong code comes back as an empty room, so the server can count the attempt
  if (!data?.id) return mapRpcError({ message: 'ROOM_NOT_FOUND' });
  return { room: data };
};

export const updateRoomSettings = async (roomId, { priceRule = null, pickMode = null, hostCanViewMaster = null }) => {
  const { error } = await supabase.rpc('update_room_settings', {
    p_room_id: roomId,
    p_price_rule: priceRule,
    p_pick_mode: pickMode,
    p_host_can_view_master: hostCanViewMaster,
  });
  return { error };
};

export const saveWishlist = async (roomId, wishlist) => {
  const { error } = await supabase.rpc('save_wishlist', {
    p_room_id: roomId,
    p_wishlist: wishlist,
  });
  return { error };
};

// Resolves to null if it couldn't be loaded, so that isn't mistaken for an empty wishlist
export const getMyWishlist = async (roomId) => {
  const { data, error } = await supabase.rpc('get_my_wishlist', {
    p_room_id: roomId,
  });
  if (error) return null;
  return data || '';
};

export const updateMyProfileInRoom = async (roomId, name, avatarUrl) => {
  const { error } = await supabase.rpc('update_my_profile_in_room', {
    p_room_id: roomId,
    p_name: name,
    p_avatar_url: avatarUrl || '',
  });
  return { error };
};

export const startGame = async (roomId) => {
  const { error } = await supabase.rpc('start_game', { p_room_id: roomId });
  return { error };
};

export const pickGift = async (roomId, number) => {
  const { error } = await supabase.rpc('pick_gift', {
    p_room_id: roomId,
    p_number: number,
  });
  if (error) return { error, ...mapRpcError(error, 'Could not save your pick. Try again.') };
  return { error: null };
};

export const pickForPlayer = async (roomId, participantId) => {
  const { error } = await supabase.rpc('pick_for_player', {
    p_room_id: roomId,
    p_participant_id: participantId,
  });
  return { error };
};

export const removePlayer = async (roomId, participantId) => {
  const { error } = await supabase.rpc('remove_player', {
    p_room_id: roomId,
    p_participant_id: participantId,
  });
  return { error };
};

export const revealRoom = async (roomId) => {
  const { error } = await supabase.rpc('reveal_room', { p_room_id: roomId });
  return { error };
};

export const getRoomResults = async (roomId) => {
  const { data, error } = await supabase.rpc('get_room_results', { p_room_id: roomId });
  if (error) return null;
  return data || null;
};

export const resetGame = async (roomId) => {
  const { error } = await supabase.rpc('reset_game', { p_room_id: roomId });
  return { error };
};

export const leaveRoom = async (roomId) => {
  const { error } = await supabase.rpc('leave_room', { p_room_id: roomId });
  return { error };
};

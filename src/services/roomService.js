import { supabase } from './supabaseClient';

/**
 * Fisher-Yates shuffle returning a new array copy of participant IDs.
 */
export const shuffleGiftOrder = (participantIds) => {
  const arr = [...participantIds];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
};

/**
 * Looks up a room by its 6-character code and joins the guest as a participant
 * (unless they are already in the room or are the room's host).
 */
export const joinRoomByCode = async (rawCode, guestProfile, avatarUrl) => {
  const code = String(rawCode || '').trim().toUpperCase();
  if (!code) {
    return { errorTitle: 'Room not found', errorMessage: 'Check the code and try again.' };
  }

  const { data: room, error: findError } = await supabase
    .from('rooms')
    .select('*')
    .eq('code', code)
    .single();

  if (findError || !room) {
    return { errorTitle: 'Room not found', errorMessage: 'Check the code and try again.' };
  }

  const { data: existing } = await supabase
    .from('participants')
    .select('*')
    .eq('room_id', room.id)
    .eq('guest_id', guestProfile.id)
    .maybeSingle();

  if (!existing && room.host_id !== guestProfile.id) {
    if (room.is_started) {
      return {
        errorTitle: 'Game already started',
        errorMessage: 'Ask the host to reset the lobby if you still need to join.',
      };
    }

    const { error: joinError } = await supabase
      .from('participants')
      .insert([{
        room_id: room.id,
        guest_id: guestProfile.id,
        name: guestProfile.name,
        avatar_url: avatarUrl,
      }]);

    if (joinError && joinError.code !== '23505') {
      return { errorTitle: 'Join failed', errorMessage: joinError.message };
    }
  }

  return { room };
};

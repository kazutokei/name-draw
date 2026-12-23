import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { saveGuestProfile, updateGuestProfile } from '../services/guestProfile';
import { AVATARS } from '../assets/avatars';

// Only autofocus with a fine pointer (desktop). On phones it scrolls the
// avatar picker out of view and pops the keyboard immediately.
const canAutofocus = typeof window !== 'undefined'
  && typeof window.matchMedia === 'function'
  && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

function ProfileSetup({ existingProfile, authUserId = null, onComplete, onCancel }) {
  const [name, setName]         = useState(existingProfile?.name || '');
  const [avatarId, setAvatarId] = useState(existingProfile?.avatarId || 1);
  const [error, setError]       = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Enter your name to continue');
      return;
    }
    const profile = existingProfile
      ? updateGuestProfile(name, avatarId)
      : saveGuestProfile(name, avatarId, authUserId);
    onComplete(profile);
  };

  const selectedAvatar = AVATARS.find(a => a.id === avatarId);

  return (
    <div className="auth-container">
      <div className="auth-card" style={{ maxWidth: '520px' }}>

        {/* Header */}
        <h1 className="hero-title">
          {existingProfile ? 'Edit profile' : 'Welcome'}
        </h1>
        <p className="hero-subtitle">
          {existingProfile
            ? 'Update your name or character'
            : 'Choose a character and enter your name to join'}
        </p>

        <form onSubmit={handleSubmit}>

          {/* Selected Avatar Preview */}
          <div style={{ textAlign: 'center', marginBottom: '20px' }}>
            <img
              src={selectedAvatar.url}
              alt={selectedAvatar.name}
              style={{
                width: '96px',
                height: '96px',
                borderRadius: '50%',
                border: '3px solid var(--night-700)',
                objectFit: 'cover',
              }}
            />
            <p style={{ color: 'var(--ink-2)', fontSize: '0.85rem', marginTop: '8px', marginBottom: 0, fontWeight: 500 }}>
              {selectedAvatar.name}
            </p>
          </div>

          {/* Avatar Grid */}
          <div style={{ marginBottom: '24px' }}>
            <div id="avatar-label" style={{ fontWeight: 500, color: 'var(--ink-2)', fontSize: '0.85rem', display: 'block', marginBottom: '12px' }}>
              Select character
            </div>
            <div className="profile-avatar-grid" role="group" aria-labelledby="avatar-label" style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(6, 1fr)',
              gap: '8px',
            }}>
              {AVATARS.map(avatar => (
                <button
                  key={avatar.id}
                  type="button"
                  onClick={() => setAvatarId(avatar.id)}
                  aria-pressed={avatarId === avatar.id}
                  title={avatar.name}
                  style={{
                    padding: '4px',
                    borderRadius: '50%',
                    border: avatarId === avatar.id
                      ? '3px solid var(--night-700)'
                      : '3px solid transparent',
                    background: avatarId === avatar.id ? 'var(--frost-100)' : 'transparent',
                    cursor: 'pointer',
                    transition: 'border-color 0.15s, background-color 0.15s',
                  }}
                >
                  <img
                    src={avatar.url}
                    alt={avatar.name}
                    style={{
                      width: '100%',
                      aspectRatio: '1',
                      borderRadius: '50%',
                      objectFit: 'cover',
                      display: 'block',
                    }}
                  />
                </button>
              ))}
            </div>
          </div>

          {/* Name Input */}
          <div className="input-group">
            <label htmlFor="guest-name">Your name</label>
            <input
              id="guest-name"
              type="text"
              placeholder="Enter your name"
              value={name}
              onChange={e => { setName(e.target.value); setError(''); }}
              maxLength={30}
              autoFocus={canAutofocus}
            />
            {error && (
              <p role="alert" style={{ color: 'var(--red)', fontSize: '0.85rem', marginTop: '6px', marginBottom: 0 }}>
                {error}
              </p>
            )}
          </div>

          <div style={{ display: 'flex', gap: '8px', marginTop: '8px' }}>
            {existingProfile && onCancel && (
              <button
                type="button"
                className="btn-secondary"
                onClick={onCancel}
                style={{ flex: 1 }}
              >
                Cancel
              </button>
            )}
            <button className="btn-primary" type="submit" style={{ flex: 2 }}>
              {existingProfile ? 'Save changes' : 'Continue'}
            </button>
          </div>

          <p style={{
            margin: '14px 0 0 0',
            textAlign: 'center',
            fontSize: '0.78rem',
            color: 'var(--ink-3)',
            lineHeight: 1.5,
          }}>
            By continuing, you agree to our{' '}
            <Link to="/terms" style={{ color: 'var(--night-700)', fontWeight: 500 }}>
              Terms of Use
            </Link>{' '}
            and{' '}
            <Link to="/privacy" style={{ color: 'var(--night-700)', fontWeight: 500 }}>
              Privacy Policy
            </Link>.
          </p>

        </form>
      </div>
    </div>
  );
}

export { AVATARS };
export default ProfileSetup;

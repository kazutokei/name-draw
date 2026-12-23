import React, { useState, useEffect, useRef } from 'react';
import { Copy, Check, Link2, Tag, Pencil, Users, Play, RotateCcw, Gift, Eye } from 'lucide-react';
import { APP_TEXT } from '../config';

function Lobby({ roomCode, occasionName = '', occasionLabel = '', players, myPlayer, isHost, hostCanViewMaster = false, pickMode = 'turn', savedWishlist = '', actions, priceRule }) {
  const [newPrice, setNewPrice] = useState('');
  const [editingBudget, setEditingBudget] = useState(false);
  const [myWishlist, setMyWishlist] = useState(savedWishlist || myPlayer?.wishlist || '');
  const [isSaved, setIsSaved] = useState(false);
  const [savingWishlist, setSavingWishlist] = useState(false);
  const [savingBudget, setSavingBudget] = useState(false);
  const lastSavedWishlist = useRef(savedWishlist);
  const [copied, setCopied] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [budgetError, setBudgetError] = useState('');

  useEffect(() => {
    // Don't overwrite something the player is still typing
    const previous = lastSavedWishlist.current || '';
    lastSavedWishlist.current = savedWishlist;
    setMyWishlist((draft) => (draft === previous ? savedWishlist || '' : draft));
  }, [savedWishlist]);

  const handleCopyCode = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(roomCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    }
  };

  const handleCopyLink = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(`${window.location.origin}/?room=${roomCode}`);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 1600);
    }
  };

  const handleSetPrice = async () => {
    if (!newPrice.trim()) return setBudgetError('Enter a budget amount');
    setBudgetError('');
    setSavingBudget(true);
    const ok = await actions.updatePriceRule(newPrice.trim());
    setSavingBudget(false);
    if (!ok) return; // keep what they typed so they can try again
    setNewPrice('');
    setEditingBudget(false);
  };

  const handleSaveWishlist = async () => {
    setSavingWishlist(true);
    const ok = await actions.saveWishlist(myWishlist);
    setSavingWishlist(false);
    if (!ok) return;
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 2000);
  };

  // Only claim "Saved" for the text currently in the box
  const showSaved = isSaved && myWishlist === savedWishlist;
  const removable = players.filter((p) => p.id !== myPlayer?.id);

  const showEyebrow = Boolean(
    occasionLabel
    && occasionLabel !== 'Other'
    && occasionLabel !== 'Gift Exchange'
    && !occasionName.toLowerCase().includes(occasionLabel.toLowerCase())
  );

  return (
    <div className="auth-card" style={{ textAlign: 'left' }}>

      {/* 0. WHAT WE'RE CELEBRATING */}
      {occasionName && (
        <div style={{ marginBottom: '20px' }}>
          {showEyebrow && (
            <div style={{ fontSize: '0.8rem', fontWeight: 500, color: 'var(--ink-3)', marginBottom: '2px' }}>
              {occasionLabel}
            </div>
          )}
          <h1 className="hero-title compact" style={{ margin: 0 }}>{occasionName}</h1>
        </div>
      )}

      {/* 1. TOP INVITE & BUDGET BAR */}
      <div className="lobby-top-grid" style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
        gap: '12px',
        marginBottom: '24px',
      }}>
        {/* Room Code Ticket */}
        <div className="lobby-room-code" style={{
          background: 'var(--ink)',
          color: 'white',
          padding: '16px',
          borderRadius: '14px',
          border: '1.5px solid var(--red)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '8px',
          minWidth: 0,
        }}>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: '0.75rem', color: 'var(--frost-300)', marginBottom: '4px' }}>
              Room code
            </div>
            <div style={{
              fontSize: '1.35rem',
              fontFamily: 'monospace',
              fontWeight: 600,
              letterSpacing: '2px',
              fontVariantNumeric: 'tabular-nums',
              lineHeight: 1.1,
            }}>
              {roomCode}
            </div>
          </div>

          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}>
            <span style={{ position: 'relative', display: 'inline-flex', flexShrink: 0 }}>
            {copied && <span className="copy-bubble" role="status">Copied</span>}
            <button
              type="button"
              className="lobby-icon-btn"
              onClick={handleCopyCode}
              title={copied ? 'Copied' : 'Copy room code'}
              aria-label={copied ? 'Copied' : 'Copy room code'}
              style={{
                background: copied ? 'var(--night-700)' : 'rgba(255,255,255,0.12)',
                border: '1px solid rgba(255,255,255,0.18)',
                color: 'white',
                borderRadius: '8px',
                padding: '8px',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
                transition: 'background-color 0.15s',
              }}
            >
              {copied ? <Check size={16} strokeWidth={1.5} /> : <Copy size={16} strokeWidth={1.5} />}
            </button>
            </span>

            <span style={{ position: 'relative', display: 'inline-flex', flexShrink: 0 }}>
            {copiedLink && <span className="copy-bubble" role="status">Copied</span>}
            <button
              type="button"
              className="lobby-icon-btn"
              onClick={handleCopyLink}
              title={copiedLink ? 'Copied invite link' : 'Copy invite link'}
              aria-label={copiedLink ? 'Copied invite link' : 'Copy invite link'}
              style={{
                background: copiedLink ? 'var(--night-700)' : 'rgba(255,255,255,0.12)',
                border: '1px solid rgba(255,255,255,0.18)',
                color: 'white',
                borderRadius: '8px',
                padding: '8px',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
                transition: 'background-color 0.15s',
              }}
            >
              {copiedLink ? <Check size={16} strokeWidth={1.5} /> : <Link2 size={16} strokeWidth={1.5} />}
            </button>
            </span>
          </div>
        </div>

        {/* Gift Budget Tile */}
        <div style={{
          background: 'var(--frost-100)',
          padding: '16px',
          borderRadius: '14px',
          border: '1px solid var(--frost-200)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '12px',
          minWidth: 0,
        }}>
          <div style={{ minWidth: 0 }}>
            <div style={{
              fontSize: '0.75rem',
              color: 'var(--ink-2)',
              marginBottom: '4px',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
            }}>
              <Tag size={13} strokeWidth={1.5} />
              <span>{APP_TEXT.priceLabel}</span>
            </div>
            <div className="lobby-budget-value" style={{ fontSize: '1.15rem', fontWeight: 600, color: 'var(--night-700)' }}>
              {priceRule || 'Open budget'}
            </div>
          </div>

          {isHost && !editingBudget && (
            <button
              type="button"
              className="lobby-icon-btn"
              onClick={() => setEditingBudget(true)}
              title="Edit budget"
              aria-label="Edit budget"
              style={{
                background: 'white',
                border: '1px solid var(--frost-300)',
                color: 'var(--ink-2)',
                borderRadius: '8px',
                padding: '8px',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
              }}
            >
              <Pencil size={15} strokeWidth={1.5} />
            </button>
          )}
        </div>
      </div>

      {/* Inline Budget Editor (Host only, toggles open) */}
      {isHost && editingBudget && (
        <div style={{
          background: 'var(--frost-50)',
          padding: '16px',
          borderRadius: '12px',
          border: '1px solid var(--frost-200)',
          marginBottom: '24px',
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <label style={{ fontSize: '0.85rem', fontWeight: 500, color: 'var(--ink-2)' }}>
              Set gift budget
            </label>
            <button
              type="button"
              onClick={() => setEditingBudget(false)}
              style={{
                background: 'none',
                border: 'none',
                color: 'var(--ink-3)',
                fontSize: '0.8rem',
                cursor: 'pointer',
                fontFamily: 'inherit',
              }}
            >
              Cancel
            </button>
          </div>
          <div className="modern-input-group" style={{ marginTop: 0 }}>
            <input
              className="modern-input"
              placeholder="e.g. $25"
              value={newPrice}
              maxLength={60}
              onChange={(e) => { setNewPrice(e.target.value); setBudgetError(''); }}
              style={{ fontSize: '0.95rem', letterSpacing: 'normal', textTransform: 'none', textAlign: 'left', padding: '10px 14px' }}
              autoFocus
            />
            <button
              className="modern-btn"
              style={{ minWidth: '80px', padding: '10px 18px', fontSize: '0.9rem' }}
              onClick={handleSetPrice}
              disabled={savingBudget}
            >
              {savingBudget ? 'Saving...' : 'Save'}
            </button>
          </div>
          {budgetError && (
            <p role="alert" style={{ color: 'var(--red)', fontSize: '0.8rem', margin: '8px 0 0' }}>{budgetError}</p>
          )}
        </div>
      )}

      {/* 2. PARTICIPANTS STATUS BAR (full tree rendered on the right) */}
      <div className="lobby-participant-status" style={{
        background: 'var(--frost-50)',
        border: '1px solid var(--frost-200)',
        borderRadius: '12px',
        padding: '12px 16px',
        marginBottom: '20px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--ink)', fontWeight: 500, fontSize: '0.9rem' }}>
          <Users size={16} strokeWidth={1.5} style={{ color: 'var(--night-700)' }} />
          <span>Participants</span>
        </div>
        <span className="lobby-player-count" style={{
          fontSize: '0.8rem',
          color: 'var(--night-700)',
          background: 'var(--frost-100)',
          padding: '4px 10px',
          borderRadius: '999px',
          fontWeight: 600,
          fontVariantNumeric: 'tabular-nums',
        }}>
          {players.length === 0 ? 'No players yet' : `${players.length} ${players.length === 1 ? 'player' : 'players'}`}
        </span>
      </div>

      {hostCanViewMaster && (
        <div style={{
          display: 'flex',
          alignItems: 'flex-start',
          gap: '10px',
          background: 'var(--frost-100)',
          border: '1px solid var(--frost-300)',
          borderRadius: '12px',
          padding: '10px 14px',
          marginBottom: '20px',
          color: 'var(--night-700)',
          fontSize: '0.84rem',
          lineHeight: 1.45,
        }}>
          <Eye size={16} strokeWidth={1.75} style={{ flexShrink: 0, marginTop: '2px' }} />
          <span>
            <strong>Heads up:</strong> The host turned on master list access and will be able to see who got whose gift once all picks are in.
          </span>
        </div>
      )}

      {isHost && !myPlayer && (
        <div className="lobby-hosting-note">
          <strong>You're hosting as an organizer</strong>
          <span>Share the room code above so players can join. You don't need to play.</span>
        </div>
      )}

      {/* 3. SECRET WISHLIST (if playing) */}
      {myPlayer && (
        <div style={{
          background: 'var(--frost-50)',
          border: '1px solid var(--frost-200)',
          borderRadius: '14px',
          padding: '16px',
          marginBottom: isHost ? '20px' : '0',
        }}>
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '8px',
          }}>
            <label style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              fontSize: '0.85rem',
              fontWeight: 500,
              color: 'var(--ink)',
            }}>
              <Gift size={15} strokeWidth={1.5} style={{ color: 'var(--red)' }} />
              <span>Your secret wishlist</span>
            </label>
            <span style={{ fontSize: '0.75rem', color: 'var(--ink-3)' }}>
              Hidden until reveal
            </span>
          </div>

          <div className="modern-input-group" style={{ marginTop: 0 }}>
            <input
              type="text"
              className="modern-input"
              placeholder={APP_TEXT.wishlistPlaceholder}
              aria-label="Your secret wishlist"
              value={myWishlist}
              maxLength={300}
              onChange={(e) => { setMyWishlist(e.target.value); setIsSaved(false); }}
              style={{
                fontSize: '0.95rem',
                fontFamily: 'inherit',
                fontWeight: 400,
                letterSpacing: 'normal',
                textTransform: 'none',
                textAlign: 'left',
                padding: '10px 14px',
              }}
            />
            <button
              type="button"
              className="modern-btn"
              onClick={handleSaveWishlist}
              disabled={savingWishlist}
              style={{
                background: showSaved ? 'var(--night-700)' : 'var(--ink)',
                minWidth: '84px',
                padding: '10px 16px',
                fontSize: '0.9rem',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
              }}
            >
              {showSaved && <Check size={15} strokeWidth={1.5} />}
              <span>{savingWishlist ? 'Saving...' : showSaved ? 'Saved' : 'Save'}</span>
            </button>
          </div>
        </div>
      )}

      {/* 4. HOST ACTIONS FOOTER */}
      {isHost ? (
        <div style={{
          paddingTop: '16px',
          borderTop: '1px solid var(--frost-200)',
        }}>
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '8px',
            marginBottom: '10px',
            flexWrap: 'wrap',
          }}>
            <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--ink)' }}>
              Host controls
            </span>
            <span style={{
              fontSize: '0.75rem',
              fontWeight: 500,
              color: 'var(--night-700)',
              background: 'var(--frost-100)',
              border: '1px solid var(--frost-300)',
              borderRadius: '999px',
              padding: '2px 10px',
            }}>
              Only you can start or reset
            </span>
          </div>

          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '8px',
            flexWrap: 'wrap',
            marginBottom: '12px',
            background: 'var(--frost-50)',
            border: '1px solid var(--frost-200)',
            borderRadius: '10px',
            padding: '8px 12px',
          }}>
            <span style={{ fontSize: '0.82rem', fontWeight: 500, color: 'var(--ink-2)' }}>
              Picking mode
            </span>
            <div className="occasion-chips" role="radiogroup" aria-label="Picking mode" style={{ gap: '6px' }}>
              <button
                type="button"
                role="radio"
                aria-checked={pickMode === 'anytime'}
                className={`occasion-chip${pickMode === 'anytime' ? ' selected' : ''}`}
                style={{ padding: '5px 12px', fontSize: '0.78rem' }}
                onClick={() => actions.updatePickMode('anytime')}
              >
                Pick anytime
              </button>
              <button
                type="button"
                role="radio"
                aria-checked={pickMode === 'turn'}
                className={`occasion-chip${pickMode === 'turn' ? ' selected' : ''}`}
                style={{ padding: '5px 12px', fontSize: '0.78rem' }}
                onClick={() => actions.updatePickMode('turn')}
              >
                Live turns
              </button>
            </div>
          </div>

          {myPlayer && (
            <label style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              marginBottom: '12px',
              cursor: 'pointer',
              fontSize: '0.85rem',
              color: 'var(--ink-2)',
              background: 'var(--frost-50)',
              border: '1px solid var(--frost-200)',
              borderRadius: '10px',
              padding: '10px 12px',
            }}>
              <input
                type="checkbox"
                checked={hostCanViewMaster}
                onChange={(e) => actions.toggleHostMaster(e.target.checked)}
                style={{ width: '16px', height: '16px', accentColor: 'var(--night-700)', flexShrink: 0 }}
              />
              <span>
                Allow me to view master list <span style={{ color: 'var(--ink-3)' }}>(shown to all players)</span>
              </span>
            </label>
          )}

          {removable.length > 0 && (
            <details className="host-players" style={{ marginBottom: '12px' }} open={removable.some((p) => p.left_at) || undefined}>
              <summary>Manage players</summary>
              <ul>
                {removable.map((p) => (
                  <li key={p.id}>
                    <span>{p.left_at ? `${p.name} (left)` : p.name}</span>
                    <button type="button" onClick={() => actions.removePlayer(p)} aria-label={`Remove ${p.name}`}>
                      Remove
                    </button>
                  </li>
                ))}
              </ul>
            </details>
          )}

          <div className="lobby-host-actions" style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
          }}>
          <button
            className="btn-primary"
            onClick={actions.startGame}
            disabled={players.length < 2}
            style={{
              flex: 1,
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
            }}
          >
            <Play size={16} strokeWidth={1.5} />
            <span>Start game</span>
          </button>

          <button
            type="button"
            className="btn-secondary"
            onClick={actions.resetGame}
            title="Reset room"
            style={{
              width: 'auto',
              flexShrink: 0,
              padding: '12px 18px',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
            }}
          >
            <RotateCcw size={16} strokeWidth={1.5} />
            <span>Reset</span>
          </button>
          </div>
        </div>
      ) : (
        <div style={{
          marginTop: '16px',
          textAlign: 'center',
          color: 'var(--night-700)',
          fontWeight: 500,
          fontSize: '0.875rem',
          background: 'var(--frost-100)',
          padding: '10px',
          borderRadius: '10px',
          border: '1px solid var(--frost-200)',
        }}>
          {pickMode === 'anytime'
            ? 'Pick anytime mode — waiting for host to start'
            : 'Live turn-by-turn — waiting for host to start'}
        </div>
      )}
      {isHost && players.length < 2 && (
        <p className="lobby-start-hint">At least 2 players are needed to start.</p>
      )}
    </div>
  );
}

export default Lobby;

import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ShieldCheck, FileText } from 'lucide-react';
import ThemeScene from '../components/ThemeScene';
import Logo from '../components/Logo';
import { DEFAULT_OCCASION, applyTheme } from '../themes';

function LegalPage({ initialTab = 'privacy' }) {
  const isTerms = initialTab === 'terms';

  useEffect(() => {
    applyTheme(DEFAULT_OCCASION);
  }, []);

  return (
    <div className="App">
      <ThemeScene theme="general" />

      <nav className="navbar">
        <Link to="/" style={{ textDecoration: 'none' }}>
          <Logo />
        </Link> 
        <div className="navbar-actions">
          <Link
            to="/"
            className="logout"
            style={{
              textDecoration: 'none',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
            }}
          >
            <ArrowLeft size={16} strokeWidth={1.75} />
            <span>{(() => { try { return sessionStorage.getItem('name_draw_room_id') ? 'Back to room' : 'Back to home'; } catch { return 'Back to home'; } })()}</span>
          </Link>
        </div>
      </nav>

      <div className="main-content" style={{ maxWidth: '720px' }}>
        <div className="auth-card" style={{ width: '100%', textAlign: 'left' }}>
          {/* Apple-style sliding segmented control */}
          <div style={{
            position: 'relative',
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            marginBottom: '24px',
            background: 'var(--frost-100)',
            padding: '6px',
            borderRadius: '999px',
            border: '1px solid var(--frost-200)',
          }}>
            <div
              aria-hidden="true"
              className="legal-segmented-thumb"
              style={{
                position: 'absolute',
                top: '6px',
                bottom: '6px',
                left: '6px',
                width: 'calc(50% - 6px)',
                borderRadius: '999px',
                background: 'var(--night-700)',
                boxShadow: '0 4px 12px rgba(31, 59, 120, 0.24)',
                transform: isTerms ? 'translateX(100%)' : 'translateX(0%)',
                transition: 'transform 0.36s cubic-bezier(0.32, 0.72, 0, 1)',
                pointerEvents: 'none',
              }}
            />

            <Link
              to="/privacy"
              style={{
                position: 'relative',
                zIndex: 1,
                textAlign: 'center',
                textDecoration: 'none',
                padding: '10px 16px',
                borderRadius: '999px',
                fontWeight: 600,
                fontSize: '0.9rem',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                color: !isTerms ? '#ffffff' : 'var(--ink-2)',
                transition: 'color 0.24s ease',
              }}
            >
              <ShieldCheck size={16} strokeWidth={1.75} />
              <span>Privacy Policy</span>
            </Link>

            <Link
              to="/terms"
              style={{
                position: 'relative',
                zIndex: 1,
                textAlign: 'center',
                textDecoration: 'none',
                padding: '10px 16px',
                borderRadius: '999px',
                fontWeight: 600,
                fontSize: '0.9rem',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                color: isTerms ? '#ffffff' : 'var(--ink-2)',
                transition: 'color 0.24s ease',
              }}
            >
              <FileText size={16} strokeWidth={1.75} />
              <span>Terms of Use</span>
            </Link>
          </div>

          <div key={initialTab} className="legal-content-enter">

          {!isTerms ? (
            <div>
              <h1 className="hero-title compact" style={{ marginBottom: '6px' }}>
                Privacy Policy
              </h1>
              <p style={{ color: 'var(--ink-3)', fontSize: '0.85rem', margin: '0 0 24px 0' }}>
                Simple, transparent details about the info you share here.
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', color: 'var(--ink-2)', fontSize: '0.95rem', lineHeight: 1.6 }}>
                <section style={{ background: 'var(--frost-50)', padding: '16px 18px', borderRadius: '14px', border: '1px solid var(--frost-200)' }}>
                  <h2 style={{ color: 'var(--ink)', fontSize: '1rem', margin: '0 0 6px 0' }}>
                    1. What we collect
                  </h2>
                  <p style={{ margin: 0 }}>
                    To run the name draw, we only ask for a <strong>display name</strong>, your chosen <strong>avatar</strong>, and an optional <strong>wishlist</strong>. Guests do not need to provide an email address, password, or phone number.
                  </p>
                </section>

                <section style={{ background: 'var(--frost-50)', padding: '16px 18px', borderRadius: '14px', border: '1px solid var(--frost-200)' }}>
                  <h2 style={{ color: 'var(--ink)', fontSize: '1rem', margin: '0 0 6px 0' }}>
                    2. How your info is used
                  </h2>
                  <p style={{ margin: 0 }}>
                    Your display name, avatar, wishlist, and picked gift number are shared only with participants in the room you join or host. Wishlists remain hidden from other players until the room host reveals the results.
                  </p>
                </section>

                <section style={{ background: 'var(--frost-50)', padding: '16px 18px', borderRadius: '14px', border: '1px solid var(--frost-200)' }}>
                  <h2 style={{ color: 'var(--ink)', fontSize: '1rem', margin: '0 0 6px 0' }}>
                    3. Local storage &amp; retention
                  </h2>
                  <p style={{ margin: 0 }}>
                    Your guest profile (display name, avatar selection, and a random anonymous ID) is stored in your browser&apos;s local storage for <strong>3 days</strong> so you don&apos;t have to re-enter it on refresh. You can clear it anytime using <strong>Switch guest</strong> in the top-right profile menu.
                  </p>
                </section>
              </div>
            </div>
          ) : (
            <div>
              <h1 className="hero-title compact" style={{ marginBottom: '6px' }}>
                Terms of Use
              </h1>
              <p style={{ color: 'var(--ink-3)', fontSize: '0.85rem', margin: '0 0 24px 0' }}>
                A few quick ground rules for hosting and joining parties.
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', color: 'var(--ink-2)', fontSize: '0.95rem', lineHeight: 1.6 }}>
                <section style={{ background: 'var(--frost-50)', padding: '16px 18px', borderRadius: '14px', border: '1px solid var(--frost-200)' }}>
                  <h2 style={{ color: 'var(--ink)', fontSize: '1rem', margin: '0 0 6px 0' }}>
                    1. Friendly participation
                  </h2>
                  <p style={{ margin: 0 }}>
                    Please use respectful display names and keep wishlists appropriate for your party group. Room codes should only be shared with people invited to your draw.
                  </p>
                </section>

                <section style={{ background: 'var(--frost-50)', padding: '16px 18px', borderRadius: '14px', border: '1px solid var(--frost-200)' }}>
                  <h2 style={{ color: 'var(--ink)', fontSize: '1rem', margin: '0 0 6px 0' }}>
                    2. Host controls
                  </h2>
                  <p style={{ margin: 0 }}>
                    The room host controls when the game starts, when results are revealed, and when a room is reset. Resetting a game clears all picked numbers and restarts the lobby.
                  </p>
                </section>

                <section style={{ background: 'var(--frost-50)', padding: '16px 18px', borderRadius: '14px', border: '1px solid var(--frost-200)' }}>
                  <h2 style={{ color: 'var(--ink)', fontSize: '1rem', margin: '0 0 6px 0' }}>
                    3. Casual use
                  </h2>
                  <p style={{ margin: 0 }}>
                    This app is provided as-is for casual gatherings and celebrations. We do not process payments, ship items, or guarantee uninterrupted availability.
                  </p>
                </section>
              </div>
            </div>
          )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default LegalPage;

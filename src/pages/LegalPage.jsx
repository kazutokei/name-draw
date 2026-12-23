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
            <span>{(() => { try { return localStorage.getItem('name_draw_room_id') ? 'Back to room' : 'Back to home'; } catch { return 'Back to home'; } })()}</span>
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
                    To run the name draw, we store your <strong>display name</strong>, <strong>avatar</strong>, optional <strong>wishlist</strong>, the rooms you join and the gift number you pick. We also create an anonymous guest ID so the app recognizes your browser. We don&apos;t ask for an email address, password or phone number.
                  </p>
                </section>

                <section style={{ background: 'var(--frost-50)', padding: '16px 18px', borderRadius: '14px', border: '1px solid var(--frost-200)' }}>
                  <h2 style={{ color: 'var(--ink)', fontSize: '1rem', margin: '0 0 6px 0' }}>
                    2. Who can see it
                  </h2>
                  <p style={{ margin: 0 }}>
                    People in your room can see your name, avatar, picked number, and whether you&apos;ve saved a wishlist or left the game. Your wishlist itself is only shown to the person who draws you, after the host reveals the results. An organizer who isn&apos;t playing, or a host who turns on the master list, can also see who was matched with whom once all picks are in.
                  </p>
                </section>

                <section style={{ background: 'var(--frost-50)', padding: '16px 18px', borderRadius: '14px', border: '1px solid var(--frost-200)' }}>
                  <h2 style={{ color: 'var(--ink)', fontSize: '1rem', margin: '0 0 6px 0' }}>
                    3. How long we keep it
                  </h2>
                  <p style={{ margin: 0 }}>
                    Rooms, including their players, picks and wishlists, are deleted automatically about <strong>60 days</strong> after the room is created. Leaving a room before the game starts removes you from it right away. If you leave during a game, your spot stays so the other matches still work.
                  </p>
                </section>

                <section style={{ background: 'var(--frost-50)', padding: '16px 18px', borderRadius: '14px', border: '1px solid var(--frost-200)' }}>
                  <h2 style={{ color: 'var(--ink)', fontSize: '1rem', margin: '0 0 6px 0' }}>
                    4. What stays in your browser
                  </h2>
                  <p style={{ margin: 0 }}>
                    Your guest profile is remembered in this browser for <strong>7 days</strong>. The browser also keeps your guest sign-in, your current room and your animation setting. To remove all of it, clear this site&apos;s data in your browser settings. If you do that while in a room, you won&apos;t be able to get your spot back.
                  </p>
                </section>

                <section style={{ background: 'var(--frost-50)', padding: '16px 18px', borderRadius: '14px', border: '1px solid var(--frost-200)' }}>
                  <h2 style={{ color: 'var(--ink)', fontSize: '1rem', margin: '0 0 6px 0' }}>
                    5. Services we use
                  </h2>
                  <p style={{ margin: 0 }}>
                    Room data is stored with Supabase, our database provider. Fonts are loaded from Google Fonts. Like any website, these services and our web host receive your IP address when your browser connects to them.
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
                    This app is provided as-is for casual gatherings and celebrations. Rooms are deleted about 60 days after they are created, so save anything you want to keep. We do not process payments, ship items, or guarantee uninterrupted availability.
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

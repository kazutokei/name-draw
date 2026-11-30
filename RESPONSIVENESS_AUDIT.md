# Responsiveness Audit Report

**Date:** 2026-11-30  
**App:** Christmas Gift Exchange (`christmas-party`)  
**Branch/commit:** `main` @ `2ad20fd` (working tree has partial CSS fixes in progress)  
**Scope:** Guest profile setup, Home/join-create, Lobby, Game, Reveal, and `/admin` login. Static code review + live browser checks against local dev server (`http://localhost:3000`).

## Test Matrix

| Device / viewport | Width × Height | Notes |
|---|---:|---|
| iPhone SE | 320 × 568 | Portrait, touch |
| iPhone 8 | 375 × 667 | Portrait, touch |
| iPhone 14 | 390 × 844 | Portrait, touch |
| Narrow Android | 400 × 800 | Portrait, touch |
| iPhone landscape | 667 × 375 | Landscape, touch, short height |
| iPhone 14 landscape | 844 × 390 | Landscape, touch, short height |
| iPad portrait | 768 × 1024 | Tablet |
| iPad landscape | 1024 × 768 | Tablet |
| Desktop | 1440 × 900 | Desktop |

**States tested:** Profile setup, Home, Lobby (host), Game (your turn), Reveal, Admin login.  
**Method:** Chrome/Playwright screenshots + DOM/layout measurements; console error check. No console errors observed.

## Executive Summary

The app is **not fully responsive yet**. Core card/grid layouts work at 375px+ portrait, but there are layout issues that affect tablet/desktop width, 320px navigation, and first-screen usability on phones/landscape.

| Severity | Count | Status in working tree |
|---|---:|---|
| High | 3 | 2 partially fixed in `src/App.css`, 1 pending JS/CSS |
| Medium | 2 | 1 partially fixed in `src/App.css`, 1 pending JS |
| Low | 3 | Pending |

## Findings and Fixes

### 1. High — App root is shrink-to-fit, so the whole UI renders narrower than the viewport

**Files:** `src/App.css:21-44`, `src/index.css`

**Evidence:** `body` is a flex centering container, but `#root` has no explicit width. `.App { width: 100% }` resolves against a shrink-to-fit root. The absolutely-positioned navbar still spans the viewport, making the issue less obvious.

Measured rendered app width:

| Viewport | `/admin` | Home | Lobby |
|---|---:|---:|---:|
| 768px | ~340px | ~487px | ~461px |
| 1440px | ~892px | ~1064px | ~819px |

At 768px tablet, the admin login appears as a narrow phone-like column centered in a wide screen because the viewport is above the 600px mobile breakpoint.

**Fix:** Give `#root` a full width/min-height.

```css
#root {
  width: 100%;
  min-height: 100vh;
}
```

**Alternative:** Remove `display:flex; justify-content:center; align-items:center` from `body` if not needed globally, but the `#root` rule is the low-risk fix.

**Status:** Partially applied in working tree (`src/App.css`). Needs browser verification after rebuild.

---

### 2. High — 320px navbar clips the profile menu when "Leave room" is present

**Files:** `src/pages/GuestApp.js:183-216`, `src/App.css:47-83,526-643`

**Evidence:** In a room, navbar contains logo + "Leave room" + profile button. At narrow widths:

| Width | Leave room | Profile button right edge | Result |
|---|---:|---:|---|
| 320px | 60×50 (wrapped to 2 lines) | 327px | Chevron/profile clipped by `overflow-x:hidden` |
| 390px | 73×50 (wrapped) | 374px | Fits, but nav is tall |
| 375px | 96×34 (one line) | 363px | Fits |

The profile name also consumes space (`Alexandria Montgomery-Winter` truncated to 48px visible at 320px).

**Fixes:**
1. Prevent "Leave room" wrapping:
   ```css
   .leave-room { white-space: nowrap; }
   ```
2. On very small screens, hide the visible name but keep an accessible label:
   ```css
   @media (max-width: 420px) {
     .guest-profile-name { display: none; }
     .guest-profile-button { padding: 6px; min-height: 44px; }
   }
   ```
3. Add accessible label in `GuestApp.js`:
   ```jsx
   <button
     className="logout guest-profile-button"
     aria-label={`Profile menu for ${guestProfile.name}`}
     ...
   >
   ```
4. Keep touch targets >= 44px for navbar buttons on mobile.

**Status:** `white-space: nowrap`, 420px name-hide, and 44px min-heights partially applied in `src/App.css`; `aria-label` still pending in `src/pages/GuestApp.js`.

---

### 3. High — Decorative art is placed before primary actions on mobile/landscape

**Files:** `src/App.css:509-517`, `src/pages/GuestApp.js:298-365`, `src/pages/AdminApp.js:196-242`

**Evidence:** At `max-width: 900px`, `.main-content` used `flex-direction: column-reverse`. Markup renders text/card first, image second, so reverse puts the hero/tree above the form.

Measured first-screen positions (320×568):

| Screen | Art/image top | Primary action top | Effect |
|---|---:|---:|---|
| Home | 76 | Join input 540, Create 757 | ~2 screens before create |
| Lobby | 76 | Room code 581, Start 984 | Key host actions pushed down |
| Admin login | 76 | Email 511, Submit below fold | Login not immediately visible |

Landscape 667×375: image 88–368, card starts 376, join input 565 — first screen mostly artwork.

**Fix:**
1. Stack card before art on mobile:
   ```css
   @media (max-width: 900px) {
     .main-content { flex-direction: column; }
   }
   ```
2. Hide or cap decorative art on short landscape screens:
   ```css
   @media (max-height: 500px) and (max-width: 900px) {
     .image-section { display: none; }
     .main-content { margin-top: 56px; gap: 12px; }
   }
   ```
   If art should remain visible, use `max-height` + `object-fit: contain` instead of hiding.

**Status:** Partially applied in `src/App.css`. Needs visual/product confirmation that hiding art in short landscape is acceptable.

---

### 4. Medium — Profile setup autofocus scrolls past the avatar picker

**Files:** `src/components/ProfileSetup.js:104-111`

**Evidence:** Name input has `autoFocus`. On initial load at 320×568, browser scroll/focus moved viewport to `scrollY ~508`, placing the name input in view while the "Choose a character" header and avatar grid start above the viewport.

**Fix:** Remove `autoFocus`, or only focus on non-touch/desktop:

```jsx
<input
  type="text"
  placeholder="Kent"
  value={name}
  onChange={e => { setName(e.target.value); setError(''); }}
  maxLength={30}
/>
```

If autofocus is desired on desktop, gate it:

```js
const canAutofocus = typeof window !== 'undefined'
  && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
...
<input autoFocus={canAutofocus} ... />
```

**Status:** Pending.

---

### 5. Medium — Reveal recipient name is too large on narrow screens

**Files:** `src/App.css:377-385`

**Evidence:** `.result-recipient-name` was fixed at `3.2rem` (51.2px). A 29-character name ("Alexandria Montgomery-Winter") on 320px measured ~226px wide × 169px tall (4 lines), dominating the reveal card.

**Fix:** Use responsive type sizing:

```css
.result-recipient-name {
  font-size: clamp(2.25rem, 7vw, 3.2rem);
  overflow-wrap: anywhere;
}
```

**Status:** Partially applied in `src/App.css`.

---

### 6. Low — Touch targets below recommended size

**Files:** `src/components/Lobby.js:74-143`, `src/pages/GuestApp.js:242-290`, `src/App.css`

**Evidence:** On 320–390px, copy room code button measured ~34×34, budget edit ~33×33. Profile menu items are compact (~30px row height). Mobile checkbox inputs also render small depending on browser defaults.

**Fix:**
- Add `min-width: 44px; min-height: 44px` to icon-only buttons.
- Add padding/min-height to dropdown menu actions.
- Keep visible focus styles.

Example:

```css
.lobby-icon-btn { min-width: 44px; min-height: 44px; }
.profile-menu-item { min-height: 44px; padding: 10px 8px; }
```

Apply `lobby-icon-btn` class in `Lobby.js` for copy/edit buttons.

**Status:** `.lobby-icon-btn` CSS added; markup/class and menu-item sizing pending.

---

### 7. Low — Long unbroken strings can overflow in content areas

**Files:** `src/components/ResultsView.js:72-80`, `src/components/Lobby.js:120-122`, `src/App.css`

**Evidence:** Most names wrap well (`overflow-wrap:anywhere` on result name; tree has chip list), but wishlist/result text blocks and budget display can overflow on 320px with unbroken tokens/URLs.

**Fix:**

```css
.lobby-budget-value,
.result-wishlist,
.participant-name-chip span {
  overflow-wrap: anywhere;
}
```

Or add inline/style utility classes in components. For wishlist container in `ResultsView.js`, add `overflowWrap: 'anywhere'`.

**Status:** Pending.

---

### 8. Low — Inline fixed title sizes and minor polish

**Files:** `src/components/ProfileSetup.js:29`, `src/components/Home.js:114`, `src/pages/GuestApp.js:223`

**Evidence:**
- Profile setup heading uses inline `fontSize: '2.75rem'`, overriding mobile CSS rule.
- Home uses inline `2.25rem` (acceptable, but should be checked against 320px).
- Profile dropdown is fixed `width: 200px`; safe at 320px when anchored right, but should use `max-width: calc(100vw - 24px)` for safety.

**Fix:**
- Move hero sizing to CSS classes / clamp values.
- Add dropdown max-width:
  ```jsx
  style={{ ..., width: '200px', maxWidth: 'calc(100vw - 24px)' }}
  ```

**Status:** Pending.

## What Already Works

- Viewport meta tag is present (`public/index.html`).
- No horizontal overflow at 375px+ in tested portrait states.
- Gift grid, avatar grid, player chips, and cards wrap naturally.
- Profile menu fits at 375px+.
- Tree has readable name chips below ornaments, reducing reliance on hover tooltips.
- No browser console errors observed during audited flows.

## Recommended Implementation Order

1. **Stabilize layout width** — `#root { width: 100%; min-height: 100vh; }` and verify desktop/tablet.
2. **Fix mobile nav** — no-wrap leave button, hide name at <=420px, add aria-label, 44px targets.
3. **Fix stacking order** — card before art at <=900px; hide/cap art in short landscape.
4. **Fix profile autofocus** — remove/gate `autoFocus`.
5. **Apply polish** — clamp reveal name, icon button sizing/classes, overflow-wrap for long tokens, dropdown max-width.

## Validation Checklist (after fixes)

- [ ] `npm run build` passes.
- [ ] `npx react-scripts test --watchAll=false` passes.
- [ ] 320×568: no nav clipping; room code/start/join visible without excessive scrolling.
- [ ] 375×667 and 390×844: lobby/game/reveal usable with no overflow.
- [ ] 667×375 landscape: primary form/action visible on first screen.
- [ ] 768×1024: app uses available width; admin/login card not shrink-to-fit.
- [ ] 1440×900: layout centered with intended max width, no narrow column regression.
- [ ] Keyboard/touch: profile menu, copy/edit buttons, and menu items are reachable and >=44px on touch.
- [ ] Long names/wishlist/budget tokens wrap without horizontal scroll.

## Notes

- Audit screenshots were generated locally during testing in a temp directory; they are not committed.
- The dev server used for audit was already running on `localhost:3000`.
- I started partial CSS fixes in `src/App.css` during this session; remaining items above should be completed before considering the responsiveness pass done.

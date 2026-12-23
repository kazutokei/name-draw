# Name Draw

A real-time web app for drawing names at any occasion: Secret Santa, Eid, New Year's Eve, Valentine's Day, office parties or anything you name yourself. Guests don't need an account: they create a lightweight profile (name + avatar), then create or join a room with a 6-letter code or a shareable invite link.

## Features

- **Occasion themes:** The host picks what they're celebrating (Gift exchange, Christmas, New Year's Eve, Eid, Valentine's Day, or a custom name). The whole app re-themes for everyone in the room: backdrop, colours, illustration and copy. Custom occasions get a neutral look.
- **No guest sign-up:** A profile is stored in the browser (`localStorage`, 7-day expiry) and can be edited or reset at any time. Active rooms are also remembered in `localStorage` across tab closes (with a heads-up banner for in-app browsers like Messenger or Instagram whose storage is isolated).
- **Flexible Picking Modes:** Choose **Pick anytime** (async — friends join first, then pick in any order whenever they're free, with an *"X of Y picked"* progress tracker) or **Live turns** (classic one-by-one turn order for in-person parties).
- **Instant rooms:** Any guest can create a room and become its host, or join an existing room with a code.
- **Real-Time Multiplayer:** Instant state synchronization across all players using Supabase Realtime subscriptions.
- **Host Controls:** The room host chooses the picking mode, sets the budget, starts the game, reveals the final results, or resets the room. They can also remove players in the lobby and pick for someone who isn't around.
- **Transparent Master List (Optional):** A playing host can opt in to view who got whose gift once all picks are in, with a clear notice shown to all participants.
- **Privacy & Terms:** Built-in `/privacy` and `/terms` pages explaining guest profile storage and room data usage.
- **Room Codes & Invite Links:** Secure, randomly generated 6-letter room codes and one-click shareable invite links (`/?room=CODE`) keep each party private and easy to rejoin.
- **Interactive Gift Grid:** Players pick gifts from a shared grid with shuffled box-to-player mapping and automatic hidden swaps so nobody ever draws themselves or learns who drew them early.
- **Wishlist Support:** Players can secretly save wishlists to give their assigned person hints.
- **Participant Tree:** Live avatars and participant status while the lobby fills up.
- **Responsive & Accessible:** Optimized for mobile and desktop.
- **Row-Level Security (RLS):** Database policies allow guest access without exposing anything beyond the party data.

## Technology Stack

- **Frontend:** React 19, React Router, Vite, CSS3 (Grid, Flexbox, design tokens)
- **Backend/Database:** Supabase (PostgreSQL + Realtime)
- **Authentication:** Supabase anonymous sign-in (no account or password; the guest profile is stored in `localStorage`)
- **Animations:** CSS keyframes

## Getting Started

### Prerequisites
You will need Node.js installed on your machine and a free [Supabase](https://supabase.com/) account.

### 1. Clone & Install
```bash
git clone https://github.com/kazutokei/name-draw.git
cd name-draw
npm install
```

### 2. Supabase Setup
Create a new project in Supabase with two tables:
- `rooms` (Columns: `id`, `created_at`, `code`, `host_id`, `is_started`, `price_rule`, `reveal_phase`, `host_can_view_master`, `occasion`, `occasion_name`, `pick_mode`, `gift_order`)
- `participants` (Columns: `id`, `created_at`, `room_id`, `user_id`, `guest_id`, `name`, `avatar_url`, `wishlist`, `picked_number`, `brought_gift`, `joined_at`)

Then run `supabase-migration.sql` in the Supabase SQL Editor. It adds the guest columns, relaxes the old auth-only constraints, and installs the security policies and game functions. To delete rooms automatically 60 days after they're created, also run `supabase-room-cleanup.sql`. The other `supabase-fix-*.sql` files are only for updating a project that was set up earlier.

Two settings in the Supabase Dashboard are also needed:
- **Authentication:** turn on "Allow anonymous sign-ins". Do this before running the SQL.
- **Realtime:** turn it on for the `rooms` and `participants` tables (Database → Publications → `supabase_realtime`).

### 3. Environment Variables
Create a `.env` file in the root directory and add your Supabase credentials:
```env
REACT_APP_SUPABASE_URL=your-supabase-project-url
REACT_APP_SUPABASE_KEY=your-supabase-anon-key
```

### 4. Run Locally
```bash
npm start
```
The app will be available at `http://localhost:5173`.

## How to Play

1. **Set up your profile:** On first visit, enter a nickname and pick an avatar. No account needed.
2. **Create or join:** Create a room to become the host, or enter a friend's 6-letter room code (or tap their invite link).
3. **Set the rules:** The host chooses the picking mode (**Pick anytime** or **Live turns**), sets the gift budget, and optionally enables master list access (shown transparently to everyone); everyone can save a secret wishlist.
4. **Start the game:** Once at least two players have joined, the host starts the exchange.
5. **Pick gifts:** Players pick numbers from the gift grid in any order (**Pick anytime**) or take turns (**Live turns**), and can close the tab and return anytime without losing their spot.
6. **Reveal:** The host triggers the reveal, and everyone finds out who they are buying a gift for.

## Themes

Occasions and their copy live in `src/themes.js`. Each occasion maps to a `[data-theme]` block in `src/App.css` (colour tokens) and a scene in `src/components/ThemeScene.jsx`. To add an occasion, add an entry to `OCCASIONS`, a theme block, and (optionally) a scene and hero decoration.

## License
This project is open-source and available under the MIT License. Feel free to use it for your own holiday parties!

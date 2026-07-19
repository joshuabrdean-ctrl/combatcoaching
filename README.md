# Combat Coaching CIC — Base44 apps

Two Base44 apps live in this workspace:

| App | Base44 app ID | Purpose |
|---|---|---|
| **Combat Coaching CIC website** | `6a5c94f1cdd0404b649059b8` | Public website: programmes, impact, referrals, work-with-us, policies, news, contact — with a secure admin area for referrals and content. Built and edited in the [Base44 Editor](https://app.base44.com/apps/6a5c94f1cdd0404b649059b8/editor/preview). |
| **The Open Mat** | `6a5ba9a1982c493650740adc` | Participant + staff app for the Open Mat programme (source in this repo, below). |

The website is managed directly in Base44 (its source is not exported to this
repo). The organisation logos still need to be uploaded in the Base44 Editor —
they are the black/white "COMBAT COACHING" wordmarks with the martial-artist
silhouette in the letter O.

---

# The Open Mat

A simple, mobile-first app for a combat-sports coaching programme (16–24 audience).
Participants see their schedule, announcements, and resources, and can ask for
support in a couple of taps. Staff manage everything from a separate admin area.

Built in Base44's GitHub-export format: **Vite + React + Tailwind + `@base44/sdk`**.

## How it fits together

| Piece | Where |
|---|---|
| Entity schemas (paste into Base44) | `base44/entities/*.json` |
| Base44 client | `src/api/base44Client.js` |
| Participant pages | `src/pages/*.jsx` |
| Staff pages | `src/pages/admin/*.jsx` |
| Phone + PIN auth | `src/auth/participantAuth.js` |

## Connecting to Base44

1. Create an app called **The Open Mat** at [base44.com](https://base44.com).
2. In the app's **Data** section, create the six entities using the JSON schemas
   in `base44/entities/` (Participant, Cohort, Session, Announcement, Request, Resource).
3. Copy the App ID from **Settings** into `.env` (see `.env.example`).
4. Connect this GitHub repo via Base44's GitHub integration, or run locally:
   ```bash
   npm install
   npm run dev
   ```

## Logins

**Participants — phone + 4-digit PIN.** No email needed. Staff create the
participant record (with a PIN) in the admin area; the participant signs in at
`/login` with their phone number and PIN. The session is kept on the device.
They can change their own PIN from Profile; forgotten PINs are reset by staff.

**Staff — Base44 built-in auth.** The `/staff` area calls `User.login()` and
only admits users whose Base44 `role` is `admin`. Invite staff from the Base44
dashboard (Users → Invite) and give them the admin role. Participants never see
or need this login.

### Entity permissions (important)

Because participants are not Base44-authenticated users, set entity access in
the Base44 dashboard so the app works without login for participant data:

- **Participant, Cohort, Session, Announcement, Resource**: readable by everyone;
  writable by admins only — *except* Participant updates (PIN change) and
  Request creation, which participants do from the app.
- **Request**: creatable by everyone; read/update by admins only.

Keep the data minimal — first names, phone numbers, and session times only.
Don't store anything sensitive in notes fields. PINs gate convenience, not
secrets: treat this app's data as "would be fine on a noticeboard".

## Design notes

- Mobile-first, one column, bottom tab bar, big touch targets.
- Plain language throughout ("On as planned", "New time", "Ask for support") —
  no jargon, minimal steps per screen.
- Cancelled/moved sessions are shown loudly (red/amber badges, strikethrough)
  rather than hidden.
- Urgent announcements appear as a red banner on Home.
- Support requests are two taps + an optional note.

## Views

**Participants** (`/`): Home (next session, urgent banner, quick links) ·
Schedule · News · Ask for support · Useful links · Profile (PIN change, sign out).

**Staff** (`/staff`): Sessions manager · Announcements manager (urgent toggle) ·
Requests inbox (filter by status/type) · Resources manager · Participants &
cohorts (create people, assign cohorts, set PINs).

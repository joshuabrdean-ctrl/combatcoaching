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
| Backend functions (login, PIN change) | `functions/*.js` |
| Participant pages | `src/pages/*.jsx` |
| Staff pages | `src/pages/admin/*.jsx` |
| Phone + PIN auth | `src/auth/participantAuth.js` |

## Connecting to Base44

1. Create an app called **The Open Mat** at [base44.com](https://base44.com).
2. In the app's **Data** section, create the seven entities using the JSON schemas
   in `base44/entities/` (Participant, Cohort, Session, Announcement, Request,
   Resource, Attendance).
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

PINs are verified **server-side** by the backend functions in `functions/`
(`participantLogin`, `changePin`, `getParticipant`), so PINs are never sent to
the browser and the Participant entity needs no public access. The login
function locks a phone number out for 15 minutes after 5 wrong attempts.

**Staff — Base44 built-in auth.** The `/staff` area calls `User.login()` and
only admits users whose Base44 `role` is `admin`. Invite staff from the Base44
dashboard (Users → Invite) and give them the admin role. Participants never see
or need this login.

### Entity permissions (important)

Because participants are not Base44-authenticated users, set entity access in
the Base44 dashboard so the app works without login for participant data:

- **Participant**: no public access at all. Participants log in, restore their
  session, and change PINs only through the backend functions in `functions/`.
- **Cohort, Session, Announcement, Resource**: readable by everyone; writable
  by admins only.
- **Request**: creatable by everyone; read/update by admins only.
- **Attendance**: creatable and readable by everyone; update/delete admin-only.
  Changing an "Are you attending?" answer creates a new record, and the staff
  view counts the latest record per participant per session.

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

**Participants** (`/`): Home (next session, "Are you attending?" Yes/No,
urgent banner, quick links) ·
Schedule · News · Ask for support · Useful links · Profile (PIN change, sign out).

**Staff** (`/staff`): Sessions manager · Announcements manager (urgent toggle) ·
Requests inbox (filter by status/type) · Resources manager · Participants &
cohorts (create people, assign cohorts, set PINs).

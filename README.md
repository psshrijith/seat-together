# SeatTogether

Book event seats with friends. The goal: one person picks the seats and shares a link, and everyone pays only their own share.

Today, one person can sign up, pick seats, hold them for 10 minutes, pay with Razorpay (test mode) and see their tickets. Sharing and splitting the cost aren't built yet.

## What works

- **Accounts:** sign up, log in and log out. A login lasts 7 days.
- **Events:** a home page with every event, its lowest price and how many seats are left.
- **Seat map:** pick seats and see which are available, held for you or taken.
- **Holding:** booked seats are yours for 10 minutes. After that, they count as available again.
- **Payment:** Razorpay in test mode, so no real money moves. If the seats are gone when the money arrives, it is refunded in full.
- **My tickets:** every booking you've paid for.

## Built with

| Part | Tools |
|---|---|
| `web/` | React, TypeScript, Vite, Tailwind CSS, TanStack Query, React Router |
| `server/` | Node.js, Express, TypeScript, `pg`, argon2 |
| `db/` | PostgreSQL (hosted on Supabase) |
| Code checks | oxlint, Prettier, TypeScript, Jest, GitHub Actions |

## Run it on your computer

You need a recent Node.js (24 or newer) and a PostgreSQL database.

### 1. Create the tables

Run [`db/schema.sql`](db/schema.sql) on your empty database, for example in the Supabase SQL editor.

### 2. Start the server

```sh
cd server
npm ci
cp .env.example .env
```

Put your real values in `.env`: the database address, and the two test keys from Razorpay (Test Mode > Account & Settings > API Keys). Then:

```sh
npm run db:seed
npm run dev
```

> **Careful:** `db:seed` deletes every event, seat, booking and payment before adding the test events. Never run it on data you want to keep.

The server runs on http://localhost:3000.

### 3. Start the website

In a second terminal:

```sh
cd web
npm ci
npm run dev
```

Open http://localhost:5173. Vite sends every `/api/...` request to the server and removes `/api` on the way.

## Commands

Run these inside `web/` or `server/`.

| Command | What it does | Where |
|---|---|---|
| `npm run dev` | Starts it, and updates when you save | both |
| `npm run lint` | Looks for mistakes and broken rules | both |
| `npm run typecheck` | Checks the types | both |
| `npm run format` | Formats every file | both |
| `npm run format:check` | Checks the formatting without changing files | both |
| `npm test` | Runs the unit tests | `web` |
| `npm run test:watch` | Runs them again whenever you save | `web` |
| `npm run build` | Builds the website into `dist/` | `web` |
| `npm run preview` | Serves that build | `web` |
| `npm run db:seed` | Replaces events, seats and bookings with test data | `server` |
| `npm run db:add-events` | Adds the extra events and deletes nothing | `server` |
| `npm run race` | Makes two test users book the same seat at once | `server` |

`npm run race` needs a running server and the test events. It makes seat A3 of event 1 available again, then both users try to book it. One should get `201` and the other `409`.

## Tests and checks

The website has unit tests, written with Jest and React Testing Library. Each test sits next to its component, such as `SeatButton.test.tsx`. The server has no automated tests yet.

GitHub runs [these checks](.github/workflows/ci.yml) on every pull request and every push to `main`:

- **`web`:** lint, tests, then build
- **`server`:** lint, then types

## Folders

```
db/
  schema.sql          the tables
  seed.sql            test events and seats
  more-events.sql     extra events, added without deleting anything
server/src/
  index.ts            starts Express and connects the routes
  db.ts               the database connection
  sessions.ts         login sessions, and requireUser
  payments/           bills, selling the seats, refunds
  razorpay.ts         the only file that talks to Razorpay
  jobs.ts             finishes payments and refunds every minute
  middleware/         checkId and sendError, which run before or after a route
  utils/              small helpers, such as inTransaction
  routes/             auth, events, bookings, payments, health
  seed.ts, addEvents.ts, race.ts    the npm commands of the same names
web/src/
  pages/              one file per web address
  components/         pieces of a page, grouped by part of the app
  api/                every call to the server
  utils/              small helpers, such as dates
  types.ts            shared types
  constants.ts        shared values, such as seat styles
```

## Pages

| Address | Page |
|---|---|
| `/` | All events |
| `/events/:eventId` | One event and its seat map |
| `/tickets` | My tickets |
| `/login` | Log in or sign up |

## API

| Request | Login needed | What it does |
|---|---|---|
| `POST /auth/signup` | | Creates an account and logs in |
| `POST /auth/login` | | Logs in |
| `POST /auth/logout` | | Logs out |
| `GET /auth/me` | Yes | Returns the logged-in user |
| `GET /events` | | Lists events with price and seats left |
| `GET /events/:id` | | Returns one event |
| `GET /events/:id/seats` | | Lists its seats, and marks the ones held for you |
| `POST /events/:id/bookings` | Yes | Holds seats for 10 minutes. Send `{ "seatIds": [1, 2] }` |
| `POST /events/:id/pay` | Yes | Writes the bill for the seats you're holding. Send `{ "seatIds": [1, 2], "amount": 1000 }` |
| `POST /payments/verify` | Yes | Checks a payment with Razorpay, then sells the seats or refunds |
| `GET /bookings` | Yes | Lists your paid bookings |
| `GET /health` | | Checks the server and the database |

Known errors look like `{ "error": "Please log in" }`.

## How booking works

```
available  --book-->  held (10 minutes)  --pay-->  sold
    ^                        |
    +------ time ends -------+
```

**Two people can't book the same seat.** The server reads the seats with `SELECT ... FOR UPDATE` inside a transaction, which locks them. A second person has to wait for the first to finish, then sees the seat is taken and gets a `409`.

**Nothing cleans up old holds.** Each query compares `held_until` with the current time, so a hold that has ended simply counts as available.

One person can have at most 6 seats for an event, and nobody can book after it has started.

## How payment works

1. The server writes a bill (a `payments` row and a Razorpay order), and the seats get 10 more minutes, once.
2. The user pays in Razorpay's window. We never see the card details.
3. The server checks the signature and asks Razorpay if the money arrived. The browser's word is never enough.
4. If the seats are still theirs, they become `sold`. If not, the full amount is refunded.

Clicking Pay again uses the same bill, so nobody pays twice. Every minute, the server also looks for people who paid and closed the tab, and tries again with refunds that failed.

## How login works

- Passwords are hashed with argon2 and never saved as plain text.
- Logging in creates a random token. The browser keeps it in an `httpOnly` cookie, which JavaScript on the page can't read.
- The database stores only a hash of the token, so a stolen database can't be used to log in.

## Next

- Share a link so friends can join a booking
- Let each person pay only their own share
- Razorpay webhooks and live mode
- A countdown for held seats
- Automated tests for the server

Event photos are from Unsplash. See the [credits](web/public/event-photos/CREDITS.md).

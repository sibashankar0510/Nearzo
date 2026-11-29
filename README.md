# Nearzo – Just Speak. Find Nearby.
Voice-first local marketplace (rooms, used goods, services). Speak in Hindi, Gujarati or English to list or search.

## Run (no keys, no npm install)
    node server.js        # Node 18+
    open http://localhost:3000   # Chrome or Edge for the microphone

Open it on a second phone/laptop (same Wi‑Fi, `http://<your-ip>:3000`) to try the real two-sided flow.
Mic on a phone needs HTTPS; use a tunnel (e.g. `npx localtunnel --port 3000`) or type instead.

## Flow
1. **Sell** – speak → draft (item, area, price, facilities) → add photos → edit → Publish.
2. **Find** – speak a need → matches by area, budget, facilities → spoken summary → Send request.
3. **Deals** – buyer and seller each confirm on their own device. Only then the listing becomes Occupied / Sold / Booked and leaves search.

## API (header `X-User: <anonymous id>`)
| Method | Path | Purpose |
|---|---|---|
| GET | /api/listings?cat=&max=&fac= | available listings, best match first |
| GET | /api/listings?mine=1 | your listings, any status |
| POST | /api/listings | create listing |
| GET | /api/deals | your deals (as buyer or seller) |
| POST | /api/deals | `{lid}` send request |
| POST | /api/deals/:id/confirm | `{role:"b"|"s"}` confirm your side |
| GET | /api/health | status |

Data is stored in `data.json`. Demo listings (owner "seed") let one person confirm both sides.

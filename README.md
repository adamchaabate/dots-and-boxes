# Dots and Boxes

## Run locally
    npm install
    npm start        # http://localhost:3000
    npm test         # rules test
Open two tabs: create a room in one, join with the code (or invite link) in the other.

## Deploy
1. Push to GitHub.
2. Backend (Render or Railway): build `npm install`, start `npm start`.
   Set CLIENT_ORIGIN=https://yourapp.vercel.app
3. Put the backend URL in `public/config.js` (window.SERVER_URL), commit.
4. Vercel: import the repo, Root Directory `public`, preset "Other", no build command.

## Notes
- Rooms live in memory: a server restart clears them (run one instance).
- An empty room is deleted after 10 minutes.
- A disconnected seat can be retaken by anyone who has the code.
- The server relays moves. Add rule checks in `validateMove` (server.js).
# dots-and-boxes

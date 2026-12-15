# Rannatennise turniir — React + Vite

Beach tennis tournament manager built with React, Vite, and Material UI.

## Run locally

```bash
npm install
npm run dev
```

## Production build

```bash
npm run build
npm run preview
```

The production files are generated in `dist/`.

## Existing tournament data

Tournament data remains in localStorage under `rannatennis-turniir-v2`, with a migration reader for `rannatennis-turniir-v1`. JSON backup export and restore are also available.

Firebase has not been connected.

## Google sign-in

Google sign-in uses Google Identity Services and requires a web OAuth client ID.

1. Create a **Web application** OAuth client in the [Google Cloud Console](https://console.cloud.google.com/auth/clients).
2. Add `http://localhost` and `http://localhost:5173` as authorized JavaScript origins.
3. Copy `.env.example` to `.env.local` and set `VITE_GOOGLE_CLIENT_ID` to the client ID.
4. Restart the Vite development server.

Add the deployed site origin to the OAuth client before using Google sign-in in production. The OAuth client ID is public browser configuration; do not put a client secret in this app.

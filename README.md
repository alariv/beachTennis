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

## Shared data (Firebase)

The tournament is stored in Firestore (`tournaments/current`) and synced live. Everyone can view it. Only the editors listed in `firestore.rules` can change it, and Firestore enforces this on the server.

Setup:

1. Create a Firebase project, enable **Authentication → Google**, and create a **Firestore** database.
2. Register a Web app and copy `.env.example` to `.env.local`, filling in the Firebase config values and `VITE_ALLOWED_EMAILS`.
3. Put the editors' Gmail addresses in `firestore.rules` (and keep `VITE_ALLOWED_EMAILS` in sync), then paste the file into Firestore → Rules and publish.
4. For a deployed site, add its domain under Authentication → Settings → Authorized domains.

Sign-in uses the Firebase Google popup, so no separate OAuth client or JavaScript origins are needed. Tournament data from the old localStorage key (`rannatennis-turniir-v2`) is uploaded once, the first time an editor opens the app while the shared document is empty. JSON backup export and restore are still available.

`VITE_ALLOWED_EMAILS` only decides which buttons are shown. The Firestore rules are the real access control.

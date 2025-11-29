# Shree Hari Inventory (Web + Backend)

This app includes a Next.js frontend and an Express backend for inventory.

## Getting Started

Frontend dev server:

```bash
npm run dev
```

Start backend only:

```bash
npm run backend:dev
```

Start both (frontend + backend):

```bash
npm run dev:full
```

The frontend runs at `http://localhost:9002` (per `next dev --turbopack -p 9002`). The backend runs at `http://localhost:4000`.

Next.js proxies `/api/*` to the backend during development via rewrites, so client code can fetch `/api/...` directly.

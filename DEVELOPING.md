# Entwicklung (technisch)

Monorepo: Frontend (`src/`), Backend (`backend/`, Encore.ts), Shared Packages.

```bash
bun install
bun run dev                    # Frontend http://localhost:5173
cd backend && encore run       # API http://localhost:4000 (optional)
bun run test:e2e               # Playwright (Port 5199)
bun run build
```

Umgebungsvariablen: `VITE_ENCORE_API_URL`, optional `VITE_SITE_URL` (SEO canonical, Standard: https://kinderstimme.at).

Siehe `src/routes/README.md` für TanStack-Routing-Konventionen.
